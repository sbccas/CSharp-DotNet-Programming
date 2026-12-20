// Compiles and runs the C# examples in the lecture notes and the Unit demo projects,
// then compares real program output with the output blocks shown to students.
//
//   node scripts/verify-code-examples.mjs            check only (exit 1 on mismatch)
//   node scripts/verify-code-examples.mjs --write    also copy real output into the notes
//   node scripts/verify-code-examples.mjs --strict   fail (exit 1) instead of SKIPPED when no .NET 10 SDK
//   node scripts/verify-code-examples.mjs --unit=2   only one unit (report: code-examples-unit2.md)
//   node scripts/verify-code-examples.mjs --tfm=net8.0
//        COMPATIBILITY run with an older installed SDK. It is not a verification against the .NET 10
//        reference baseline and is reported in a separate file (code-examples-net8...md).
// Windows Forms demos ("windowsForms": true in verify.json): "buildOnly" is the student project (compiled
// only), "project" is an automated harness that is compiled AND run. The run needs Windows; elsewhere it is
// reported as SKIPPED. A note fence is never run as a Windows Forms program.
//
// Note format (2_Lecture_Notes/Unit-N/*.md):
//   ```csharp title="Program.cs" verify [project="AssemblyDemo"] [expect-warning="CS3001"]
//   ...complete program...
//   ```
//   ```text output            <- exact output, compared line by line
//   ```text output sample     <- machine-dependent output: the program must run and print the
//                                same number of lines; the text is not compared
//   ```text output demo="1.09_Class_Library"   <- must equal that demo's expected-output.txt
//   ```csharp title="Program.cs" from="1.11_AppSettings_Json/Program.cs"   <- must equal the demo file
// Demo projects: any folder under 3_Projects_Presentations/Practical_Programs/Unit-N/Demos/
// with a verify.json ({ "project": "relative/path/to/App.csproj" }) and expected-output.txt.
//
// Needs a .NET 10 SDK on PATH. It builds in a temporary folder, never in the repository, and
// changes nothing system-wide. If no .NET 10 SDK is found it reports SKIPPED and exits 0 (a skip is never
// reported as PASS); with --strict or VERIFY_CODE_STRICT=1 it fails instead.
// Results are written to docs/verification/code-examples.md.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { REPO_ROOT } from './lib/content-sources.mjs';

const WRITE = process.argv.includes('--write');
const STRICT = process.argv.includes('--strict') || process.env.VERIFY_CODE_STRICT === '1';
const REFERENCE_TFM = 'net10.0';
const TFM = process.argv.find((a) => a.startsWith('--tfm='))?.slice(6) ?? REFERENCE_TFM;
const MAJOR = Number(/^net(\d+)\.0$/.exec(TFM)?.[1]);
if (!MAJOR) {
  console.error(`Unsupported --tfm value: ${TFM}`);
  process.exit(1);
}
const COMPAT = TFM !== REFERENCE_TFM;
const UNIT = Number(process.argv.find((a) => a.startsWith('--unit='))?.slice(7) ?? 0);
const UNITS = UNIT ? [UNIT] : [1, 2, 3, 4, 5];
// Note folders: the units and, unless one unit was asked for, the supplementary OOP module.
const NOTE_DIRS = [...UNITS.map((u) => ({ u, folder: `Unit-${u}` })), ...(UNIT ? [] : [{ u: 0, folder: 'Supplementary_OOP' }])];
const norm = (s) =>
  s
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trimEnd())
    .join('\n')
    .replace(/\n+$/, '');

function run(cmd, args, cwd) {
  const r = spawnSync(cmd, args, {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, DOTNET_CLI_TELEMETRY_OPTOUT: '1', DOTNET_NOLOGO: '1', DOTNET_CLI_UI_LANGUAGE: 'en' },
  });
  return { code: r.status ?? 1, out: (r.stdout ?? '') + (r.stderr ? `\n${r.stderr}` : ''), stdout: r.stdout ?? '' };
}

const sdks = run('dotnet', ['--list-sdks']);
const hasSdk = sdks.code === 0 && [...sdks.stdout.matchAll(/^(\d+)\.\d+\.\d+/gm)].some((m) => Number(m[1]) >= MAJOR);
if (!hasSdk) {
  if (STRICT) {
    console.error(`Code example verification: FAILED (strict mode): a .NET ${MAJOR} SDK is required but none was found on PATH.`);
    console.error('No examples were compiled or run. Nothing was installed.');
    process.exit(1);
  }
  console.log(`Code example verification: SKIPPED (no .NET ${MAJOR} SDK found on PATH). No examples were compiled or run.`);
  console.log('This is not a pass. Nothing was installed. Use --strict to make a missing SDK fail.');
  process.exit(0);
}
const sdkVersion = run('dotnet', ['--version']).stdout.trim();

/** Parse fences: returns [{lang, meta, body, start, end, line}] with character offsets of the body. */
function fences(text) {
  const out = [];
  const re = /^```([^\s`]*)([^\n]*)\n([\s\S]*?)^```[ \t]*$/gm;
  let m;
  while ((m = re.exec(text))) {
    const bodyStart = m.index + 3 + m[1].length + m[2].length + 1;
    out.push({
      lang: m[1],
      meta: m[2].trim(),
      body: m[3],
      start: bodyStart,
      end: bodyStart + m[3].length,
      line: text.slice(0, m.index).split('\n').length,
    });
  }
  return out;
}

const attr = (meta, name) => new RegExp(`${name}="([^"]+)"`).exec(meta)?.[1];
const practicals = path.join(REPO_ROOT, '3_Projects_Presentations', 'Practical_Programs');
const work = mkdtempSync(path.join(os.tmpdir(), 'lab-verify-'));
const results = [];
let failures = 0;

/** Compatibility runs only: retarget the temporary COPY of a demo, never the repository files. */
function retarget(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) retarget(p);
    else if (e.name.endsWith('.csproj')) writeFileSync(p, readFileSync(p, 'utf8').replaceAll(REFERENCE_TFM, TFM));
  }
}

function buildAndRun(dir, project, expectWarnings) {
  const build = run('dotnet', ['build', project, '-c', 'Release', '-nologo', '-v', 'q', '-clp:NoSummary'], dir);
  const warnings = [...new Set([...build.out.matchAll(/warning (CS\d{4})/g)].map((m) => m[1]))].sort();
  if (build.code !== 0) return { ok: false, reason: `build failed:\n${build.out.trim()}`, warnings };
  const missing = expectWarnings.filter((w) => !warnings.includes(w));
  const unexpected = warnings.filter((w) => !expectWarnings.includes(w));
  if (missing.length) return { ok: false, reason: `expected compiler warning(s) not produced: ${missing.join(', ')}`, warnings };
  if (unexpected.length) return { ok: false, reason: `unexpected compiler warning(s): ${unexpected.join(', ')}`, warnings };
  const exe = run('dotnet', ['run', '--project', project, '-c', 'Release', '--no-build'], dir);
  if (exe.code !== 0) return { ok: false, reason: `program exited with code ${exe.code}:\n${exe.out.trim()}`, warnings };
  return { ok: true, output: norm(exe.stdout), warnings };
}

// 1. Demo projects (first, so notes can be checked against their verified output)
for (const u of UNITS) {
  const demos = path.join(practicals, `Unit-${u}`, 'Demos');
  if (!existsSync(demos)) continue;
  for (const d of readdirSync(demos, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort()) {
    const src = path.join(demos, d);
    if (!existsSync(path.join(src, 'verify.json'))) continue;
    const cfg = JSON.parse(readFileSync(path.join(src, 'verify.json'), 'utf8'));
    // Unit 3 and 4 demonstrations are built and run together by scripts/verify-winforms.mjs.
    if (cfg.suite) continue;
    const copy = path.join(work, `demo-${d}`);
    cpSync(src, copy, { recursive: true, filter: (p) => !/[\\/](bin|obj)([\\/]|$)/.test(p.slice(src.length)) });
    if (COMPAT) retarget(copy);
    const where = path.relative(REPO_ROOT, src).replaceAll('\\', '/');
    const winArgs = cfg.windowsForms && process.platform !== 'win32' ? ['-p:EnableWindowsTargeting=true'] : [];
    if (cfg.buildOnly) {
      const b = run('dotnet', ['build', cfg.buildOnly, '-c', 'Release', '-nologo', '-v', 'q', '-clp:NoSummary', ...winArgs], copy);
      const warnings = [...new Set([...b.out.matchAll(/warning (CS\d{4})/g)].map((m) => m[1]))].sort();
      const ok = b.code === 0 && warnings.length === 0;
      if (!ok) failures++;
      results.push({
        where: `${where}/${cfg.buildOnly}`,
        kind: 'demo project (compile only)',
        warnings,
        status: ok ? 'PASS' : 'FAIL',
        detail: ok ? 'compiled without warnings; not run by this step' : `build failed or warned: ${b.out.trim()}`,
      });
    }
    if (cfg.windowsForms && process.platform !== 'win32') {
      results.push({
        where,
        kind: 'Windows Forms runtime test',
        warnings: [],
        status: 'SKIPPED',
        detail: 'Windows is required to run Windows Forms; not run',
      });
      continue;
    }
    const r = buildAndRun(copy, cfg.project, cfg.expectWarnings ?? []);
    const res = {
      where,
      kind: cfg.windowsForms ? 'Windows Forms runtime test (automated harness)' : 'demo project',
      warnings: r.warnings,
      status: 'PASS',
      detail: '',
    };
    const expectedFile = path.join(src, 'expected-output.txt');
    if (!r.ok) {
      res.status = 'FAIL';
      res.detail = r.reason;
    } else if (!existsSync(expectedFile) || norm(readFileSync(expectedFile, 'utf8')) !== r.output) {
      if (WRITE) {
        writeFileSync(expectedFile, `${r.output}\n`);
        res.detail = 'expected-output.txt updated from real run';
      } else {
        res.status = 'FAIL';
        res.detail = `output differs from expected-output.txt.\n--- actual\n${r.output}`;
      }
    } else res.detail = 'output matches expected-output.txt';
    if (res.status === 'FAIL') failures++;
    results.push(res);
  }
}

// 2. Lecture note examples
for (const { u, folder } of NOTE_DIRS) {
  const dir = path.join(REPO_ROOT, '2_Lecture_Notes', folder);
  if (!existsSync(dir)) continue;
  for (const name of readdirSync(dir)
    .filter((n) => /^(\d\.\d{2}|S\d)_.*\.md$/.test(n))
    .sort()) {
    const file = path.join(dir, name);
    let text = readFileSync(file, 'utf8');
    const edits = [];
    const fs_ = fences(text);
    // Code blocks copied from a demo project: ```csharp title="Program.cs" from="1.11_AppSettings_Json/Program.cs"
    for (const f of fs_) {
      const from = attr(f.meta, 'from');
      if (!from) continue;
      const where = `${path.relative(REPO_ROOT, file).replaceAll('\\', '/')}:${f.line}`;
      const src = path.join(practicals, `Unit-${u}`, 'Demos', ...from.split('/'));
      const ok = existsSync(src) && norm(readFileSync(src, 'utf8').replace(/^\uFEFF/, '')) === norm(f.body);
      results.push({
        where,
        kind: 'note copy of demo file',
        warnings: [],
        status: ok ? 'PASS' : 'FAIL',
        detail: ok ? `identical to Demos/${from}` : `differs from Demos/${from}`,
      });
      if (!ok) failures++;
    }
    // Output blocks that show a demo project's output: ```text output demo="1.09_Class_Library"
    for (const f of fs_) {
      const demo = /\boutput\b/.test(f.meta) ? attr(f.meta, 'demo') : undefined;
      if (!demo) continue;
      const where = `${path.relative(REPO_ROOT, file).replaceAll('\\', '/')}:${f.line}`;
      const expected = path.join(practicals, `Unit-${u}`, 'Demos', demo, 'expected-output.txt');
      const res = { where, kind: 'note output of demo', warnings: [], status: 'PASS', detail: `matches Demos/${demo}/expected-output.txt` };
      if (!existsSync(expected)) {
        res.status = 'FAIL';
        res.detail = `no expected-output.txt for demo ${demo}`;
      } else if (norm(readFileSync(expected, 'utf8')) !== norm(f.body)) {
        if (WRITE) {
          edits.push({ start: f.start, end: f.end, text: `${norm(readFileSync(expected, 'utf8'))}\n` });
          res.detail = 'output block updated from demo expected-output.txt';
        } else {
          res.status = 'FAIL';
          res.detail = `differs from Demos/${demo}/expected-output.txt`;
        }
      }
      if (res.status === 'FAIL') failures++;
      results.push(res);
    }
    fs_.forEach((f, i) => {
      if (f.lang !== 'csharp' || !/(^|\s)verify(\s|$)/.test(f.meta)) return;
      const project = attr(f.meta, 'project') ?? 'Example';
      const expectWarnings = (attr(f.meta, 'expect-warning') ?? '').split(',').filter(Boolean);
      const outFence = fs_.slice(i + 1).find((g) => g.lang === 'csharp' || /\boutput\b/.test(g.meta));
      const where = `${path.relative(REPO_ROOT, file).replaceAll('\\', '/')}:${f.line}`;
      const pdir = path.join(work, `${name.split('_')[0]}-${f.line}`);
      mkdirSync(pdir, { recursive: true });
      writeFileSync(
        path.join(pdir, `${project}.csproj`),
        `<Project Sdk="Microsoft.NET.Sdk">\n  <PropertyGroup>\n    <OutputType>Exe</OutputType>\n    <TargetFramework>${TFM}</TargetFramework>\n    <ImplicitUsings>enable</ImplicitUsings>\n    <Nullable>enable</Nullable>\n  </PropertyGroup>\n</Project>\n`,
      );
      writeFileSync(path.join(pdir, 'Program.cs'), f.body);
      const r = buildAndRun(pdir, `${project}.csproj`, expectWarnings);
      const res = { where, kind: 'note example', warnings: r.warnings, status: 'PASS', detail: '' };
      if (!r.ok) {
        res.status = 'FAIL';
        res.detail = r.reason;
      } else if (!outFence || !/\boutput\b/.test(outFence.meta)) {
        res.detail = 'ran; no output block follows';
      } else if (/\bsample\b/.test(outFence.meta)) {
        const want = norm(outFence.body).split('\n').length;
        const got = r.output.split('\n').length;
        if (want !== got) {
          res.status = 'FAIL';
          res.detail = `sample output has ${want} lines, program printed ${got}`;
        } else res.detail = 'machine-dependent output: ran, line count matches';
        if (WRITE) edits.push({ start: outFence.start, end: outFence.end, text: `${r.output}\n` });
      } else if (norm(outFence.body) !== r.output) {
        if (WRITE) {
          edits.push({ start: outFence.start, end: outFence.end, text: `${r.output}\n` });
          res.detail = 'output block updated from real run';
        } else {
          res.status = 'FAIL';
          res.detail = `output differs.\n--- expected\n${norm(outFence.body)}\n--- actual\n${r.output}`;
        }
      } else res.detail = 'output matches';
      if (res.status === 'FAIL') failures++;
      results.push(res);
    });
    if (WRITE && edits.length) {
      for (const e of edits.sort((a, b) => b.start - a.start)) text = text.slice(0, e.start) + e.text + text.slice(e.end);
      writeFileSync(file, text);
    }
  }
}

rmSync(work, { recursive: true, force: true });

// Report (no machine names, user names or local paths)
const runtime =
  run('dotnet', ['--list-runtimes']).stdout.match(new RegExp(`Microsoft\\.NETCore\\.App (${MAJOR}\\.\\d+\\.\\d+)`))?.[1] ?? 'unknown';
const osName = { win32: 'Windows', linux: 'Linux', darwin: 'macOS' }[process.platform] ?? process.platform;
const skipped = results.filter((r) => r.status === 'SKIPPED').length;
const passed = results.length - failures - skipped;
const reportName = `code-examples${COMPAT ? `-net${MAJOR}` : ''}${UNIT ? `-unit${UNIT}` : ''}.md`;
const lines = [
  '# Code example verification',
  '',
  'Generated by `npm run verify:code` (website/scripts/verify-code-examples.mjs). Do not edit by hand.',
  '',
  ...(COMPAT
    ? [
        `**Compatibility run only.** The examples were built for \`${TFM}\` with an installed .NET ${MAJOR} SDK. This is NOT a`,
        `verification against the course reference baseline (\`${REFERENCE_TFM}\`, C# 14).`,
        '',
      ]
    : []),
  `- Date: ${new Date().toISOString().slice(0, 10)}`,
  `- .NET SDK: ${sdkVersion}; runtime Microsoft.NETCore.App ${runtime}; target ${TFM}`,
  `- Operating system family: ${osName} (${os.arch()})`,
  `- Scope: ${UNIT ? `Unit ${UNIT}` : 'all units and the supplementary OOP module'}`,
  `- Result: ${passed} passed, ${failures} failed, ${skipped} skipped (of ${results.length})`,
  '',
  '| Example | Kind | Result | Compiler warnings | Detail |',
  '|---|---|---|---|---|',
  ...results.map(
    (r) => `| ${r.where} | ${r.kind} | ${r.status} | ${r.warnings?.length ? r.warnings.join(', ') : 'none'} | ${r.detail.split('\n')[0]} |`,
  ),
  '',
];
mkdirSync(path.join(REPO_ROOT, 'docs', 'verification'), { recursive: true });
writeFileSync(path.join(REPO_ROOT, 'docs', 'verification', reportName), lines.join('\n'));

for (const r of results) console.log(`${r.status}  ${r.where}  ${r.detail}`);
console.log(`\nCode example verification (.NET SDK ${sdkVersion}, ${TFM}): ${passed} passed, ${failures} failed, ${skipped} skipped`);
process.exit(failures ? 1 : 0);
