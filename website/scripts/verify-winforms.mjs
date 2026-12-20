// Compiles and runs the Windows Forms projects of Units 3 and 4: lesson demonstrations, solved practicals and mini
// projects. Every student project is compiled unchanged, then a separate automated harness operates the real form
// (property changes, PerformClick, window messages, automated dialog answers) and its printed output is compared
// with expected-output.txt. This is automated programmatic interaction on a real Windows desktop. It is not manual
// testing and nothing is designed or run in Visual Studio.
//
//   node scripts/verify-winforms.mjs                 check
//   node scripts/verify-winforms.mjs --db            Unit 5 and the Student Management System instead. Their runtime
//                                                    checks need a SQL Server named in C403_TEST_SERVER, for example
//                                                    (localdb)\MSSQLLocalDB; without it they are compiled only and
//                                                    reported as PENDING, which is not a pass.
//   node scripts/verify-winforms.mjs --write         store output, control list and screenshots from this run
//   node scripts/verify-winforms.mjs --tfm=net8.0    COMPATIBILITY run with an older SDK (not .NET 10 verification)
//   node scripts/verify-winforms.mjs --strict        fail instead of SKIPPED when the SDK or Windows is missing
//   node scripts/verify-winforms.mjs --only=3.01     projects whose folder contains this text (no report)
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { load as loadYaml } from 'js-yaml';
import { REPO_ROOT } from './lib/content-sources.mjs';

const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const WRITE = process.argv.includes('--write');
const STRICT = process.argv.includes('--strict');
const ONLY = arg('only');
const DB = process.argv.includes('--db');
const SERVER = process.env.C403_TEST_SERVER ?? '';
const REFERENCE_TFM = 'net10.0';
const TFM = arg('tfm') ?? REFERENCE_TFM;
const MAJOR = Number(/^net(\d+)\.0$/.exec(TFM)?.[1]);
const COMPAT = TFM !== REFERENCE_TFM;
const norm = (s) =>
  s
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trimEnd())
    .join('\n')
    .replace(/\n+$/, '');
const run = (cmd, args, cwd, timeout) => {
  const r = spawnSync(cmd, args, {
    cwd,
    timeout,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, DOTNET_CLI_TELEMETRY_OPTOUT: '1', DOTNET_NOLOGO: '1', DOTNET_CLI_UI_LANGUAGE: 'en' },
  });
  return { code: r.status ?? 1, stdout: r.stdout ?? '', out: (r.stdout ?? '') + (r.stderr ?? '') };
};
const skip = (why) => {
  console.log(
    `Windows Forms verification: ${STRICT ? 'FAILED (strict mode)' : 'SKIPPED'} (${why}). Nothing was compiled or run. This is not a pass.`,
  );
  process.exit(STRICT ? 1 : 0);
};
if (process.platform !== 'win32') skip('Windows is required');
const sdk = [...run('dotnet', ['--list-sdks']).stdout.matchAll(/^(\d+)\.\d+\.\d+/gm)]
  .filter((m) => Number(m[1]) === MAJOR)
  .map((m) => m[0])
  .sort()
  .pop();
if (!sdk) skip(`no .NET ${MAJOR} SDK found on PATH`);

const presentations = path.join(REPO_ROOT, '3_Projects_Presentations');
const root = path.join(presentations, 'Practical_Programs');
const dirs = (d) =>
  existsSync(d)
    ? readdirSync(d, { withFileTypes: true })
        .filter((e) => e.isDirectory())
        .map((e) => e.name)
        .sort()
    : [];
// rel is relative to 3_Projects_Presentations, so that copies keep the same depth as in the repository.
const projects = [];
for (const unit of DB ? ['Unit-5'] : ['Unit-3', 'Unit-4']) {
  for (const name of dirs(path.join(root, unit, 'Demos')))
    projects.push({ kind: 'demonstration', unit, rel: `Practical_Programs/${unit}/Demos/${name}`, name });
  for (const name of dirs(path.join(root, unit)).filter((n) => /^P\d/.test(n)))
    projects.push({ kind: 'practical', unit, rel: `Practical_Programs/${unit}/${name}`, name });
}
if (DB) {
  if (existsSync(path.join(presentations, 'Student_Management_System', 'Harness')))
    projects.push({ kind: 'capstone', unit: 'capstone', rel: 'Student_Management_System', name: 'Student_Management_System' });
} else
  for (const name of dirs(path.join(root, 'Mini_Projects')))
    projects.push({ kind: 'mini project', unit: 'Mini_Projects', rel: `Practical_Programs/Mini_Projects/${name}`, name });
const selected = projects.filter((p) => !ONLY || p.rel.includes(ONLY));
if (!selected.length) skip('no matching project');

const work = mkdtempSync(path.join(os.tmpdir(), 'winforms-'));
writeFileSync(path.join(work, 'global.json'), JSON.stringify({ sdk: { version: sdk, rollForward: 'disable' } }));
const shared = ['Practical_Programs/_harness', ...(DB ? ['Practical_Programs/Unit-5/_database'] : [])];
for (const s of shared) cpSync(path.join(presentations, s), path.join(work, s), { recursive: true });
const csprojs = [];
for (const [i, p] of selected.entries()) {
  const src = path.join(presentations, p.rel);
  // Same depth as in the repository, so the relative path to the shared harness file stays valid.
  p.copy = path.join(work, p.rel);
  cpSync(src, p.copy, { recursive: true, filter: (f) => !/[\\/](bin|obj)([\\/]|$)/.test(f.slice(src.length)) });
  p.app = readdirSync(path.join(p.copy, 'App')).find((f) => f.endsWith('.csproj'));
  for (const f of [`App/${p.app}`, 'Harness/Harness.csproj']) {
    const file = path.join(p.copy, f);
    writeFileSync(file, readFileSync(file, 'utf8').replaceAll(REFERENCE_TFM, TFM));
    csprojs.push(path.relative(work, file));
  }
  p.index = i;
}
writeFileSync(
  path.join(work, 'all.proj'),
  `<Project>\n  <ItemGroup>\n${csprojs.map((c) => `    <P Include="${c}" />`).join('\n')}\n  </ItemGroup>\n  <Target Name="Restore">\n    <MSBuild Projects="@(P)" Targets="Restore" BuildInParallel="true" Properties="Configuration=Release" />\n  </Target>\n  <Target Name="Build">\n    <MSBuild Projects="@(P)" Targets="Build" BuildInParallel="true" ContinueOnError="true" Properties="Configuration=Release" />\n  </Target>\n</Project>\n`,
);
run('dotnet', ['msbuild', 'all.proj', '-t:Restore', '-m', '-nologo', '-v:q'], work);
const build = run('dotnet', ['msbuild', 'all.proj', '-t:Build', '-m', '-nologo', '-v:q', '-clp:NoSummary'], work);
const diagnostics = build.out.split('\n').filter((l) => /\b(warning|error) [A-Z]+\d+/.test(l));

function serverVersion() {
  // Older sqlcmd builds on PATH cannot resolve LocalDB instance names, so prefer the ODBC one.
  const odbc = 'C:/Program Files/Microsoft SQL Server/Client SDK/ODBC/170/Tools/Binn/SQLCMD.EXE';
  const r = run(
    existsSync(odbc) ? odbc : 'sqlcmd',
    [
      '-S',
      SERVER,
      '-E',
      '-h',
      '-1',
      '-W',
      '-Q',
      "SET NOCOUNT ON; SELECT CAST(SERVERPROPERTY('ProductVersion') AS nvarchar(40)) + N' ' + CAST(SERVERPROPERTY('Edition') AS nvarchar(60))",
    ],
    REPO_ROOT,
    60000,
  );
  const kind = SERVER.toLowerCase().startsWith('(localdb)') ? 'SQL Server LocalDB' : 'SQL Server';
  return `${kind} ${r.code === 0 ? r.stdout.trim() : '(version not read)'}`;
}
const results = [];
const add = (p, check, status, detail) => results.push({ p, check, status, detail });
for (const p of selected) {
  const own = [...new Set(diagnostics.filter((l) => l.replaceAll('\\', '/').includes(`/${p.rel}/`)).map((l) => l.trim()))];
  const tfm = `${TFM}-windows`;
  const src = path.join(presentations, p.rel);
  const appDll = path.join(p.copy, 'App', 'bin', 'Release', tfm, p.app.replace(/csproj$/, 'dll'));
  const harnessDll = path.join(p.copy, 'Harness', 'bin', 'Release', tfm, 'Harness.dll');
  if (!existsSync(appDll) || own.length) {
    add(p, 'compile', 'FAIL', own.join('\n') || build.out.slice(0, 600));
    continue;
  }
  add(p, 'compile', 'PASS', 'no errors, no warnings');
  if (!existsSync(harnessDll)) {
    add(p, 'runtime check', 'FAIL', 'the harness did not build');
    continue;
  }
  if (DB && !SERVER && readFileSync(path.join(src, 'Harness', 'Harness.cs'), 'utf8').includes('DbKit.Run')) {
    add(p, 'runtime check', 'PENDING', 'no SQL Server given in C403_TEST_SERVER');
    continue;
  }
  const out = path.join(work, 'out', String(p.index));
  mkdirSync(out, { recursive: true });
  const r = run('dotnet', [harnessDll, ...(WRITE ? [out] : [])], p.copy, 90000);
  const actual = norm(r.stdout);
  const expected = path.join(src, 'expected-output.txt');
  if (r.code !== 0) {
    add(p, 'runtime check', 'FAIL', `exit code ${r.code}: ${r.out.trim().slice(0, 900)}`);
    continue;
  }
  if (existsSync(expected) && norm(readFileSync(expected, 'utf8')) === actual)
    add(p, 'runtime check', 'PASS', 'output equals expected-output.txt');
  else if (WRITE) {
    writeFileSync(expected, `${actual}\n`);
    add(p, 'runtime check', 'PASS', 'expected-output.txt stored from this run');
  } else add(p, 'runtime check', 'FAIL', `output differs from expected-output.txt\n--- actual\n${actual}`);
  if (!WRITE) continue;
  // Screenshots and the control list, taken from the same run.
  const controls = path.join(out, 'controls.txt');
  if (existsSync(controls)) writeFileSync(path.join(src, 'controls.txt'), readFileSync(controls, 'utf8').replace(/\r\n/g, '\n'));
  const metaFile = p.kind === 'demonstration' ? 'verify.json' : p.kind === 'capstone' ? null : 'practical.yaml';
  if (metaFile && !existsSync(path.join(src, metaFile))) continue;
  const meta =
    p.kind === 'demonstration'
      ? JSON.parse(readFileSync(path.join(src, 'verify.json'), 'utf8'))
      : p.kind === 'capstone'
        ? {}
        : loadYaml(readFileSync(path.join(src, 'practical.yaml'), 'utf8'));
  for (const file of readdirSync(out).filter((f) => f.endsWith('.png'))) {
    const shot = file.replace(/\.png$/, '');
    let target;
    if (p.kind === 'demonstration')
      target = meta.picture && path.join(REPO_ROOT, meta.picture.replace(/\.png$/, shot === 'form' ? '.png' : `-${shot}.png`));
    else target = path.join(src, p.kind === 'capstone' ? 'docs/screenshots' : '', shot === 'form' ? 'form.png' : `${shot}.png`);
    if (!target) continue;
    mkdirSync(path.dirname(target), { recursive: true });
    cpSync(path.join(out, file), target);
  }
}
try {
  run('dotnet', ['build-server', 'shutdown'], work);
  rmSync(work, { recursive: true, force: true, maxRetries: 3 });
} catch {
  // A locked temporary file is not a verification failure.
}

const fails = results.filter((r) => r.status === 'FAIL');
for (const r of fails) console.log(`FAIL  ${r.p.rel} ${r.check}: ${r.detail}`);
const count = (check, status) => results.filter((r) => r.check === check && r.status === status).length;
const pending = count('runtime check', 'PENDING');
const summary = `${selected.length} projects; compile: ${count('compile', 'PASS')} passed, ${count('compile', 'FAIL')} failed; runtime check: ${count('runtime check', 'PASS')} passed, ${count('runtime check', 'FAIL')} failed${pending ? `, ${pending} pending (no database server)` : ''}`;
if (!ONLY) {
  writeFileSync(
    path.join(REPO_ROOT, 'docs', 'verification', `${DB ? 'database' : 'winforms'}${COMPAT ? `-net${MAJOR}` : ''}.md`),
    [
      `# ${DB ? 'Database projects of Unit 5 and the Student Management System' : 'Windows Forms projects of Units 3 and 4'}: compilation and runtime checks (${TFM}${COMPAT ? ' COMPATIBILITY run' : ''})`,
      '',
      `Generated by \`node scripts/verify-winforms.mjs${DB ? ' --db' : ''}${COMPAT ? ` --tfm=${TFM}` : ''}\` on ${new Date().toISOString().slice(0, 10)}. Do not edit by hand.`,
      '',
      `SDK **${sdk}**, target framework **${TFM}-windows**, Windows ${os.release()} (${os.arch()}).`,
      ...(COMPAT ? ['**This is a compatibility run, not verification against the .NET 10 reference baseline (P-20).**'] : []),
      '',
      ...(DB
        ? [
            SERVER
              ? `Database server: **${serverVersion()}**. Each check creates its own database (CS403_Test_…), reads results back from it and drops it. OLE DB checks create their own temporary Access file.`
              : '**No database server was given: the programs were only compiled.**',
            '',
          ]
        : []),
      `Result: ${summary}.`,
      '',
      'Method: the student project is compiled unchanged; a separate harness shows the form, operates it by code and window messages, answers dialogs automatically and prints what the controls show. This is automated programmatic interaction. No manual testing and no Visual Studio Designer testing is claimed.',
      '',
      '| Project | Kind | Check | Result | Detail |',
      '|---|---|---|---|---|',
      ...results.map((r) => `| ${r.p.rel} | ${r.p.kind} | ${r.check} | ${r.status} | ${r.detail.split('\n')[0]} |`),
      '',
    ].join('\n'),
  );
}
console.log(`Windows Forms verification (.NET SDK ${sdk}, ${TFM}-windows): ${summary}`);
process.exit(fails.length ? 1 : 0);
