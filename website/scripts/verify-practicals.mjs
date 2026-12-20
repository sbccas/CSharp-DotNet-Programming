// Compiles and runs the solved practical programs and compares the real output with the stored files.
//
//   node scripts/verify-practicals.mjs                  check against expected-output*.txt
//   node scripts/verify-practicals.mjs --write          store the real output (review the diff afterwards)
//   node scripts/verify-practicals.mjs --tfm=net8.0     COMPATIBILITY run with an older SDK (not .NET 10 verification)
//   node scripts/verify-practicals.mjs --strict         fail instead of SKIPPED when the SDK is missing
//   node scripts/verify-practicals.mjs --only=p2-14     one practical (no report is written)
//
// Practicals: 3_Projects_Presentations/Practical_Programs/Unit-N/P<N>.<NN>_<Title>/practical.yaml.
// Console programs: Program.cs is compiled unchanged, with the settings of "dotnet new console" (implicit usings,
// nullable enabled); compiler warnings count as failures. Every entry of "runs" is executed with its input.
// So that the stored output looks like the console window, the test project adds one file (EchoInput) that
// repeats each line read from the redirected input in the output, as a keyboard echo would do.
// Windows Forms programs: the student project is compiled, and an automated harness that operates the form is
// compiled and run. Both results are reported separately. Running needs Windows; elsewhere it is SKIPPED.
// Builds happen in a temporary folder. Nothing is installed.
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
const REFERENCE_TFM = 'net10.0';
const TFM = arg('tfm') ?? REFERENCE_TFM;
const MAJOR = Number(/^net(\d+)\.0$/.exec(TFM)?.[1]);
const COMPAT = TFM !== REFERENCE_TFM;
if (!MAJOR) {
  console.error(`Unsupported --tfm value: ${TFM}`);
  process.exit(1);
}
const norm = (s) =>
  s
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trimEnd())
    .join('\n')
    .replace(/\n+$/, '');
function run(cmd, args, cwd, input, timeout) {
  const r = spawnSync(cmd, args, {
    cwd,
    input,
    timeout,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, DOTNET_CLI_TELEMETRY_OPTOUT: '1', DOTNET_NOLOGO: '1', DOTNET_CLI_UI_LANGUAGE: 'en' },
  });
  return { code: r.status ?? 1, stdout: r.stdout ?? '', out: (r.stdout ?? '') + (r.stderr ? `\n${r.stderr}` : '') };
}

const sdk = [...run('dotnet', ['--list-sdks']).stdout.matchAll(/^(\d+)\.\d+\.\d+/gm)]
  .filter((m) => Number(m[1]) === MAJOR)
  .map((m) => m[0])
  .sort()
  .pop();
if (!sdk) {
  const msg = `Practical verification: no .NET ${MAJOR} SDK found on PATH. No program was compiled or run. Nothing was installed.`;
  if (STRICT) {
    console.error(`${msg}\nFAILED (strict mode).`);
    process.exit(1);
  }
  console.log(`${msg}\nSKIPPED – this is not a pass. Use --strict to make a missing SDK fail.`);
  process.exit(0);
}

// Units 3 and 4, the mini projects and the Unit 5 database programs are verified by scripts/verify-winforms.mjs
// (Unit 5 with --db, which needs a practice SQL Server).
const root = path.join(REPO_ROOT, '3_Projects_Presentations', 'Practical_Programs');
const practicals = [1, 2].flatMap((u) => {
  const dir = path.join(root, `Unit-${u}`);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((d) => existsSync(path.join(dir, d, 'practical.yaml')))
    .sort()
    .map((d) => ({ dir: path.join(dir, d), folder: d, meta: loadYaml(readFileSync(path.join(dir, d, 'practical.yaml'), 'utf8')) }));
});
const selected = practicals.filter((p) => !ONLY || p.meta.id === ONLY);
if (!selected.length) {
  console.error('No practicals found.');
  process.exit(1);
}

const work = mkdtempSync(path.join(os.tmpdir(), 'practicals-'));
writeFileSync(path.join(work, 'global.json'), JSON.stringify({ sdk: { version: sdk, rollForward: 'disable' } }));
const ECHO = `// Test support only, not part of the student program: repeats redirected input in the output.
using System;
using System.IO;
using System.Runtime.CompilerServices;

internal sealed class EchoInput : TextReader
{
    private readonly TextReader _inner;
    private EchoInput(TextReader inner) { _inner = inner; }

    [ModuleInitializer]
    internal static void Install() { Console.SetIn(new EchoInput(Console.In)); }

    public override string? ReadLine()
    {
        string? line = _inner.ReadLine();
        if (line != null) { Console.WriteLine(line); }
        return line;
    }
}
`;
const results = [];
const add = (p, kind, status, detail, warnings = []) => results.push({ p, kind, status, detail, warnings });
const BUILD = ['-c', 'Release', '-nologo', '-v', 'q', '-clp:NoSummary'];
const warningsOf = (out) => [...new Set([...out.matchAll(/warning ([A-Z]+\d+)/g)].map((m) => m[1]))].sort();

/** Compare with (or store) the expected output of one run. */
function compare(p, runSpec, kind, r, warnings) {
  if (r.code !== 0) return add(p, kind, 'FAIL', `exit code ${r.code}: ${r.out.trim().slice(0, 400)}`, warnings);
  const actual = norm(r.stdout);
  const file = path.join(p.dir, runSpec.expectedOutputFile);
  if (existsSync(file) && norm(readFileSync(file, 'utf8')) === actual)
    return add(p, kind, 'PASS', `output equals ${runSpec.expectedOutputFile}`, warnings);
  if (WRITE) {
    writeFileSync(file, `${actual}\n`);
    return add(p, kind, 'PASS', `${runSpec.expectedOutputFile} stored from this run`, warnings);
  }
  add(p, kind, 'FAIL', `output differs from ${runSpec.expectedOutputFile}\n--- actual\n${actual}`, warnings);
}

const consoles = selected.filter((p) => p.meta.projectType === 'console');
if (consoles.length) {
  for (const p of consoles) {
    const name = p.meta.id.replace('-', '');
    const d = path.join(work, name);
    mkdirSync(d, { recursive: true });
    writeFileSync(
      path.join(d, `${name}.csproj`),
      `<Project Sdk="Microsoft.NET.Sdk">\n  <PropertyGroup>\n    <OutputType>Exe</OutputType>\n    <TargetFramework>${TFM}</TargetFramework>\n    <ImplicitUsings>enable</ImplicitUsings>\n    <Nullable>enable</Nullable>\n  </PropertyGroup>\n</Project>\n`,
    );
    for (const f of p.meta.sourceFiles) cpSync(path.join(p.dir, f), path.join(d, f));
    writeFileSync(path.join(d, 'EchoInput.test.cs'), ECHO);
  }
  // One solution, so that all projects are built in parallel.
  run('dotnet', ['new', 'sln', '-n', 'All'], work);
  // The .NET 10 SDK creates All.slnx here; earlier SDKs create All.sln.
  const solution = existsSync(path.join(work, 'All.slnx')) ? 'All.slnx' : 'All.sln';
  const projects = consoles.map((p) => p.meta.id.replace('-', '')).map((n) => path.join(n, `${n}.csproj`));
  const added = run('dotnet', ['sln', solution, 'add', ...projects], work);
  if (added.code !== 0) console.error(added.out);
  const build = run('dotnet', ['build', solution, ...BUILD], work);
  for (const p of consoles) {
    const name = p.meta.id.replace('-', '');
    const own = build.out
      .split('\n')
      .filter((l) => l.includes(`${name}.csproj`))
      .join('\n');
    const warnings = warningsOf(own);
    const dll = path.join(work, name, 'bin', 'Release', TFM, `${name}.dll`);
    if (!existsSync(dll) || / error /.test(own) || warnings.length) {
      add(p, 'compile', 'FAIL', own.trim() || build.out.trim().slice(0, 600), warnings);
      continue;
    }
    add(p, 'compile', 'PASS', 'no errors, no warnings');
    p.meta.runs.forEach((r, i) => compare(p, r, `run ${i + 1}`, run('dotnet', [dll], work, r.input ?? '', 20000), warnings));
  }
}

for (const p of selected.filter((p) => p.meta.projectType === 'winforms')) {
  const d = path.join(work, p.meta.id);
  cpSync(p.dir, d, { recursive: true, filter: (f) => !/[\\/](bin|obj)([\\/]|$)/.test(f.slice(p.dir.length)) });
  const projects = [p.meta.sourceFiles.find((f) => f.endsWith('.csproj')), p.meta.harness];
  for (const f of projects) {
    const file = path.join(d, f);
    writeFileSync(file, readFileSync(file, 'utf8').replaceAll(REFERENCE_TFM, TFM));
  }
  const win = process.platform === 'win32';
  const extra = win ? [] : ['-p:EnableWindowsTargeting=true'];
  const app = run('dotnet', ['build', projects[0], ...BUILD, ...extra], d);
  const w1 = warningsOf(app.out);
  const ok = app.code === 0 && !w1.length;
  add(p, 'Windows Forms compile', ok ? 'PASS' : 'FAIL', ok ? 'no errors, no warnings' : app.out.trim(), w1);
  if (!win) {
    add(p, 'Windows Forms run', 'SKIPPED', 'Windows is required; not run');
    continue;
  }
  const h = run('dotnet', ['build', projects[1], ...BUILD], d);
  if (h.code !== 0) add(p, 'Windows Forms run', 'FAIL', h.out.trim());
  else
    compare(
      p,
      p.meta.runs[0],
      'Windows Forms run',
      run(
        'dotnet',
        // With --write the harness also saves a picture of the opened form for the website.
        [
          'run',
          '--project',
          projects[1],
          '-c',
          'Release',
          '--no-build',
          ...(WRITE && p.meta.picture ? ['--', path.join(p.dir, p.meta.picture)] : []),
        ],
        d,
        '',
        60000,
      ),
      [],
    );
}
rmSync(work, { recursive: true, force: true });

const count = (s, f = () => true) => results.filter((r) => r.status === s && f(r)).length;
for (const r of results.filter((r) => r.status !== 'PASS')) console.log(`${r.status}  ${r.p.meta.number} ${r.kind}: ${r.detail}`);
const isWin = (r) => r.kind.startsWith('Windows');
const summary = `${selected.length} practicals; console: ${count('PASS', (r) => !isWin(r))} passed, ${count('FAIL', (r) => !isWin(r))} failed; Windows Forms: ${count('PASS', isWin)} passed, ${count('FAIL', isWin)} failed, ${count('SKIPPED')} skipped`;
if (!ONLY) {
  const lines = [
    `# Practical programs: real execution (${TFM}${COMPAT ? ' COMPATIBILITY run' : ''})`,
    '',
    `Generated by \`node scripts/verify-practicals.mjs${COMPAT ? ` --tfm=${TFM}` : ''}\` on ${new Date().toISOString().slice(0, 10)}. Do not edit by hand.`,
    '',
    `SDK **${sdk}**, target framework **${TFM}**, ${process.platform === 'win32' ? 'Windows' : process.platform} (${os.arch()}).`,
    ...(COMPAT ? ['**This is a compatibility run, not verification against the .NET 10 reference baseline (P-20).**'] : []),
    '',
    `Result: ${summary}.`,
    '',
    'Console programs are compiled without changes; redirected input is repeated in the output as a console window would show it. The listed runs are selected examples, not exhaustive tests.',
    '',
    '| Practical | Check | Result | Detail |',
    '|---|---|---|---|',
    ...results.map((r) => `| ${r.p.meta.number} ${r.p.meta.title} | ${r.kind} | ${r.status} | ${r.detail.split('\n')[0]} |`),
    '',
  ];
  mkdirSync(path.join(REPO_ROOT, 'docs', 'verification'), { recursive: true });
  writeFileSync(path.join(REPO_ROOT, 'docs', 'verification', `practicals${COMPAT ? `-net${MAJOR}` : ''}.md`), lines.join('\n'));
}
console.log(`Practical verification (.NET SDK ${sdk}, ${TFM}): ${summary}`);
process.exit(count('FAIL') ? 1 : 0);
