/** Module C: CTS and CLS explorer. */
import { useMemo, useState } from 'react';
import { clsCriterion } from '../../../labs/l01/completion';
import { recordL01 } from './progress';
import { ctsReport, examples } from '../../../labs/l01/data';
import { clsAlternative, CTS_FILTERS, filterCts, parseWarnings, sizeText, type CtsFilter } from '../../../labs/l01/cts';
import { CodeView, DetailToggle, EvidenceBadge, OutputConsole, Panel } from './shared';
import { gated } from '../../../lib/hydration';

function CtsClsExplorer() {
  const [filter, setFilter] = useState<CtsFilter>('all');
  const [selected, setSelected] = useState('int');
  const [advanced, setAdvanced] = useState(false);
  const rows = filterCts(ctsReport.types, filter);
  const row = ctsReport.types.find((r) => r.keyword === selected) ?? ctsReport.types[0];
  const cls = examples.cls;
  const warnings = useMemo(() => parseWarnings(cls.build.warnings), [cls]);
  const [warn, setWarn] = useState(0);
  const marks = useMemo(() => new Map(warnings.map((w) => [w.line, w.code])), [warnings]);

  return (
    <div className="space-y-6" data-lab-module="cts-cls">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-prose text-sm text-muted">
          The <strong className="text-ink">CTS</strong> (Common Type System) defines every type the runtime supports. The{' '}
          <strong className="text-ink">CLS</strong> (Common Language Specification) is a smaller set of rules a public API should follow so
          that every .NET language can use it.
        </p>
        <DetailToggle advanced={advanced} onChange={setAdvanced} />
      </div>

      <section aria-labelledby="cts-table-title" className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="cts-table-title" className="text-xl font-semibold text-ink">
            C# keyword and .NET type
          </h2>
          <EvidenceBadge kind="captured" />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter the types" data-cts-filters>
          {CTS_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-chip border px-3 py-1.5 text-sm font-medium ${filter === f.id ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface text-ink hover:bg-surface-2'}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className="overflow-x-auto rounded-card border border-line" tabIndex={0} role="region" aria-label="Built-in types table">
            <table className="w-full min-w-[34rem] text-sm" data-cts-table>
              <caption className="sr-only">C# keywords, their .NET types, category and CLS compliance ({rows.length} shown)</caption>
              <thead className="bg-surface-2 text-left">
                <tr>
                  <th scope="col" className="px-3 py-2">
                    C# keyword
                  </th>
                  <th scope="col" className="px-3 py-2">
                    .NET (CTS) type
                  </th>
                  <th scope="col" className="px-3 py-2">
                    Category
                  </th>
                  <th scope="col" className="px-3 py-2">
                    CLS-compliant
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr
                    key={r.keyword}
                    className={`border-t border-line ${r.keyword === row.keyword ? 'bg-primary-soft' : ''}`}
                    data-cts-row={r.keyword}
                  >
                    <th scope="row" className="px-3 py-1.5 text-left">
                      <button
                        type="button"
                        className="font-mono font-semibold text-primary underline-offset-2 hover:underline"
                        onClick={() => setSelected(r.keyword)}
                        aria-pressed={r.keyword === row.keyword}
                      >
                        {r.keyword}
                      </button>
                    </th>
                    <td className="px-3 py-1.5 font-mono">{r.type}</td>
                    <td className="px-3 py-1.5">{r.category}</td>
                    <td className="px-3 py-1.5">{r.clsCompliant ? 'Yes' : <strong className="text-danger">No</strong>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <section className="rounded-card border border-primary/30 bg-surface p-4" aria-live="polite" data-cts-detail>
            <h3 className="font-mono text-lg font-semibold text-ink">
              {row.keyword} = {row.type}
            </h3>
            <p className="mt-2 text-sm text-ink">
              In C#, <code>{row.keyword}</code> is only another name (an alias) for the CTS type <code>{row.type}</code>. Both compile to
              exactly the same type in CIL.
            </p>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
              <dt className="text-muted">Category</dt>
              <dd>{row.category}</dd>
              <dt className="text-muted">Size</dt>
              <dd>{sizeText(row)}</dd>
              <dt className="text-muted">CLS-compliant</dt>
              <dd>{row.clsCompliant ? 'Yes' : 'No'}</dd>
              {!row.clsCompliant && clsAlternative(row.type) && (
                <>
                  <dt className="text-muted">Use instead in public APIs</dt>
                  <dd>{clsAlternative(row.type)}</dd>
                </>
              )}
              {advanced && (
                <>
                  <dt className="text-muted">Base type</dt>
                  <dd className="font-mono">{row.baseType ?? '(none: root of the hierarchy)'}</dd>
                  <dt className="text-muted">Defined in</dt>
                  <dd className="font-mono">{row.assembly}</dd>
                </>
              )}
            </dl>
            {!row.clsCompliant && (
              <p className="mt-3 rounded-chip bg-warning-soft p-2 text-sm text-ink">
                {row.type} is part of the CTS, so the runtime and C# fully support it. It is not part of the CLS, so a public API that uses
                it may not be usable from every .NET language.
              </p>
            )}
            <p className="mt-3 text-xs text-muted">
              Read by reflection on {ctsReport.runtime} ({ctsReport.capturedWith.os}); sizes are managed sizes from Unsafe.SizeOf.
            </p>
          </section>
        </div>
      </section>

      <section aria-labelledby="value-ref-title" className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="value-ref-title" className="text-xl font-semibold text-ink">
            Value types and reference types
          </h2>
          <EvidenceBadge kind="conceptual" />
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2" data-value-reference>
          <Panel title="Value type: the value is copied">
            <pre className="m-0 overflow-x-auto rounded-chip bg-surface-2 p-2 font-mono text-sm" tabIndex={0}>
              {'int a = 10;\nint b = a;   // b gets its own copy\nb = 20;      // a is still 10'}
            </pre>
            <div className="mt-3 flex gap-3" aria-hidden="true">
              <div className="rounded-chip border-2 border-secondary px-3 py-2 font-mono text-sm">a: 10</div>
              <div className="rounded-chip border-2 border-secondary px-3 py-2 font-mono text-sm">b: 20</div>
            </div>
            <p className="mt-2 text-sm text-ink">Each variable holds its own value. Changing b does not change a.</p>
          </Panel>
          <Panel title="Reference type: the reference is copied">
            <pre className="m-0 overflow-x-auto rounded-chip bg-surface-2 p-2 font-mono text-sm" tabIndex={0}>
              {'Student s1 = new Student();\nStudent s2 = s1;   // same object\ns2.marks = 90;     // s1.marks is 90 too'}
            </pre>
            <div className="mt-3 flex flex-wrap items-center gap-3" aria-hidden="true">
              <div className="space-y-1">
                <div className="rounded-chip border-2 border-accent px-3 py-1 font-mono text-sm">s1 →</div>
                <div className="rounded-chip border-2 border-accent px-3 py-1 font-mono text-sm">s2 →</div>
              </div>
              <div className="rounded-card border-2 border-dashed border-accent px-3 py-3 font-mono text-sm">
                Student object (heap)
                <br />
                marks: 90
              </div>
            </div>
            <p className="mt-2 text-sm text-ink">Both variables refer to one object, so a change through s2 is seen through s1.</p>
          </Panel>
        </div>
        {advanced && (
          <p className="rounded-chip bg-surface-2 p-3 text-sm text-ink" data-advanced>
            <strong>Advanced: </strong>Value types derive from System.ValueType and are stored inline (in a local variable, a field or an
            array element). Reference-type objects live on the managed heap, which the garbage collector manages. "Value types live on the
            stack" is only true for local variables, and even then the JIT decides.
          </p>
        )}
      </section>

      <section aria-labelledby="cls-title" className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="cls-title" className="text-xl font-semibold text-ink">
            CLS compliance: real compiler warnings
          </h2>
          <EvidenceBadge kind="captured" />
        </div>
        <p className="max-w-prose text-sm text-ink">
          The program from lecture note 1.05 marks its assembly <code>[assembly: CLSCompliant(true)]</code>, so the C# compiler checks the
          public API. It reported {warnings.length} warnings. Warnings do not stop the build: the program still compiled and ran.
        </p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Compiler warnings" data-cls-warnings>
          {warnings.map((w, i) => (
            <button
              key={w.code}
              type="button"
              aria-pressed={warn === i}
              onClick={() => {
                setWarn(i);
                recordL01(clsCriterion(w.code));
              }}
              className={`rounded-chip border px-3 py-1.5 text-left text-sm ${warn === i ? 'border-warning bg-warning-soft text-ink' : 'border-line bg-surface text-ink hover:bg-surface-2'}`}
            >
              <span className="font-mono font-semibold">{w.code}</span> line {w.line}
            </button>
          ))}
        </div>
        {warnings[warn] && (
          <p className="rounded-chip border border-warning/40 bg-warning-soft p-3 font-mono text-sm break-words text-ink" data-cls-message>
            {cls.build.warnings[warn]}
          </p>
        )}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <Panel title={`Source: ${cls.files[0].file}`}>
            <CodeView
              label="CLS example source"
              text={cls.files[0].text}
              highlight={warnings[warn] ? [warnings[warn].line] : []}
              marks={marks}
              maxHeight="24rem"
            />
          </Panel>
          <div className="space-y-4">
            <Panel title="Captured output">
              <OutputConsole lines={cls.output.replace(/\n$/, '').split('\n')} />
            </Panel>
            <Panel title="CTS support is not CLS compliance">
              <ul className="list-disc space-y-1 pl-5 text-sm text-ink">
                <li>
                  <strong>CTS:</strong> uint is a valid runtime type. C# compiles and runs code that uses it.
                </li>
                <li>
                  <strong>CLS:</strong> a public method that takes uint breaks a CLS rule, so a language without unsigned types might not be
                  able to call it.
                </li>
                <li>
                  <strong>Case:</strong> marks and Marks are different names in C#, but not in a case-insensitive language such as Visual
                  Basic.
                </li>
              </ul>
            </Panel>
          </div>
        </div>
      </section>
    </div>
  );
}

export default gated(CtsClsExplorer);
