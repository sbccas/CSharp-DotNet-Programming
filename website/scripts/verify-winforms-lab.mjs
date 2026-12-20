// Compares the browser model of the Windows Forms labs (L08, L09) with real Windows Forms. For every check
// sequence of every demonstration the generated C# is compiled unchanged, the same operations are performed on
// the real controls, and after each one the events raised (in order), the result text and the property values
// are compared with what the model predicts. The C# generated from the final state is compiled and compared too.
// Automated programmatic interaction on a real Windows desktop: not manual and not Visual Studio testing.
//
//   node scripts/verify-winforms-lab.mjs                 check (.NET 10 reference)
//   node scripts/verify-winforms-lab.mjs --tfm=net8.0    COMPATIBILITY run with an older SDK
//   node scripts/verify-winforms-lab.mjs --strict        fail instead of SKIPPED when the SDK or Windows is missing
//   node scripts/verify-winforms-lab.mjs --only=L08/textbox
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { applyOp, generateCode, initialState, literal, parseOp } from '../src/labs/winforms/model.ts';
import { REPO_ROOT } from './lib/content-sources.mjs';

const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const STRICT = process.argv.includes('--strict');
const ONLY = arg('only');
const TFM = arg('tfm') ?? 'net10.0';
const MAJOR = Number(/^net(\d+)\.0$/.exec(TFM)?.[1]);
const COMPAT = TFM !== 'net10.0';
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
    `Windows Forms lab verification: ${STRICT ? 'FAILED (strict mode)' : 'SKIPPED'} (${why}). Nothing was compiled or run. This is not a pass.`,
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

const labs = [];
for (const id of ['L08', 'L09']) {
  const file = new URL(`../src/labs/winforms/${id.toLowerCase()}.ts`, import.meta.url);
  if (existsSync(file)) labs.push({ id, scenarios: (await import(file.href))[id] });
}

/** Name of the private field a property is stored in, when it is not a control property. */
const fieldOf = (p) => /^(\w+) = .*\{v\};$/.exec(p.cs ?? '')?.[1];

/** C# expression that reads a property back from the real control, or null when it is not a control property. */
function readExpression(s, p) {
  if (p.read) return p.read;
  if (fieldOf(p)) return null; // a private field, for example an argument of MessageBox.Show
  if (p.name === 'ForeColor' || p.name === 'BackColor') return `{c}.${p.name}.Name`;
  if (p.name === 'FontSize') return '{c}.Font.Size';
  return `{c}.${p.name}`;
}
const text = (v) => (typeof v === 'boolean' ? (v ? 'True' : 'False') : String(v));

function valueChecks(s, values, variable, label) {
  const reads = [...s.props.map((p) => [p.name, readExpression(s, p)]).filter(([, e]) => e), ...Object.entries(s.reads ?? {})];
  return reads.map(
    ([name, e]) => `Check.Same(${literal(`${label} ${name}`)}, ${e.replaceAll('{c}', variable)}, ${literal(text(values[name]))});`,
  );
}

/** The generated program without its using directives, inside a namespace of its own. */
const wrap = (ns, code) => `namespace ${ns}\n{\n${code.replace(/^using [\w.]+;\n/gm, '')}\n}\n`;

function buildCase(lab, s, ops, key) {
  const self = s.control.name === 'this';
  const variable = self ? 'form' : s.control.name;
  const declare = (formVar, name, prefix = '') => {
    const type = s.control.type === 'MarkEntry' ? `${prefix}MarkEntry` : s.control.type;
    return self ? [] : [`${type} ${name} = Check.Field<${type}>(${formVar}, ${literal(s.control.name)});`];
  };
  let state = initialState(s);
  const body = [
    'var form = (LabForm)Kit.Form;',
    // Mouse messages raise Click only on a window that can be hit-tested: not fully transparent and on top.
    'form.Opacity = 0.02;',
    'form.TopMost = true;',
    'Application.DoEvents();',
    ...declare('form', variable),
    'Label lblResult = Check.Field<Label>(form, "lblResult");',
    'List<string> log = new List<string>();',
    ...Object.keys(s.events).map((e) => `${variable}.${e} += (sender, e) => log.Add(${literal(e)});`),
    `Check.Same("initial result", lblResult.Text, ${literal(state.result)});`,
    ...valueChecks(s, state.values, variable, 'initial'),
  ];
  ops.forEach((op, i) => {
    const before = state;
    state = applyOp(s, state, op);
    const o = parseOp(op);
    const label = `op ${i + 1} (${op}):`;
    let code;
    if (o.kind === 'set') {
      const p = s.props.find((x) => x.name === o.name);
      if (!p) throw new Error(`${lab} ${s.slug}: unknown property in ${op}`);
      const v = state.values[p.name];
      const template = p.cs ?? '{c}.' + p.name + ' = {v};';
      const value =
        p.kind === 'text'
          ? literal(String(v))
          : p.kind !== 'enum' || p.cs
            ? String(v)
            : p.name === 'ForeColor' || p.name === 'BackColor'
              ? `Color.${v}`
              : `${p.name === 'Dock' ? 'DockStyle' : p.name}.${v}`;
      code = template.replaceAll('{c}', variable).replaceAll('{v}', value);
      // Private fields of the generated form are reached through reflection.
      if (fieldOf(p)) code = `Check.Set(form, ${literal(fieldOf(p))}, ${code.split(' = ')[1].replace(/;$/, '')});`;
    } else {
      const a = s.actions.find((x) => x.id === o.name);
      if (!a || Boolean(a.inDialog) !== Boolean(before.dialog)) throw new Error(`${lab} ${s.slug}: ${op} is not possible here`);
      code = a.cs(before.values, o.arg).replaceAll('{c}', variable);
      // Titles of the font, colour and print dialogs belong to Windows and depend on its language.
      if (before.dialog && before.dialog.kind !== 'System' && code.startsWith('Kit.Dialog(')) {
        const title = `Check.Same(${literal(`${label} dialog title`)}, dialog${i}.Title, ${literal(before.dialog.title)});`;
        const message = `Check.Same(${literal(`${label} dialog message`)}, dialog${i}.Message, ${literal(before.dialog.message)});`;
        code = [`var dialog${i} = ${code}`, title, ...(before.dialog.kind === 'File' ? [] : [message])].join('\n');
      }
    }
    const added = state.log.slice(before.log.length).map((l) => l.event);
    body.push(
      'log.Clear();',
      code,
      'Application.DoEvents();',
      `Check.Same(${literal(`${label} events`)}, string.Join(",", log), ${literal(added.join(','))});`,
      `Check.Same(${literal(`${label} result`)}, lblResult.Text, ${literal(state.result)});`,
      ...valueChecks(s, state.values, variable, label),
    );
  });
  // The code generated from the final state must by itself reproduce that state.
  body.push(
    'using (Final.LabForm copy = new Final.LabForm())',
    '{',
    'copy.ShowInTaskbar = false;',
    'copy.Opacity = 0;',
    'copy.Show();',
    'Application.DoEvents();',
    ...declare('copy', 'finalControl', 'Final.'),
    ...valueChecks(s, state.values, self ? 'copy' : 'finalControl', 'generated from final state:'),
    '}',
    'Check.Done();',
  );
  return [
    'using System;',
    'using System.Collections.Generic;',
    'using System.Drawing;',
    'using System.Drawing.Printing;',
    'using System.IO;',
    'using System.Linq;',
    'using System.Windows.Forms;',
    'using static Check;',
    '',
    wrap(key, generateCode(s, initialState(s).values)),
    wrap(`${key}.Final`, generateCode(s, state.values)),
    `namespace ${key}`,
    '{',
    'internal static class Case',
    '{',
    'public static int Run() => Kit.Run(() => new LabForm(), Array.Empty<string>(), () =>',
    '{',
    ...body,
    '});',
    '}',
    '}',
    '',
  ].join('\n');
}

const CHECK_CS = `using System;
using System.Globalization;
using System.Reflection;
using System.Windows.Forms;

internal static class Check
{
    private static int _checks;
    private static int _failures;
    private const BindingFlags Private = BindingFlags.Instance | BindingFlags.NonPublic;

    public static void Same(string what, object? actual, string expected)
    {
        _checks++;
        string found = Convert.ToString(actual, CultureInfo.InvariantCulture) ?? "";
        if (found == expected) { return; }
        _failures++;
        Console.WriteLine("MISMATCH " + what + ": Windows Forms '" + found + "', model '" + expected + "'");
    }

    public static void Done()
    {
        Console.WriteLine("checks=" + _checks + " failures=" + _failures);
    }

    public static void Invoke(object owner, string name, params object[] args) => owner.GetType().GetMethod(name, Private)!.Invoke(owner, args);

    public static string Anchors(AnchorStyles anchor) => string.Join(" | ", System.Linq.Enumerable.Select(
        System.Linq.Enumerable.Where(new[] { AnchorStyles.Top, AnchorStyles.Bottom, AnchorStyles.Left, AnchorStyles.Right }, side => anchor.HasFlag(side)),
        side => "AnchorStyles." + side));

    /// <summary>A left click on a tab header.</summary>
    public static void ClickTab(TabControl tabs, int index)
    {
        System.Drawing.Rectangle area = tabs.GetTabRect(index);
        Kit.Mouse(tabs, area.Left + area.Width / 2, area.Top + area.Height / 2);
    }

    public static T Field<T>(object owner, string name) => (T)owner.GetType().GetField(name, Private)!.GetValue(owner)!;
    public static void Set(object owner, string name, object value) => owner.GetType().GetField(name, Private)!.SetValue(owner, value);

    /// <summary>Raises Tick without waiting for the interval.</summary>
    public static void RaiseTick(System.Windows.Forms.Timer timer) =>
        typeof(System.Windows.Forms.Timer).GetMethod("OnTick", Private)!.Invoke(timer, new object[] { EventArgs.Empty });
}
`;

const work = mkdtempSync(path.join(os.tmpdir(), 'winformslab-'));
writeFileSync(path.join(work, 'global.json'), JSON.stringify({ sdk: { version: sdk, rollForward: 'disable' } }));
copyFileSync(path.join(REPO_ROOT, '3_Projects_Presentations/Practical_Programs/_harness/HarnessKit.cs'), path.join(work, 'HarnessKit.cs'));
writeFileSync(path.join(work, 'Check.cs'), CHECK_CS);
const cases = [];
for (const lab of labs)
  for (const s of lab.scenarios) {
    if (ONLY && !`${lab.id}/${s.slug}`.startsWith(ONLY)) continue;
    s.checks.forEach((ops, i) => {
      const key = `${lab.id}_${s.slug.replaceAll('-', '_')}_${i}`;
      writeFileSync(path.join(work, `${key}.cs`), buildCase(lab.id, s, ops, key));
      cases.push({ lab: lab.id, slug: s.slug, i, key, ops });
    });
  }
if (!cases.length) skip('no matching demonstration');
writeFileSync(
  path.join(work, 'Program.cs'),
  `using System;\n\ninternal static class Program\n{\n    [STAThread]\n    private static int Main(string[] args)\n    {\n        switch (args[0])\n        {\n${cases.map((c) => `            case "${c.key}": return ${c.key}.Case.Run();`).join('\n')}\n            default: return 2;\n        }\n    }\n}\n`,
);
writeFileSync(
  path.join(work, 'LabCheck.csproj'),
  `<Project Sdk="Microsoft.NET.Sdk">\n  <PropertyGroup>\n    <OutputType>Exe</OutputType>\n    <TargetFramework>${TFM}-windows</TargetFramework>\n    <UseWindowsForms>true</UseWindowsForms>\n    <ImplicitUsings>enable</ImplicitUsings>\n    <Nullable>enable</Nullable>\n  </PropertyGroup>\n</Project>\n`,
);
const build = run('dotnet', ['build', 'LabCheck.csproj', '-c', 'Release', '-nologo', '-clp:NoSummary'], work);
const dll = path.join(work, 'bin', 'Release', `${TFM}-windows`, 'LabCheck.dll');
const diagnostics = [...new Set(build.out.split('\n').filter((l) => /\b(warning|error) [A-Z]+\d+/.test(l)))];
if (!existsSync(dll) || diagnostics.length) {
  console.log(
    `Generated code did not compile cleanly (sources kept in ${work}):\n${diagnostics.slice(0, 20).join('\n') || build.out.slice(0, 1500)}`,
  );
  process.exit(1);
}
let checks = 0;
for (const c of cases) {
  const r = run('dotnet', [dll, c.key], work, 90000);
  const summary = /checks=(\d+) failures=(\d+)/.exec(r.stdout);
  c.checks = Number(summary?.[1] ?? 0);
  c.ok = r.code === 0 && summary?.[2] === '0';
  checks += c.checks;
  if (!c.ok) console.log(`FAIL  ${c.lab} ${c.slug} sequence ${c.i + 1}\n${r.out.trim().split('\n').slice(0, 12).join('\n')}`);
}
try {
  run('dotnet', ['build-server', 'shutdown'], work);
  rmSync(work, { recursive: true, force: true, maxRetries: 3 });
} catch {
  // A locked temporary file is not a verification failure.
}
const failed = cases.filter((c) => !c.ok).length;
const summary = `${new Set(cases.map((c) => `${c.lab}/${c.slug}`)).size} demonstrations, ${cases.length} operation sequences, ${checks} comparisons; ${cases.length - failed} sequences passed, ${failed} failed; generated code compiled without warnings`;
if (!ONLY)
  writeFileSync(
    path.join(REPO_ROOT, 'docs', 'verification', `winforms-lab${COMPAT ? `-net${MAJOR}` : ''}.md`),
    [
      `# Windows Forms labs: generated C# compared with the browser model (${TFM}${COMPAT ? ' COMPATIBILITY run' : ''})`,
      '',
      `Generated by \`node scripts/verify-winforms-lab.mjs${COMPAT ? ` --tfm=${TFM}` : ''}\` on ${new Date().toISOString().slice(0, 10)}. Do not edit by hand.`,
      '',
      `SDK **${sdk}**, target framework **${TFM}-windows**, Windows ${os.release()} (${os.arch()}).`,
      ...(COMPAT ? ['**This is a compatibility run, not verification against the .NET 10 reference baseline (P-20).**'] : []),
      '',
      `Result: ${summary}.`,
      '',
      'Method: the C# that a lab page shows is compiled unchanged; a driver performs each operation on the real control and compares the events raised (in order), the result text, property values and, for message boxes, the title and message of the real dialog. The code generated from the final state of each sequence is compiled and compared as well. This is automated programmatic interaction, not manual testing.',
      '',
      'Not covered: appearance and layout, mouse position, focus, real timer intervals (Tick is raised directly), and operations outside these sequences.',
      '',
      '| Lab | Demonstration | Operations | Comparisons | Result |',
      '|---|---|---|---|---|',
      ...cases.map((c) => `| ${c.lab} | ${c.slug} | ${c.ops.join('; ').replaceAll('|', '/')} | ${c.checks} | ${c.ok ? 'PASS' : 'FAIL'} |`),
      '',
    ].join('\n'),
  );
console.log(`Windows Forms lab verification (.NET SDK ${sdk}, ${TFM}-windows): ${summary}`);
process.exit(failed ? 1 : 0);
