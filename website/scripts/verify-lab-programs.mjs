// Real-execution evidence for the execution-model labs (L02 to L07).
//
//   node scripts/verify-lab-programs.mjs                  compare real runs with the stored evidence
//   node scripts/verify-lab-programs.mjs --write          (re)write the evidence files from real runs
//   node scripts/verify-lab-programs.mjs --tfm=net8.0     COMPATIBILITY run with an older SDK (not .NET 10 verification)
//   node scripts/verify-lab-programs.mjs --strict         fail instead of SKIPPED when the SDK is missing
//   node scripts/verify-lab-programs.mjs --lab=l04        only the named lab (repeatable; no report is written)
//
// For every lab and every input combination listed in lab-sources/<lab>/scenarios.json it:
//  1. compiles the reference programs exactly as students see them (lab-sources/<lab>/programs/*.cs with the
//     input values applied by scripts/lib/lab-programs.mjs), each in its own namespace, in one console project,
//     runs every program's Main and records its console output (and the exception, if it ends with one);
//  2. compiles and runs the same programs with recording calls inserted mechanically by the TraceWeaver tool
//     (lab-sources/tools/TraceWeaver, which uses the compiler library of the installed SDK). The recording lists
//     every executed statement with its line, the variables in scope and the contents of the objects they
//     refer to. The woven program must print exactly what the reference program prints;
//  3. L06 and L07 only: also runs the hand-written instrumented mirror (lab-sources/<lab>/instrumented/) and
//     checks that its CALL, SET, RET, COND and OUT events agree, in order, with the mechanical recording.
// Evidence is stored in src/labs/<lab>/captured/verification.json (L06/L07: mirror events; L02 to L05: records).
// tests/unit/lab-exec-verification.test.ts and lab-memory-verification.test.ts compare every simulation with it.
// Builds happen in a temporary folder; nothing is installed and nothing outside this repository is changed.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { REPO_ROOT, WEBSITE_DIR } from './lib/content-sources.mjs';
import { applyInputs, runKey, verificationInputs } from './lib/lab-programs.mjs';

const WRITE = process.argv.includes('--write');
const STRICT = process.argv.includes('--strict');
const REFERENCE_TFM = 'net10.0';
const TFM = process.argv.find((a) => a.startsWith('--tfm='))?.slice(6) ?? REFERENCE_TFM;
const MAJOR = Number(/^net(\d+)\.0$/.exec(TFM)?.[1]);
const COMPAT = TFM !== REFERENCE_TFM;
const ALL_LABS = ['l02', 'l03', 'l04', 'l05', 'l06', 'l07'];
const ONLY = process.argv.filter((a) => a.startsWith('--lab=')).map((a) => a.slice(6).toLowerCase());
const LABS = ONLY.length ? ALL_LABS.filter((l) => ONLY.includes(l)) : ALL_LABS;
/** Labs whose evidence is the event list of a hand-written instrumented mirror (Phase 2b.1). */
const MIRRORED = new Set(['l06', 'l07']);
if (!MAJOR) {
  console.error(`Unsupported --tfm value: ${TFM}`);
  process.exit(1);
}

function run(cmd, args, cwd, input) {
  const r = spawnSync(cmd, args, {
    cwd,
    input,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    env: { ...process.env, DOTNET_CLI_TELEMETRY_OPTOUT: '1', DOTNET_NOLOGO: '1', DOTNET_CLI_UI_LANGUAGE: 'en' },
  });
  return { code: r.status ?? 1, out: (r.stdout ?? '') + (r.stderr ? `\n${r.stderr}` : ''), stdout: r.stdout ?? '' };
}

const sdks = run('dotnet', ['--list-sdks']);
const installed = [...(sdks.stdout ?? '').matchAll(/^(\d+)\.(\d+)\.(\d+)/gm)].map((m) => m[0]);
const sdk = installed
  .filter((v) => Number(v.split('.')[0]) === MAJOR)
  .sort()
  .pop();
if (sdks.code !== 0 || !sdk) {
  const msg = `Lab program verification: no .NET ${MAJOR} SDK found on PATH. No program was compiled or run. Nothing was installed.`;
  if (STRICT) {
    console.error(`${msg}\nFAILED (strict mode).`);
    process.exit(1);
  }
  console.log(`${msg}\nSKIPPED – this is not a pass. Use --strict to make a missing SDK fail.`);
  process.exit(0);
}

const work = mkdtempSync(path.join(os.tmpdir(), 'lab-exec-'));
// Pin the exact SDK for the temporary builds (global.json in the work folder only).
writeFileSync(path.join(work, 'global.json'), JSON.stringify({ sdk: { version: sdk, rollForward: 'disable' } }, null, 2));
const decode = (s) => s.replace(/\\(n|\\)/g, (_, c) => (c === 'n' ? '\n' : '\\'));
const csproj = (extra = '') => `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>${TFM}</TargetFramework>
    <ImplicitUsings>disable</ImplicitUsings>
    <Nullable>disable</Nullable>
    <InvariantGlobalization>true</InvariantGlobalization>
    ${extra}
  </PropertyGroup>
</Project>
`;
const BUILD = ['build', '-c', 'Release', '-nologo', '-v', 'q', '-clp:NoSummary'];
const RUN = ['run', '-c', 'Release', '--no-build'];
const warningsOf = (out) => [...new Set([...out.matchAll(/warning (CS\d{4})/g)].map((m) => m[1]))].sort();

/** Copy a tool or mirror project, retargeted to the framework of this run. */
function copyProject(from, to) {
  cpSync(from, to, { recursive: true, filter: (p) => !/[\\/](bin|obj)([\\/]|$)/.test(p) });
  for (const f of readdirSync(to).filter((f) => f.endsWith('.csproj')))
    writeFileSync(path.join(to, f), readFileSync(path.join(to, f), 'utf8').replaceAll(REFERENCE_TFM, TFM));
}

/** Write one file per run: the program with its inputs applied, in its own namespace, plus a runner. */
function writeRuns(dir, runs, sourceOf, runner) {
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, 'Runs.csproj'), csproj('<StartupObject>Runner</StartupObject>'));
  const table = runs.map((r, i) => {
    const ns = `V${String(i + 1).padStart(4, '0')}`;
    const lines = applyInputs(sourceOf(r.s), r.values).split('\n');
    const lastUsing = lines.reduce((n, l, k) => (/^using [\w.]+;$/.test(l) ? k : n), -1);
    lines.splice(lastUsing + 1, 0, `namespace ${ns};`);
    writeFileSync(path.join(dir, `${ns}.cs`), lines.join('\n'));
    return `        ("${r.key}", typeof(${ns}.Program)),`;
  });
  writeFileSync(path.join(dir, 'Runner.cs'), runner(table.join('\n')));
}

const runner = (table, before, invoked, failed, after) => `using System;
using System.IO;
using System.Reflection;

static class Runner
{
    static readonly (string Key, Type Program)[] Runs =
    {
${table}
    };

    static string Encode(string s) => s.Replace("\\r\\n", "\\n").Replace("\\\\", "\\\\\\\\").Replace("\\n", "\\\\n");

    static void Main()
    {
        TextWriter real = Console.Out;
        foreach (var (key, program) in Runs)
        {
            string exception = "";
            ${before}
            try
            {
                program.GetMethod("Main", BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic)
                    .Invoke(null, new object[] { new string[0] });
                ${invoked}
            }
            catch (TargetInvocationException e)
            {
                exception = e.InnerException.GetType().FullName + ": " + e.InnerException.Message;
                ${failed}
            }
            Console.SetOut(real);
            ${after}
        }
    }
}
`;
const REFERENCE_RUNNER = (table) =>
  runner(
    table,
    'var buffer = new StringWriter(); Console.SetOut(buffer);',
    '',
    '',
    'real.WriteLine("R " + key + " " + Encode(buffer.ToString())); if (exception != "") real.WriteLine("X " + key + " " + Encode(exception));',
  );
const WOVEN_RUNNER = (table) =>
  runner(
    table,
    '__T.Reset(); Console.SetOut(__T.Out);',
    '',
    '__T.X(e.InnerException);',
    'real.WriteLine("# " + key); for (int i = 0; i < __T.Records.Count; i++) real.WriteLine(__T.Writes[i] + "\\t" + __T.Records[i]);',
  );

/** Events a hand-written mirror must also contain, derived from the mechanical recording of the same run. */
function eventsFromRecords(records) {
  const out = [];
  for (const { writes, text } of records) {
    const [, kind, method, rest] = /^(\w) \d+ (\w+)(.*)$/s.exec(text);
    const printed = / \| > (.*)$/s.exec(rest);
    const vars = Object.fromEntries(
      (/ \| (.*?)(?: \| > .*)?$/s.exec(rest)?.[1] ?? '')
        .split('; ')
        .filter(Boolean)
        .map((p) => [p.slice(0, p.indexOf('=')), p.slice(p.indexOf('=') + 1)]),
    );
    if (kind === 'E' && method !== 'Main')
      out.push(
        `CALL ${method}(${Object.entries(vars)
          .map(([k, v]) => `${k}=${v}`)
          .join(', ')})`,
      );
    if (kind === 'C') out.push(`COND ${/^ (.*?) \| /s.exec(rest)[1]}`);
    if (kind === 'S') for (const w of writes.split(',').filter(Boolean)) if (w in vars) out.push(`SET ${method}.${w}=${vars[w]}`);
    if (printed) out.push(`OUT ${printed[1]}`);
    if (kind === 'R' && method !== 'Main') out.push(`RET ${method}${'return' in vars ? `=${vars.return}` : ''}`);
  }
  return out;
}
/** Comparable part of the mirror's events (out parameters have no value yet when a method starts). */
const comparable = (events) =>
  events
    .filter((e) => /^(CALL|SET|NEXT|COND|OUT|RET) /.test(e) && !/^SET \w+\.\w+=\{|^NEXT done$/.test(e))
    .map((e) => (e.startsWith('CALL') ? e.replace(/, \w+=out/g, '') : e.replace(/^NEXT (?=\w+=)/, 'SET Main.')));

// Build the weaver once; it weaves the programs of every lab.
const weaverDir = path.join(work, 'weaver');
copyProject(path.join(WEBSITE_DIR, 'lab-sources', 'tools', 'TraceWeaver'), weaverDir);
const wb = run('dotnet', BUILD, weaverDir);
if (wb.code !== 0) {
  console.error(`TraceWeaver did not build:\n${wb.out}`);
  process.exit(1);
}

const summary = [];
let failures = 0;

for (const lab of LABS) {
  const labDir = path.join(WEBSITE_DIR, 'lab-sources', lab);
  const spec = JSON.parse(readFileSync(path.join(labDir, 'scenarios.json'), 'utf8'));
  const runs = spec.scenarios.flatMap((s) => verificationInputs(s).map((values) => ({ s, values, key: runKey(s.slug, values) })));
  const problems = [];

  // 1. Reference programs, exactly as shown (each in its own namespace).
  const plainDir = path.join(work, `${lab}-reference`);
  const plain = (s) => readFileSync(path.join(labDir, 'programs', s.file), 'utf8').replace(/\r\n/g, '\n');
  writeRuns(plainDir, runs, plain, REFERENCE_RUNNER);
  const pb = run('dotnet', BUILD, plainDir);
  const plainWarnings = warningsOf(pb.out);
  if (pb.code !== 0) problems.push(`reference programs did not compile:\n${pb.out.trim()}`);
  if (plainWarnings.length) problems.push(`reference programs produced compiler warnings: ${plainWarnings.join(', ')}`);
  const outputs = new Map();
  const exceptions = new Map();
  if (pb.code === 0) {
    const pr = run('dotnet', RUN, plainDir);
    if (pr.code !== 0) problems.push(`reference programs failed:\n${pr.out.trim()}`);
    for (const line of pr.stdout.replace(/\r\n/g, '\n').split('\n')) {
      const m = /^([RX]) (\S+) ?(.*)$/.exec(line);
      if (m) (m[1] === 'R' ? outputs : exceptions).set(m[2], decode(m[3]));
    }
  }

  // 2. The same programs, woven with recording calls.
  const weaveOut = path.join(work, `${lab}-weave`);
  const wr = run('dotnet', [...RUN, '--', path.join(labDir, 'programs'), weaveOut], weaverDir);
  if (wr.code !== 0) problems.push(`weaving failed:\n${wr.out.trim()}`);
  const records = new Map();
  if (wr.code === 0) {
    const wovenDir = path.join(work, `${lab}-woven`);
    writeRuns(wovenDir, runs, (s) => readFileSync(path.join(weaveOut, s.file), 'utf8'), WOVEN_RUNNER);
    cpSync(path.join(WEBSITE_DIR, 'lab-sources', 'tools', 'Recorder.cs'), path.join(wovenDir, 'Recorder.cs'));
    const b = run('dotnet', BUILD, wovenDir);
    if (b.code !== 0) problems.push(`woven programs did not compile:\n${b.out.trim().slice(0, 3000)}`);
    else {
      const r = run('dotnet', RUN, wovenDir);
      if (r.code !== 0) problems.push(`woven programs failed:\n${r.out.trim().slice(0, 3000)}`);
      let current = null;
      for (const line of r.stdout.replace(/\r\n/g, '\n').split('\n')) {
        if (line.startsWith('# ')) records.set((current = line.slice(2)), []);
        else if (line && current) {
          const tab = line.indexOf('\t');
          records.get(current).push({ writes: line.slice(0, tab), text: line.slice(tab + 1) });
        }
      }
    }
  }
  for (const r of runs) {
    const rec = records.get(r.key);
    const output = outputs.get(r.key);
    if (output === undefined) problems.push(`${r.key}: no output from the reference program`);
    if (!rec) {
      problems.push(`${r.key}: no recording`);
      continue;
    }
    const printed = rec
      .map(({ text }) => / \| > (.*)$/s.exec(text)?.[1] ?? '')
      .map(decode)
      .join('');
    if (printed !== output) problems.push(`${r.key}: the recorded output differs from the reference program`);
    const ended = /^X \d+ (\w+)/.exec(rec[rec.length - 1].text)?.[1] ?? '';
    const real = exceptions.get(r.key);
    if (ended !== (real ? /\.(\w+): /.exec(real)[1] : '')) problems.push(`${r.key}: recorded ending differs from the reference program`);
  }

  // 3. Hand-written mirrors (L06, L07), checked against the mechanical recording.
  const evidence = {};
  let events = 0;
  let crossChecked = 0;
  if (MIRRORED.has(lab)) {
    const instDir = path.join(work, `${lab}-instrumented`);
    copyProject(path.join(labDir, 'instrumented'), instDir);
    const ib = run('dotnet', BUILD, instDir);
    if (ib.code !== 0) problems.push(`instrumented mirror did not compile:\n${ib.out.trim()}`);
    const mirrored = new Map();
    if (ib.code === 0) {
      const ir = run('dotnet', RUN, instDir, runs.map((r) => r.key).join('\n') + '\n');
      if (ir.code !== 0) problems.push(`instrumented mirror failed:\n${ir.out.trim()}`);
      let current = null;
      for (const line of ir.stdout.replace(/\r\n/g, '\n').split('\n')) {
        if (line.startsWith('# ')) mirrored.set((current = line.slice(2)), []);
        else if (line && current) mirrored.get(current).push(line);
      }
    }
    for (const r of runs) {
      const ev = mirrored.get(r.key);
      const output = outputs.get(r.key);
      if (!ev || output === undefined) {
        problems.push(`${r.key}: no events from the instrumented mirror`);
        continue;
      }
      const text = ev
        .filter((e) => e.startsWith('OUT '))
        .map((e) => decode(e.slice(4)))
        .join('');
      if (text !== output) problems.push(`${r.key}: instrumented output differs from the reference program`);
      // Assignments of whole arrays appear in the recording (with contents) but not in the mirrors.
      const derived = eventsFromRecords(records.get(r.key) ?? []).filter((e) => !/^SET \w+\.\w+=@/.test(e));
      const own = comparable(ev);
      const at = own.findIndex((e, i) => e !== derived[i]);
      if (at >= 0 || own.length !== derived.length) {
        const n = at >= 0 ? at : own.length;
        problems.push(
          `${r.key}: mirror and mechanical recording differ at event ${n + 1}: mirror "${own[n] ?? ''}", recorded "${derived[n] ?? ''}"`,
        );
      } else crossChecked += own.length;
      events += ev.length;
      evidence[r.key] = { output, events: ev };
    }
  } else {
    for (const r of runs) {
      const rec = (records.get(r.key) ?? []).map((x) => x.text);
      events += rec.length;
      evidence[r.key] = {
        output: outputs.get(r.key),
        ...(exceptions.has(r.key) ? { exception: exceptions.get(r.key) } : {}),
        records: rec,
      };
    }
  }

  const file = path.join(WEBSITE_DIR, 'src', 'labs', lab, 'captured', 'verification.json');
  const capturedWith = {
    sdk,
    targetFramework: TFM,
    mode: COMPAT ? 'compatibility' : 'reference',
    os: `${os.type()} ${os.release()} (${process.platform} ${process.arch})`,
    date: new Date().toISOString().slice(0, 10),
  };
  if (!problems.length) {
    if (WRITE) {
      mkdirSync(path.dirname(file), { recursive: true });
      // Records are long: one run per line keeps the file and its diffs readable.
      const text = MIRRORED.has(lab)
        ? JSON.stringify({ lab: spec.lab, capturedWith, runs: evidence }, null, 2)
        : `{\n  "lab": "${spec.lab}",\n  "capturedWith": ${JSON.stringify(capturedWith)},\n  "runs": {\n${Object.entries(evidence)
            .map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`)
            .join(',\n')}\n  }\n}`;
      writeFileSync(file, `${text}\n`);
    } else if (!existsSync(file)) problems.push(`no stored evidence (${path.relative(REPO_ROOT, file)}); run with --write`);
    else {
      const stored = JSON.parse(readFileSync(file, 'utf8')).runs;
      for (const r of runs) {
        if (!stored[r.key]) problems.push(`${r.key}: missing from the stored evidence`);
        else if (JSON.stringify(stored[r.key]) !== JSON.stringify(evidence[r.key]))
          problems.push(`${r.key}: real run differs from the stored evidence`);
      }
      const extra = Object.keys(stored).filter((k) => !evidence[k]);
      if (extra.length) problems.push(`stored evidence has runs no longer listed: ${extra.slice(0, 5).join(', ')}`);
    }
  }
  if (problems.length) failures++;
  summary.push({
    lab: spec.lab,
    scenarios: spec.scenarios.length,
    runs: runs.length,
    events,
    crossChecked,
    status: problems.length ? 'FAIL' : 'PASS',
    problems,
    capturedWith,
    perScenario: spec.scenarios.map((s) => ({
      slug: s.slug,
      runs: runs.filter((r) => r.s.slug === s.slug).length,
      inputs: s.inputs.map((i) => `${i.name} ${i.min} to ${i.max}`).join(', ') || 'none',
      verify: s.verify === 'all' ? 'every allowed input' : 'listed sample',
    })),
  });
}
if (!process.argv.includes('--keep')) rmSync(work, { recursive: true, force: true });
else console.log(`Work folder kept: ${work}`);

const reportName = COMPAT ? `lab-exec-${TFM.replace('.0', '')}.md` : 'lab-exec.md';
if (!ONLY.length) {
  const report = [
    `# Labs L02 to L07 – real execution evidence${COMPAT ? ` (${TFM} COMPATIBILITY run)` : ''}`,
    '',
    `Generated by \`node scripts/verify-lab-programs.mjs${COMPAT ? ` --tfm=${TFM}` : ''}${WRITE ? ' --write' : ''}\` on ${new Date().toISOString().slice(0, 10)}.`,
    '',
    `SDK used: **${sdk}**, target framework **${TFM}**, ${summary[0]?.capturedWith.os}.`,
    COMPAT
      ? `**This is a compatibility run, not verification against the .NET 10 reference baseline (P-20).** The reference programs use only language features available in C# 12 / .NET 8.`
      : 'Reference run against the .NET 10 baseline.',
    '',
    '| Lab | Scenarios | Runs (input combinations) | Recorded steps or events | Evidence | Result |',
    '|---|---|---|---|---|---|',
    ...summary.map(
      (s) =>
        `| ${s.lab} | ${s.scenarios} | ${s.runs} | ${s.events} | ${
          MIRRORED.has(s.lab.toLowerCase())
            ? `hand-written mirror; ${s.crossChecked} events confirmed by the mechanical recording`
            : 'mechanical recording of the reference program'
        } | ${s.status} |`,
    ),
    '',
    ...summary.flatMap((s) => [
      `## ${s.lab}`,
      '',
      '| Scenario | Allowed input | Runs | Inputs checked |',
      '|---|---|---|---|',
      ...s.perScenario.map((p) => `| ${p.slug} | ${p.inputs} | ${p.runs} | ${p.verify} |`),
      '',
      ...(s.problems.length ? ['Problems:', '', ...s.problems.map((p) => `- ${p.split('\n')[0]}`), ''] : []),
    ]),
    '"Listed sample" means that selected values, including the limits of the range, were run; it is not an exhaustive check.',
    '',
    'What each run checks: the reference program compiles without warnings and runs; the copy with mechanically inserted',
    'recording calls prints the same console output and ends the same way; the stored evidence matches. The unit tests',
    '`lab-exec-verification.test.ts` (L06, L07) and `lab-memory-verification.test.ts` (L02 to L05) compare every simulation',
    'trace with this evidence: each executed statement, its line, the variable values, the contents of objects and the output.',
    '',
  ].join('\n');
  mkdirSync(path.join(REPO_ROOT, 'docs', 'verification'), { recursive: true });
  writeFileSync(path.join(REPO_ROOT, 'docs', 'verification', reportName), report);
}

for (const s of summary) {
  console.log(
    `${s.lab}: ${s.status} – ${s.scenarios} scenarios, ${s.runs} runs, ${s.events} events${s.crossChecked ? ` (${s.crossChecked} cross-checked)` : ''} (SDK ${sdk}, ${TFM}${COMPAT ? ', compatibility run' : ''})`,
  );
  for (const p of s.problems.slice(0, 12)) console.log(`  - ${p}`);
  if (s.problems.length > 12) console.log(`  - … ${s.problems.length - 12} more`);
}
if (!ONLY.length) console.log(`Report: docs/verification/${reportName}`);
if (failures) process.exit(1);
console.log(
  COMPAT ? `Lab program verification (${TFM} compatibility): PASS. Not a .NET 10 verification.` : 'Lab program verification: PASS',
);
