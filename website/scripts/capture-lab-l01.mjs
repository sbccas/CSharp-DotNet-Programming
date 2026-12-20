// Lab L01 evidence capture and verification.
//
//   node scripts/capture-lab-l01.mjs            verify: rebuild every example and compare with the
//                                               committed capture (exit 1 on any difference)
//   node scripts/capture-lab-l01.mjs --write    rebuild and (re)write src/labs/l01/captured/*.json
//   node scripts/capture-lab-l01.mjs --strict   fail instead of SKIPPED when the pinned SDK is missing
//
// Everything the lab labels "captured" comes from here: compiler warnings, program output, the IL,
// metadata and manifest decoded from the compiled assemblies (lab-sources/l01/tools/MetadataDump),
// the compiler's sequence points (IL offset -> source line, from the portable PDB), the order in
// which the JIT compiled the example's own methods (DOTNET_JitStdOutFile + DOTNET_JitDisasmSummary)
// and one JIT disassembly listing (DOTNET_JitDisasm). Builds run in a temporary folder with the exact
// SDK pinned by lab-sources/l01/global.json (rollForward "disable": no other SDK is ever used),
// Release, net10.0, deterministic, invariant globalization. Nothing is installed. Example sources
// are reused from the lecture notes and Unit 1 demos where they exist.
//
// Evidence classes (docs/ARCHITECTURE.md section 16):
//   platform-independent  IL, metadata, manifest, sequence points, compiler warnings, program output,
//                         order of the example's own JIT-compiled methods: compared in verify mode.
//   platform-dependent    native listing text, JIT tier, total number of methods JIT-compiled and the
//                         capture environment record: shown as captured, never compared.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { REPO_ROOT, WEBSITE_DIR } from './lib/content-sources.mjs';

const WRITE = process.argv.includes('--write');
const STRICT = process.argv.includes('--strict') || process.env.VERIFY_LAB_STRICT === '1';
const LAB = path.join(WEBSITE_DIR, 'lab-sources', 'l01');
const OUT = path.join(WEBSITE_DIR, 'src', 'labs', 'l01', 'captured');
const rel = (p) => path.relative(REPO_ROOT, p).split(path.sep).join('/');

const ENV = { ...process.env, DOTNET_CLI_TELEMETRY_OPTOUT: '1', DOTNET_NOLOGO: '1', DOTNET_CLI_UI_LANGUAGE: 'en' };
function run(cmd, args, cwd, extraEnv = {}) {
  const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', env: { ...ENV, ...extraEnv } });
  return { code: r.status ?? 1, stdout: r.stdout ?? '', stderr: r.stderr ?? '' };
}

/** The examples. `from` says where the source comes from; no source is written twice. */
const EXAMPLES = [
  { id: 'hello', title: 'Hello World', from: { lab: 'examples/hello' }, project: 'Hello.csproj', exe: 'Hello', native: 'Main' },
  {
    id: 'arithmetic',
    title: 'Arithmetic calculation',
    from: { lab: 'examples/arithmetic' },
    project: 'Arithmetic.csproj',
    exe: 'Arithmetic',
    native: 'Main',
  },
  {
    id: 'method',
    title: 'Method invocation',
    from: { note: '2_Lecture_Notes/Unit-1/1.06_Microsoft_Intermediate_Language.md' },
    project: 'MethodDemo.csproj',
    exe: 'MethodDemo',
    native: 'Add',
  },
  {
    id: 'classlib',
    title: 'Class library invocation',
    from: { demo: '3_Projects_Presentations/Practical_Programs/Unit-1/Demos/1.09_Class_Library' },
    project: 'CollegeApp.Console/CollegeApp.Console.csproj',
    exe: 'CollegeApp.Console',
    libraries: ['College.Library'],
    native: 'Grade',
  },
  {
    id: 'cls',
    title: 'CLS compliance check',
    from: { note: '2_Lecture_Notes/Unit-1/1.05_Common_Language_Specification.md' },
    project: 'ClsDemo.csproj',
    exe: 'ClsDemo',
  },
  {
    id: 'lang-vb',
    title: 'Visual Basic .NET',
    from: { lab: 'languages/vb' },
    project: 'AddDemo.vbproj',
    exe: 'AddDemo',
    language: 'Visual Basic',
  },
  { id: 'lang-fsharp', title: 'F#', from: { lab: 'languages/fsharp' }, project: 'AddDemo.fsproj', exe: 'AddDemo', language: 'F#' },
];

const CSPROJ = `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>disable</ImplicitUsings>
    <Nullable>disable</Nullable>
  </PropertyGroup>
</Project>
`;

/** First ```csharp ... verify block of a lecture note. */
function noteProgram(noteRel) {
  const text = readFileSync(path.join(REPO_ROOT, noteRel), 'utf8').replace(/\r\n/g, '\n');
  const m = /^```csharp[^\n]*\bverify\b[^\n]*\n([\s\S]*?)^```/m.exec(text);
  if (!m) throw new Error(`No verified C# block in ${noteRel}`);
  return m[1];
}

function listFiles(dir, base = dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) return ['bin', 'obj', 'out'].includes(d.name) ? [] : listFiles(p, base);
    return [path.relative(base, p).split(path.sep).join('/')];
  });
}

const PINNED_SDK = JSON.parse(readFileSync(path.join(LAB, 'global.json'), 'utf8')).sdk.version;
const sdkList = run('dotnet', ['--list-sdks'], LAB);
const installedSdks = sdkList.code === 0 ? [...sdkList.stdout.matchAll(/^(\S+) \[/gm)].map((m) => m[1]) : [];
if (!installedSdks.includes(PINNED_SDK)) {
  const found = installedSdks.length ? installedSdks.join(', ') : 'none';
  if (STRICT) {
    console.error(
      `Lab L01 capture verification: FAILED (strict mode): the pinned .NET SDK ${PINNED_SDK} is required (installed: ${found}).`,
    );
    process.exit(1);
  }
  console.log(
    `Lab L01 capture verification: SKIPPED (pinned .NET SDK ${PINNED_SDK} not installed; installed: ${found}). Nothing was compiled; this is not a pass.`,
  );
  process.exit(0);
}

const work = mkdtempSync(path.join(os.tmpdir(), 'lab-l01-'));
cpSync(path.join(LAB, 'global.json'), path.join(work, 'global.json'));
cpSync(path.join(LAB, 'Directory.Build.props'), path.join(work, 'Directory.Build.props'));
const sdkVersion = run('dotnet', ['--version'], work).stdout.trim();
const runtimeVersion = (run('dotnet', ['--list-runtimes'], work).stdout.match(/Microsoft\.NETCore\.App (10\.\d+\.\d+)/g) ?? [])
  .pop()
  ?.split(' ')[1];

const dumpOut = path.join(work, '_tools', 'MetadataDump');
const tb = run(
  'dotnet',
  ['build', path.join(LAB, 'tools', 'MetadataDump', 'MetadataDump.csproj'), '-c', 'Release', '-o', dumpOut, '-v', 'q', '-nologo'],
  work,
);
if (tb.code !== 0) {
  console.error(tb.stdout + tb.stderr);
  process.exit(1);
}
const dump = (dll) => {
  const r = run('dotnet', [path.join(dumpOut, 'MetadataDump.dll'), dll], work);
  if (r.code !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout);
};

const captured = {};
let problems = 0;
for (const ex of EXAMPLES) {
  const dir = path.join(work, ex.id);
  mkdirSync(dir, { recursive: true });
  let sources;
  if (ex.from.lab) {
    cpSync(path.join(LAB, ex.from.lab), dir, { recursive: true });
    sources = { kind: 'lab-source', path: rel(path.join(LAB, ex.from.lab)) };
  } else if (ex.from.demo) {
    cpSync(path.join(REPO_ROOT, ex.from.demo), dir, { recursive: true });
    sources = { kind: 'unit-1-demo', path: ex.from.demo };
  } else {
    writeFileSync(path.join(dir, 'Program.cs'), noteProgram(ex.from.note));
    writeFileSync(path.join(dir, ex.project), CSPROJ);
    sources = { kind: 'lecture-note', path: ex.from.note };
  }
  const files = listFiles(dir)
    .filter((f) => /\.(cs|vb|fs)$/.test(f))
    .map((f) => ({ file: f, text: readFileSync(path.join(dir, f), 'utf8').replace(/\r\n/g, '\n') }));

  const out = path.join(dir, 'out');
  const b = run('dotnet', ['build', ex.project, '-c', 'Release', '-o', out, '-nologo', '-clp:NoSummary'], dir);
  if (b.code !== 0) {
    console.error(`FAIL  ${ex.id}: build failed\n${b.stdout}${b.stderr}`);
    problems++;
    continue;
  }
  const warnings = [
    ...new Set(
      b.stdout
        .split('\n')
        .map((l) => l.match(/([^\\/\s]+\.(?:cs|vb|fs))\((\d+),(\d+)\): warning (\w+): (.*?) \[/))
        .filter(Boolean)
        .map((m) => `${m[1]}(${m[2]},${m[3]}): warning ${m[4]}: ${m[5]}`),
    ),
  ];

  const jitFile = path.join(work, `${ex.id}-jit.txt`);
  const r = run('dotnet', [path.join(out, `${ex.exe}.dll`)], dir, { DOTNET_JitStdOutFile: jitFile, DOTNET_JitDisasmSummary: '1' });
  if (r.code !== 0) {
    console.error(`FAIL  ${ex.id}: program exited with ${r.code}\n${r.stderr}`);
    problems++;
    continue;
  }
  const jitLines = existsSync(jitFile)
    ? readFileSync(jitFile, 'utf8')
        .split('\n')
        .filter((l) => /JIT compiled/.test(l))
    : [];
  const ownTypes = new Set();
  const assemblies = [ex.exe, ...(ex.libraries ?? [])].map((name) => {
    const d = dump(path.join(out, `${name}.dll`));
    for (const t of d.types) ownTypes.add(`${t.namespace ? `${t.namespace}.` : ''}${t.name}`);
    return d;
  });
  const userMethods = jitLines
    .map((l) => l.match(/JIT compiled ([^:]+):(\S+?)\((.*?)\)(?::\S+)? \[([^,\]]+)/))
    .filter((m) => m && ownTypes.has(m[1]))
    .map((m, i) => ({ order: i + 1, method: `${m[1]}:${m[2]}(${m[3]})`, tier: m[4] }));

  let native = null;
  if (ex.native) {
    const nf = path.join(work, `${ex.id}-native.txt`);
    run('dotnet', [path.join(out, `${ex.exe}.dll`)], dir, { DOTNET_JitStdOutFile: nf, DOTNET_JitDisasm: ex.native });
    const listing = existsSync(nf) ? readFileSync(nf, 'utf8').trim() : '';
    const first = listing.split(/\n(?=; Assembly listing for method )/)[0];
    native = { method: ex.native, listing: first.replace(/0x[0-9A-F]{9,16}/g, '0x<address>') };
  }

  captured[ex.id] = {
    id: ex.id,
    title: ex.title,
    language: ex.language ?? 'C#',
    source: sources,
    files,
    build: { configuration: 'Release', targetFramework: 'net10.0', warnings },
    output: r.stdout.replace(/\r\n/g, '\n'),
    assemblies,
    jit: { ownMethods: userMethods, totalMethodsJitted: jitLines.length },
    native,
  };
  console.log(`built ${ex.id}: ${warnings.length} warning(s), ${userMethods.length} own method(s) JIT-compiled`);
}

// The C# keyword -> CTS type table, read by reflection from the running runtime.
const cts = run('dotnet', [path.join(dumpOut, 'MetadataDump.dll'), '--cts'], work);
captured.cts = JSON.parse(cts.stdout);

const capturedWith = {
  sdk: sdkVersion,
  runtime: runtimeVersion ?? 'unknown',
  os: `${os.type()} ${os.arch()}`,
  configuration: 'Release',
  targetFramework: 'net10.0',
  deterministic: true,
  invariantGlobalization: true,
  date: new Date().toISOString().slice(0, 10),
};
const PLATFORM = `${os.type()} ${os.arch()}`;

/** Fields that legitimately differ between machines or runs are left out of the comparison. */
function comparable(c) {
  // The type table has no id. Its runtime label carries the patch release of whichever machine captured it.
  if (!c || !c.id) return c?.runtime ? { ...c, runtime: c.runtime.replace(/(\d+\.\d+)\.\d+/, '$1') } : c;
  return { ...c, native: c.native ? { method: c.native.method } : null, jit: { ownMethods: c.jit.ownMethods.map((m) => m.method) } };
}

mkdirSync(OUT, { recursive: true });
for (const [id, data] of Object.entries(captured)) {
  const file = path.join(OUT, `${id}.json`);
  const doc = { $comment: 'Generated by website/scripts/capture-lab-l01.mjs. Do not edit by hand.', capturedWith, ...data };
  if (WRITE) {
    writeFileSync(file, `${JSON.stringify(doc, null, 2)}\n`);
    continue;
  }
  if (!existsSync(file)) {
    console.error(`FAIL  ${id}: no committed capture (run with --write)`);
    problems++;
    continue;
  }
  const committed = JSON.parse(readFileSync(file, 'utf8'));
  if (committed.capturedWith?.os && committed.capturedWith.os !== PLATFORM) {
    console.log(
      `NOTE  ${id}: captured on ${committed.capturedWith.os}, verifying on ${PLATFORM}; platform-dependent evidence (native listing, JIT tier, total methods JIT-compiled) is not compared`,
    );
  }
  const a = JSON.stringify(comparable({ ...committed, capturedWith: undefined, $comment: undefined }));
  const b = JSON.stringify(comparable({ ...doc, capturedWith: undefined, $comment: undefined }));
  if (a !== b) {
    console.error(
      `FAIL  ${id}: rebuilt evidence differs from src/labs/l01/captured/${id}.json (committed SDK ${committed.capturedWith?.sdk}, this SDK ${sdkVersion})`,
    );
    problems++;
  } else console.log(`PASS  ${id}: platform-independent evidence (IL, metadata, warnings, output, JIT order) matches`);
}
rmSync(work, { recursive: true, force: true });
console.log(
  `\nLab L01 capture ${WRITE ? 'written' : 'verification'} (.NET SDK ${sdkVersion}, runtime ${runtimeVersion}): ${problems ? `${problems} problem(s)` : 'OK'}`,
);
process.exit(problems ? 1 : 0);
