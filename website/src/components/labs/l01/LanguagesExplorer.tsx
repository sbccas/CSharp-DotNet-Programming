/** Module D: multi-language interoperability. */
import { useMemo, useState } from 'react';
import { useL01Criterion } from './progress';
import { differences, LANGUAGES, summarize, type LanguageId } from '../../../labs/l01/languages';
import { CodeView, DetailToggle, EvidenceBadge, IlView, OutputConsole, Panel, Tabs } from './shared';
import { gated } from '../../../lib/hydration';

function LanguagesExplorer() {
  const [lang, setLang] = useState<LanguageId>('csharp');
  const [advanced, setAdvanced] = useState(false);
  const s = useMemo(() => summarize(lang), [lang]);
  const [chosen, setChosen] = useState(false);
  // Completion criterion: each language's program counts once the student has chosen to view it.
  useL01Criterion(`languages:language-${lang}`, chosen);
  const all = useMemo(() => LANGUAGES.map((l) => summarize(l.id)), []);
  const diffs = useMemo(() => differences(), []);

  return (
    <div className="space-y-6" data-lab-module="languages">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-prose text-sm text-muted">
          Each program below was really compiled with the .NET 10 SDK. Different compilers produce CIL for the same runtime, which is why
          .NET languages can work together.
        </p>
        <DetailToggle advanced={advanced} onChange={setAdvanced} />
      </div>

      <Tabs
        label="Language"
        tabs={LANGUAGES.map((l) => ({ id: l.id, label: l.label }))}
        value={lang}
        onChange={(id) => {
          setChosen(true);
          setLang(id);
        }}
      >
        <div className="space-y-4" data-language={lang}>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <EvidenceBadge kind="captured" />
            <span className="text-muted">
              Compiler: {s.compiler}. Built {s.example.build.configuration}, {s.example.build.targetFramework}, {s.example.capturedWith.os}.
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Panel title={`Source: ${s.example.files[0].file}`}>
              <CodeView label={`${s.label} source`} text={s.example.files[0].text} maxHeight="20rem" />
            </Panel>
            <div className="space-y-4">
              <Panel title={`CIL of ${s.add.method.name} (captured)`}>
                <IlView label={`CIL of ${s.add.method.name}`} il={s.add.method.il ?? []} explain maxHeight="12rem" />
              </Panel>
              <Panel title={`CIL of ${s.entry.method.name} (captured)`}>
                <IlView label={`CIL of ${s.entry.method.name}`} il={s.entry.method.il ?? []} explain={advanced} maxHeight="14rem" />
              </Panel>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Panel title="Captured output">
              <OutputConsole lines={s.output.replace(/\n$/, '').split('\n')} />
            </Panel>
            <Panel title="Your methods compiled by the JIT (captured)">
              <ol className="space-y-1 font-mono text-sm">
                {s.jitted.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ol>
            </Panel>
          </div>
        </div>
      </Tabs>

      <section aria-labelledby="lang-compare-title" className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="lang-compare-title" className="text-xl font-semibold text-ink">
            Side by side
          </h2>
          <EvidenceBadge kind="captured" />
        </div>
        <div className="overflow-x-auto rounded-card border border-line" tabIndex={0} role="region" aria-label="Language comparison table">
          <table className="w-full min-w-[40rem] text-sm" data-language-table>
            <thead className="bg-surface-2 text-left">
              <tr>
                <th scope="col" className="px-3 py-2">
                  Language
                </th>
                <th scope="col" className="px-3 py-2">
                  CIL of add
                </th>
                <th scope="col" className="px-3 py-2">
                  Entry point calls add?
                </th>
                <th scope="col" className="px-3 py-2">
                  Referenced assemblies
                </th>
                <th scope="col" className="px-3 py-2">
                  Output
                </th>
              </tr>
            </thead>
            <tbody>
              {all.map((x) => (
                <tr key={x.id} className="border-t border-line">
                  <th scope="row" className="px-3 py-1.5 text-left">
                    {x.label}
                  </th>
                  <td className="px-3 py-1.5 font-mono">{x.addOpcodes.join(' ')}</td>
                  <td className="px-3 py-1.5">{x.entryCallsAdd ? 'Yes' : 'No (inlined by the compiler)'}</td>
                  <td className="px-3 py-1.5 font-mono text-xs">{x.references.join(', ')}</td>
                  <td className="px-3 py-1.5 font-mono">{x.output.trim()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="list-disc space-y-1 pl-5 text-sm text-ink" data-language-differences>
          {diffs.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="lang-interop-title" className="space-y-2 rounded-card border border-warning/40 bg-surface p-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="lang-interop-title" className="text-xl font-semibold text-ink">
            Using one language's library from another
          </h2>
          <EvidenceBadge kind="conceptual" />
        </div>
        <p className="text-sm text-ink">
          Because every compiler writes CIL and standard metadata into an assembly, a C# program can reference a class library written in
          Visual Basic or F# and call its public methods as if they were written in C#. The CLS rules (see the CTS and CLS module) make sure
          the library's public API can be used from every language.
        </p>
        <p className="text-sm text-muted">
          This lab did not build a mixed-language solution; this part is a conceptual explanation. The three programs above were each built
          and run separately.
        </p>
      </section>
    </div>
  );
}

export default gated(LanguagesExplorer);
