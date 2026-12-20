// Checks the C# code in a unit question bank (--unit=N, default 2) by real execution:
//  - MCQs with a "verify" entry in the practice answers: the program prints exactly the option recorded as
//    correct, or does not compile with the stated error, or stops with the stated exception;
//  - output-prediction questions (E1...) print what the faculty key says;
//  - debugging questions (F1...): the faulty code shows the stated problem, and the corrected code prints the
//    stated result.
//  - Unit 5: programs marked as database programs run against a CS403_Test_ database that is created from
//    Unit-5/_database/school-setup.sql, reset before every program and dropped at the end. It needs
//    C403_TEST_SERVER (for example (localdb)\MSSQLLocalDB); without it those checks are SKIPPED.
// The answers are git-ignored. Without them this script reports SKIPPED (never a pass), and the report
// contains only question ids and results, never an answer.
//
//   node scripts/verify-question-bank.mjs [--tfm=net8.0] [--strict] [--write]
//   --write fills the output blocks of the private written key from the real run (faculty key only).
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { load as loadYaml } from 'js-yaml';
import { REPO_ROOT } from './lib/content-sources.mjs';

const UNIT = Number(process.argv.find((a) => a.startsWith('--unit='))?.slice(7) ?? 2);
const WRITE = process.argv.includes('--write');
const STRICT = process.argv.includes('--strict');
const TFM = process.argv.find((a) => a.startsWith('--tfm='))?.slice(6) ?? 'net10.0';
const MAJOR = Number(/^net(\d+)\.0$/.exec(TFM)?.[1]);
const DIR = path.join(REPO_ROOT, '5_QuestionBank', `Unit-${UNIT}`);
const ANSWERS = path.join(DIR, 'practice', 'mcq-practice-answers.yaml');
const KEY = path.join(DIR, '_private', 'written-answer-key.md');
const read = (f) => readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const norm = (s) =>
  s
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trimEnd())
    .join('\n')
    .trim();

function skip(reason) {
  console.log(
    `Question bank verification: ${STRICT ? 'FAILED (strict mode)' : 'SKIPPED'} (${reason}). No code was run. This is not a pass.`,
  );
  process.exit(STRICT ? 1 : 0);
}
function run(cmd, args, cwd, env = {}) {
  const r = spawnSync(cmd, args, {
    cwd,
    encoding: 'utf8',
    timeout: 120000,
    env: { ...process.env, DOTNET_CLI_TELEMETRY_OPTOUT: '1', DOTNET_NOLOGO: '1', DOTNET_CLI_UI_LANGUAGE: 'en', ...env },
  });
  return { code: r.status ?? 1, out: r.stdout ?? '', err: r.stderr ?? '' };
}
const QUESTIONS = path.join(DIR, `Unit-${UNIT}_Question_Bank.md`);
// A unit whose written questions carry no code (Unit 1) has no written key; only its MCQ programs are run.
const needsKey = /^```csharp title=/m.test(existsSync(QUESTIONS) ? read(QUESTIONS) : '');
if (!existsSync(ANSWERS) || (needsKey && !existsSync(KEY))) skip('the git-ignored answer files are not present on this machine');
const sdks = run('dotnet', ['--list-sdks']);
if (sdks.code !== 0 || ![...sdks.out.matchAll(/^(\d+)\.\d+\.\d+/gm)].some((m) => Number(m[1]) >= MAJOR))
  skip(`no .NET ${MAJOR} SDK found on PATH`);
const sdkVersion = run('dotnet', ['--version']).out.trim();

const work = mkdtempSync(path.join(os.tmpdir(), 'bank-verify-'));
const project = (name, winforms) => {
  const dir = path.join(work, name);
  mkdirSync(dir);
  writeFileSync(
    path.join(dir, 'Example.csproj'),
    `<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>${TFM}${winforms ? '-windows' : ''}</TargetFramework>` +
      `${winforms ? '<UseWindowsForms>true</UseWindowsForms>' : ''}<ImplicitUsings>enable</ImplicitUsings><Nullable>enable</Nullable>` +
      // SqlClient does not work in invariant globalization mode, so Unit 5 runs without it.
      (UNIT === 5
        ? '</PropertyGroup><ItemGroup><PackageReference Include="Microsoft.Data.SqlClient" Version="6.1.8" /></ItemGroup></Project>\n'
        : '<InvariantGlobalization>true</InvariantGlobalization></PropertyGroup></Project>\n'),
  );
  return dir;
};
const consoleDir = project('console', false);
let formsDir = null;

// ---- the practice database for Unit 5 -------------------------------------------------------
const SERVER = process.env.C403_TEST_SERVER ?? '';
const SQLCMD = 'C:/Program Files/Microsoft SQL Server/Client SDK/ODBC/170/Tools/Binn/SQLCMD.EXE';
const DB = `CS403_Test_${Date.now().toString(36)}`;
let dbReady = false;
function sql(database, args) {
  const r = run(existsSync(SQLCMD) ? SQLCMD : 'sqlcmd', ['-S', SERVER, '-E', '-b', '-d', database, ...args], work);
  if (r.code !== 0) throw new Error(`sqlcmd failed: ${r.out}${r.err}`);
}
function resetDb() {
  if (!dbReady) sql('master', ['-Q', `CREATE DATABASE [${DB}]`]);
  dbReady = true;
  const setup = path.join(REPO_ROOT, '3_Projects_Presentations', 'Practical_Programs', 'Unit-5', '_database', 'school-setup.sql');
  sql(DB, ['-I', '-i', setup]);
}
function dropDb() {
  if (dbReady) sql('master', ['-Q', `ALTER DATABASE [${DB}] SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE [${DB}]`]);
}

/** { errors: [CSxxxx], exception, output } of the statements run as top-level statements. */
function execute(code, winforms = false, db = false) {
  if (winforms) formsDir ??= project('forms', true);
  const dir = winforms ? formsDir : consoleDir;
  const header =
    UNIT === 5
      ? `using System.Data;\nusing Microsoft.Data.SqlClient;\n${db ? 'string connectionString = Environment.GetEnvironmentVariable("C403_DB")!;\n' : ''}`
      : '';
  writeFileSync(path.join(dir, 'Program.cs'), `${header}${code}\n`);
  const build = run('dotnet', ['build', '-nologo', '-v', 'q', '-clp:NoSummary'], dir);
  const errors = [...new Set([...build.out.matchAll(/error (CS\d{4})/g)].map((m) => m[1]))];
  const warnings = [...new Set([...build.out.matchAll(/warning (CS\d{4})/g)].map((m) => m[1]))];
  if (build.code !== 0) return { errors: errors.length ? errors : ['build failed'], warnings, exception: null, output: '' };
  if (db) resetDb();
  const env = db ? { C403_DB: `Server=${SERVER};Database=${DB};Integrated Security=True;Pooling=False` } : {};
  const exe = run('dotnet', [path.join('bin', 'Debug', `${TFM}${winforms ? '-windows' : ''}`, 'Example.dll')], dir, env);
  const exception = /Unhandled exception\. (?:[\w]+\.)*(\w+Exception)/.exec(exe.err)?.[1] ?? null;
  return { errors: [], warnings, exception: exe.code === 0 ? null : (exception ?? `exit code ${exe.code}`), output: norm(exe.out) };
}
/** Whether a run shows the stated behaviour: a compiler error, an exception or an output text. */
function matches(r, expected) {
  if (/^warning:CS\d{4}$/.test(expected)) return r.errors.length === 0 && r.warnings.includes(expected.slice(8));
  if (/^CS\d{4}$/.test(expected)) return r.errors.includes(expected);
  if (/^\w+Exception$/.test(expected)) return r.exception === expected;
  return r.errors.length === 0 && r.exception === null && r.output === norm(expected);
}

const results = [];
const skipped = [];
const skipDb = (id, kind) => {
  skipped.push({ id, kind });
  console.log(`SKIPPED  ${id}  ${kind} (needs C403_TEST_SERVER)`);
};
const add = (id, kind, ok, note = '') => {
  results.push({ id, kind, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${id}  ${kind}${ok ? '' : `  ${note}`}`);
};

// 1. Multiple-choice questions
const bank = new Map(loadYaml(read(path.join(DIR, 'mcq.yaml'))).questions.map((q) => [q.id, q]));
for (const a of loadYaml(read(ANSWERS)).answers.filter((x) => x.verify)) {
  const q = bank.get(a.id);
  const code = a.verifyCode ?? q.code;
  const expected = a.verify === 'output' ? q.options[[].concat(a.answer)[0]] : a.verify;
  if (a.verifyForms && process.platform !== 'win32') {
    console.log(`SKIPPED  ${a.id}  MCQ program check (needs Windows)`);
    continue;
  }
  if (a.verifyDb && !SERVER) {
    skipDb(a.id, 'MCQ program check');
    continue;
  }
  const r = execute(code, a.verifyForms === true, a.verifyDb === true);
  // One neutral kind: the report must not show which questions have an error as their answer.
  // A printed option is compared as text, even when it reads like an error code or an exception name.
  const ok = a.verify === 'output' ? !r.errors.length && r.exception === null && r.output === norm(String(expected)) : matches(r, expected);
  add(a.id, 'MCQ program check', ok, JSON.stringify(r));
}

// 2. Written questions E and F
const blocks = (text, lang) =>
  new Map([...text.matchAll(new RegExp(`^\`\`\`${lang} title="([^"]+)"\\n([\\s\\S]*?)^\`\`\`$`, 'gm'))].map((m) => [m[1], m[2]]));
const questions = read(QUESTIONS);
let key = existsSync(KEY) ? read(KEY) : '';
const programs = blocks(questions, 'csharp');
const fixed = blocks(key, 'csharp');
const forms = new Set([...questions.matchAll(/^### ([EF]\d+)[^\n]*\n\nWindows Forms code/gm)].map((m) => m[1]));
const databases = new Set([...questions.matchAll(/^### ([EF]\d+)[^\n]*\n\nDatabase program/gm)].map((m) => m[1]));
function checkText(id, title, code, kind, winforms) {
  const db = databases.has(id);
  if (db && !SERVER) return skipDb(id, kind);
  if (winforms && process.platform !== 'win32') return console.log(`SKIPPED  ${id}  ${kind} (needs Windows)`);
  const r = execute(code, winforms, db);
  let expected = blocks(key, 'text').get(title);
  if (WRITE && expected?.trim() === `@@${title}@@` && !r.errors.length && !r.exception) {
    key = key.replace(`@@${title}@@`, () => r.output);
    expected = r.output;
  }
  add(id, kind, expected !== undefined && matches(r, norm(expected)), JSON.stringify(r));
}
for (const [id, code] of programs) {
  if (id.startsWith('E')) checkText(id, id, code, 'output prediction', forms.has(id));
  else {
    checkText(id, `${id}-observed`, code, 'debugging: faulty code', forms.has(id));
    checkText(id, `${id}-fixed`, fixed.get(`${id}-fixed`) ?? '', 'debugging: corrected code', forms.has(id));
  }
}
if (WRITE && key) writeFileSync(KEY, key);
dropDb();
run('dotnet', ['build-server', 'shutdown'], work);
rmSync(work, { recursive: true, force: true, maxRetries: 3 });

const failed = results.filter((r) => !r.ok).length;
const compat = TFM !== 'net10.0';
const kinds = [...new Set(results.map((r) => r.kind))];
const os_ = { win32: 'Windows', linux: 'Linux', darwin: 'macOS' }[process.platform] ?? process.platform;
mkdirSync(path.join(REPO_ROOT, 'docs', 'verification'), { recursive: true });
writeFileSync(
  path.join(REPO_ROOT, 'docs', 'verification', `question-bank-unit${UNIT}${compat ? `-net${MAJOR}` : ''}.md`),
  [
    `# Question bank verification (Unit ${UNIT})`,
    '',
    `Generated by \`node scripts/verify-question-bank.mjs --unit=${UNIT}\` (website folder). Do not edit by hand.`,
    'This report contains question ids and results only, never an answer.',
    '',
    ...(compat
      ? [`**Compatibility run only** (\`${TFM}\`). This is NOT a verification against the .NET 10 reference baseline (P-20).`, '']
      : []),
    `- Date: ${new Date().toISOString().slice(0, 10)}`,
    `- .NET SDK: ${sdkVersion}; target ${TFM}; operating system family: ${os_}`,
    `- Result: ${results.length - failed} passed, ${failed} failed (of ${results.length} program runs)`,
    ...(skipped.length ? [`- SKIPPED, not verified: ${skipped.length} database program runs (no SQL Server given)`] : []),
    ...(UNIT === 5 && !skipped.length
      ? ['- Database programs ran on SQL Server LocalDB, on a CS403_Test_ database reset before each program']
      : []),
    `- MCQs checked by execution: ${results.filter((r) => r.kind.startsWith('MCQ')).length} of ${bank.size}. The others are questions about concepts; their answers need faculty review.`,
    '',
    '| Check | Passed | Failed | Questions |',
    '|---|---|---|---|',
    ...kinds.map((k) => {
      const l = results.filter((r) => r.kind === k);
      return `| ${k} | ${l.filter((r) => r.ok).length} | ${l.filter((r) => !r.ok).length} | ${l.map((r) => r.id).join(', ')} |`;
    }),
    '',
  ].join('\n'),
);
console.log(
  `\nQuestion bank verification (.NET SDK ${sdkVersion}, ${TFM}): ${results.length - failed} passed, ${failed} failed, ${skipped.length} skipped`,
);
process.exit(failed ? 1 : 0);
