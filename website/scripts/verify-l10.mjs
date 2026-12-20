// Compares Lab L10's browser model with real ADO.NET on SQL Server.
//
// For every scenario and choice, the C# the lab shows is compiled unchanged and run against a new database
// created from Unit-5/_database/school-setup.sql. The printed lines and the final table rows must equal what the
// model says. The claims about string concatenation are checked too.
//
//   C403_TEST_SERVER=(localdb)\MSSQLLocalDB node scripts/verify-l10.mjs --tfm=net8.0
//
// The database is named CS403_Test_<random> and dropped afterwards. No other database is touched.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { REPO_ROOT } from './lib/content-sources.mjs';
import { SCENARIOS, TYPED, unsafeSql } from '../src/labs/l10/model.ts';

const STRICT = process.argv.includes('--strict');
const TFM = process.argv.find((a) => a.startsWith('--tfm='))?.slice(6) ?? 'net10.0';
const MAJOR = Number(/^net(\d+)\.0$/.exec(TFM)?.[1]);
const SERVER = process.env.C403_TEST_SERVER ?? '';
const skip = (why) => {
  console.log(`Lab L10 verification: ${STRICT ? 'FAILED (strict mode)' : 'SKIPPED'} (${why}). This is not a pass.`);
  process.exit(STRICT ? 1 : 0);
};
if (process.platform !== 'win32') skip('Windows is required');
if (!SERVER) skip('no SQL Server given in C403_TEST_SERVER; real database comparison is pending');
const run = (cmd, args, cwd, env = {}) => {
  const r = spawnSync(cmd, args, {
    cwd,
    encoding: 'utf8',
    timeout: 600000,
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, DOTNET_CLI_TELEMETRY_OPTOUT: '1', DOTNET_NOLOGO: '1', DOTNET_CLI_UI_LANGUAGE: 'en', ...env },
  });
  return { code: r.status ?? 1, stdout: r.stdout ?? '', out: (r.stdout ?? '') + (r.stderr ?? '') };
};
const sdk = [...run('dotnet', ['--list-sdks']).stdout.matchAll(/^(\d+)\.\d+\.\d+/gm)]
  .filter((m) => Number(m[1]) === MAJOR)
  .map((m) => m[0])
  .sort()
  .pop();
if (!sdk) skip(`no .NET ${MAJOR} SDK found on PATH`);

// Every choice, with the default number and with the limits that change the behaviour.
const NUMBERS = { insert: [201, 101], update: [72, 120, 0], transaction: [100, 500, 600] };
const cases = SCENARIOS.flatMap((s) =>
  s.choices.flatMap((c) =>
    (s.number ? NUMBERS[s.slug] : [0]).map((value) => {
      const input = { choice: c.id, value };
      const last = s.trace(input).at(-1).state;
      return { slug: s.slug, input, code: s.code(input), output: last.result, table: last.database };
    }),
  ),
);
const claims = Object.values(TYPED).map((t) => ({ text: t.text, sql: unsafeSql(t.text), rows: t.unsafeRows }));

const work = mkdtempSync(path.join(os.tmpdir(), 'l10-'));
const results = [];
try {
  const setup = path.join(REPO_ROOT, '3_Projects_Presentations', 'Practical_Programs', 'Unit-5', '_database', 'school-setup.sql');
  writeFileSync(path.join(work, 'global.json'), JSON.stringify({ sdk: { version: sdk, rollForward: 'disable' } }));
  writeFileSync(
    path.join(work, 'L10.csproj'),
    `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>${TFM}-windows</TargetFramework>
    <UseWindowsForms>true</UseWindowsForms>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>disable</Nullable>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Microsoft.Data.SqlClient" Version="6.1.8" />
  </ItemGroup>
</Project>
`,
  );
  const methods = cases
    .map(
      (c, i) => `    private static void Case${i}(string connectionString)
    {
${c.code.map((l) => `        ${l}`).join('\n')}
    }
`,
    )
    .join('\n');
  writeFileSync(
    path.join(work, 'Program.cs'),
    `using System;
using System.Data;
using System.IO;
using System.Text.RegularExpressions;
using System.Windows.Forms;
using Microsoft.Data.SqlClient;

internal static class Program
{
    private static void Run(string connectionString, string sql)
    {
        using SqlConnection connection = new SqlConnection(connectionString);
        connection.Open();
        using SqlCommand command = new SqlCommand(sql, connection);
        command.ExecuteNonQuery();
    }

    private static void Rows(string connectionString, string sql)
    {
        using SqlConnection connection = new SqlConnection(connectionString);
        connection.Open();
        using SqlCommand command = new SqlCommand(sql, connection);
        using SqlDataReader reader = command.ExecuteReader();
        while (reader.Read())
        {
            string[] cells = new string[reader.FieldCount];
            for (int i = 0; i < cells.Length; i++)
            {
                cells[i] = reader.IsDBNull(i) ? "NULL" : Convert.ToString(reader.GetValue(i), System.Globalization.CultureInfo.InvariantCulture);
            }
            Console.WriteLine("ROW " + string.Join("|", cells));
        }
    }

    private static void Main()
    {
        string server = Environment.GetEnvironmentVariable("C403_TEST_SERVER");
        string master = $"Server={server};Database=master;Integrated Security=True;Connect Timeout=60";
        string name = "CS403_Test_" + Guid.NewGuid().ToString("N");
        string connectionString = $"Server={server};Database={name};Integrated Security=True;Connect Timeout=30";
        Run(master, "CREATE DATABASE [" + name + "]");
        try
        {
            string[] batches = Regex.Split(File.ReadAllText(Environment.GetEnvironmentVariable("L10_SETUP")), @"^\\s*GO\\s*$", RegexOptions.Multiline);
            Action<string>[] cases = { ${cases.map((_, i) => `Case${i}`).join(', ')} };
            string[] tables = { ${cases
              .map((c) =>
                c.table.name === 'Account'
                  ? '"SELECT AccountId, Balance FROM dbo.Account ORDER BY AccountId"'
                  : '"SELECT RollNo, FullName, Semester, Marks FROM dbo.Student ORDER BY RollNo"',
              )
              .join(', ')} };
            for (int i = 0; i < cases.Length; i++)
            {
                SqlConnection.ClearAllPools();
                foreach (string batch in batches)
                {
                    if (batch.Trim().Length > 0) { Run(connectionString, batch); }
                }
                Console.WriteLine("CASE " + i);
                try { cases[i](connectionString); }
                catch (Exception ex) { Console.WriteLine("UNHANDLED " + ex.GetType().Name + " " + ex.Message); }
                Rows(connectionString, tables[i]);
            }
            foreach (string batch in batches)
            {
                if (batch.Trim().Length > 0) { Run(connectionString, batch); }
            }
            foreach (string sql in new[] { ${claims.map((c) => JSON.stringify(c.sql)).join(', ')} })
            {
                int rows = 0;
                try
                {
                    using SqlConnection connection = new SqlConnection(connectionString);
                    connection.Open();
                    using SqlCommand command = new SqlCommand(sql, connection);
                    using SqlDataReader reader = command.ExecuteReader();
                    while (reader.Read()) { rows++; }
                    Console.WriteLine("CLAIM " + rows);
                }
                catch (SqlException) { Console.WriteLine("CLAIM error"); }
            }
        }
        finally
        {
            SqlConnection.ClearAllPools();
            Run(master, $"ALTER DATABASE [{name}] SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE [{name}]");
        }
    }

${methods}}
`,
  );
  const build = run('dotnet', ['build', '-c', 'Release', '-nologo', '-v:q', '-o', 'out'], work);
  if (build.code !== 0) {
    console.error(build.out.slice(0, 4000));
    process.exit(1);
  }
  const r = run('dotnet', [path.join('out', 'L10.dll')], work, { L10_SETUP: setup, C403_TEST_SERVER: SERVER });
  if (r.code !== 0) {
    console.error(r.out.slice(0, 4000));
    process.exit(1);
  }
  const lines = r.stdout.replace(/\r\n/g, '\n').split('\n').filter(Boolean);
  const actual = [];
  const claimed = [];
  for (const line of lines) {
    if (line.startsWith('CASE ')) actual.push({ output: [], rows: [] });
    else if (line.startsWith('CLAIM ')) claimed.push(line.slice(6));
    else if (line.startsWith('ROW ')) actual.at(-1).rows.push(line.slice(4));
    else actual.at(-1).output.push(line);
  }
  cases.forEach((c, i) => {
    const got = actual[i] ?? { output: [], rows: [] };
    const want = { output: c.output, rows: c.table.rows.map((x) => x.join('|')) };
    const ok = JSON.stringify(got) === JSON.stringify(want);
    const label = `${c.slug} (${c.input.choice}${c.input.value ? `, ${c.input.value}` : ''})`;
    results.push({ label, ok, detail: ok ? got.output.join(' / ') : `model ${JSON.stringify(want)} database ${JSON.stringify(got)}` });
  });
  claims.forEach((c, i) => {
    const want = c.rows === null ? 'error' : String(c.rows);
    results.push({
      label: `concatenation claim for ${c.text}`,
      ok: claimed[i] === want,
      detail: `model ${want}, database ${claimed[i]}`,
    });
  });
} finally {
  run('dotnet', ['build-server', 'shutdown'], work);
  try {
    rmSync(work, { recursive: true, force: true, maxRetries: 3 });
  } catch {
    // A locked temporary file is not a verification failure.
  }
}

const passed = results.filter((x) => x.ok).length;
const summary = `${results.length} comparisons: ${passed} passed, ${results.length - passed} failed`;
const cell = (s) => String(s).replaceAll('|', '\\|');
if (TFM === 'net8.0') {
  writeFileSync(
    path.join(REPO_ROOT, 'docs', 'verification', 'lab-l10-net8.md'),
    [
      '# Lab L10: model compared with real ADO.NET (net8.0 COMPATIBILITY run)',
      '',
      `Generated by \`node scripts/verify-l10.mjs --tfm=net8.0\` on ${new Date().toISOString().slice(0, 10)}. Do not edit by hand.`,
      '',
      `SDK **${sdk}**, Microsoft.Data.SqlClient 6.1.8, SQL Server LocalDB. **Not verified against .NET 10.**`,
      '',
      `Result: ${summary}.`,
      '',
      'The C# shown by each scenario is compiled unchanged and run on a new database. Printed lines and final table rows are compared with the browser model. These are representative choices, not every possible number.',
      '',
      '| Case | Result | Detail |',
      '|---|---|---|',
      ...results.map((x) => `| ${cell(x.label)} | ${x.ok ? 'PASS' : 'FAIL'} | ${cell(x.detail)} |`),
      '',
    ].join('\n'),
  );
}
for (const x of results.filter((y) => !y.ok)) console.log(`FAIL ${x.label}: ${x.detail}`);
console.log(`Lab L10 verification (${TFM}): ${summary}`);
process.exit(passed === results.length ? 0 : 1);
