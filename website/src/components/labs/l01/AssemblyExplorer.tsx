/** Module E: assembly and IL explorer with source-to-IL synchronisation. */
import { useMemo, useState } from 'react';
import { recordL01 } from './progress';
import { examples, type ExampleId } from '../../../labs/l01/data';
import { fullTypeName, ilToLine, lineToIl, methodDocument, methodLines } from '../../../labs/l01/il';
import { explainOpcode } from '../../../labs/l01/opcodes';
import { CodeView, DetailToggle, EvidenceBadge, IlView, Panel, Tabs } from './shared';
import { gated } from '../../../lib/hydration';

type View = 'manifest' | 'metadata' | 'types';
const EXAMPLE_ORDER: ExampleId[] = ['hello', 'arithmetic', 'method', 'classlib', 'cls', 'lang-vb', 'lang-fsharp'];

function AssemblyExplorer() {
  const [exampleId, setExampleId] = useState<ExampleId>('method');
  const [asmIndex, setAsmIndex] = useState(0);
  const [view, setView] = useState<View>('types');
  const [methodKey, setMethodKey] = useState<string | null>(null);
  const [selLine, setSelLine] = useState<number | null>(null);
  const [selOffset, setSelOffset] = useState<string | null>(null);
  const [advanced, setAdvanced] = useState(false);

  const ex = examples[exampleId];
  const asm = ex.assemblies[Math.min(asmIndex, ex.assemblies.length - 1)];
  const methods = useMemo(
    () => asm.types.flatMap((t) => t.methods.filter((m) => m.il).map((m) => ({ type: t, method: m, key: `${t.token}:${m.token}` }))),
    [asm],
  );
  const current = methods.find((m) => m.key === methodKey) ?? methods.find((m) => /main/i.test(m.method.name)) ?? methods[0];
  const map = useMemo(() => (current ? ilToLine(current.method) : new Map<string, number | null>()), [current]);
  const doc = current ? methodDocument(current.method) : null;
  const file =
    (doc && ex.files.find((f) => f.file.endsWith(doc))) || ex.files.find((f) => f.file.startsWith(`${asm.name}/`)) || ex.files[0];

  const highlightLines = selOffset
    ? [map.get(selOffset)].filter((x): x is number => typeof x === 'number')
    : selLine
      ? [selLine]
      : current
        ? methodLines(current.method)
        : [];
  const highlightIl = selLine && current ? lineToIl(current.method, selLine) : [];
  const selIns = current?.method.il?.find((i) => i.offset === selOffset);

  const pickExample = (id: ExampleId) => {
    setExampleId(id);
    setAsmIndex(0);
    setMethodKey(null);
    setSelLine(null);
    setSelOffset(null);
  };
  const pickMethod = (k: string) => {
    setMethodKey(k);
    setSelLine(null);
    setSelOffset(null);
  };

  return (
    <div className="space-y-4" data-lab-module="assembly-il">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap gap-3">
          <label className="text-sm font-semibold text-ink">
            Example
            <select
              className="mt-1 block h-10 rounded-chip border border-line bg-surface px-2 text-sm font-normal"
              value={exampleId}
              onChange={(e) => pickExample(e.target.value as ExampleId)}
              data-assembly-example
            >
              {EXAMPLE_ORDER.map((id) => (
                <option key={id} value={id}>
                  {examples[id].title} ({examples[id].language})
                </option>
              ))}
            </select>
          </label>
          {ex.assemblies.length > 1 && (
            <label className="text-sm font-semibold text-ink">
              Assembly
              <select
                className="mt-1 block h-10 rounded-chip border border-line bg-surface px-2 text-sm font-normal"
                value={asmIndex}
                onChange={(e) => {
                  setAsmIndex(Number(e.target.value));
                  setMethodKey(null);
                  setSelLine(null);
                  setSelOffset(null);
                }}
                data-assembly-picker
              >
                {ex.assemblies.map((a, i) => (
                  <option key={a.name} value={i}>
                    {a.module} ({a.kind === 'exe' ? 'program' : 'class library'})
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        <DetailToggle advanced={advanced} onChange={setAdvanced} />
      </div>
      <p className="flex flex-wrap items-center gap-2 text-sm text-muted">
        <EvidenceBadge kind="captured" /> Read from the compiled {asm.module} with System.Reflection.Metadata ({ex.capturedWith.os}, SDK{' '}
        {ex.capturedWith.sdk}).
      </p>

      <Tabs
        label="Assembly view"
        tabs={[
          { id: 'types', label: 'Types, methods and CIL' },
          { id: 'manifest', label: 'Manifest' },
          { id: 'metadata', label: 'Metadata tables' },
        ]}
        value={view}
        onChange={setView}
      >
        {view === 'manifest' && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2" data-assembly-manifest>
            <Panel title="Assembly identity">
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                <dt className="text-muted">Name</dt>
                <dd className="font-mono">{asm.name}</dd>
                <dt className="text-muted">Version</dt>
                <dd className="font-mono">{asm.version}</dd>
                <dt className="text-muted">Culture</dt>
                <dd className="font-mono">{asm.culture}</dd>
                <dt className="text-muted">Public key</dt>
                <dd className="font-mono">{asm.publicKey === 'none' ? 'none (not strong-named)' : asm.publicKey}</dd>
                <dt className="text-muted">Module</dt>
                <dd className="font-mono">{asm.module}</dd>
                <dt className="text-muted">Kind</dt>
                <dd>{asm.kind === 'exe' ? 'Program with an entry point' : 'Class library (no entry point)'}</dd>
                {asm.entryPoint && (
                  <>
                    <dt className="text-muted">Entry point</dt>
                    <dd className="font-mono break-all">{asm.entryPoint}</dd>
                  </>
                )}
              </dl>
            </Panel>
            <Panel title={`Referenced assemblies (${asm.references.length})`}>
              <ul className="space-y-1 text-sm" data-assembly-references>
                {asm.references.map((r) => (
                  <li key={r.token} className="font-mono">
                    {r.name} {r.version}
                    {advanced && (
                      <span className="text-muted">
                        {' '}
                        · token {r.token} · key token {r.publicKeyToken}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-muted">
                The manifest lists other assemblies this one needs. The CLR loads them when they are first used.
              </p>
            </Panel>
            <Panel title="Assembly attributes" className="lg:col-span-2">
              <ul className="space-y-1 font-mono text-xs">
                {asm.attributes.map((a) => (
                  <li key={a.type} className="break-all">
                    {a.type
                      .replace(/Attribute$/, '')
                      .split('.')
                      .pop()}
                    ({a.arguments.join(', ')})
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        )}

        {view === 'metadata' && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2" data-assembly-metadata>
            <Panel title="Metadata table row counts">
              <table className="w-full text-sm">
                <tbody>
                  {Object.entries(asm.tables).map(([k, v]) => (
                    <tr key={k} className="border-t border-line first:border-0">
                      <th scope="row" className="py-1 text-left font-mono font-medium">
                        {k}
                      </th>
                      <td className="py-1 text-right font-mono">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-2 text-xs text-muted">UserStrings is the size of the #US heap in bytes, not a table.</p>
            </Panel>
            <div className="space-y-4">
              <Panel title={`Type references (${asm.typeReferences.length})`}>
                <ul className="max-h-48 space-y-0.5 overflow-auto font-mono text-xs" tabIndex={0} aria-label="Type references">
                  {asm.typeReferences.map((t) => (
                    <li key={t.token} className="break-all">
                      <span className="text-muted">{t.token}</span> {t.name}
                    </li>
                  ))}
                </ul>
              </Panel>
              <Panel title={`Member references (${asm.memberReferences.length})`}>
                <ul className="max-h-48 space-y-0.5 overflow-auto font-mono text-xs" tabIndex={0} aria-label="Member references">
                  {asm.memberReferences.map((t) => (
                    <li key={t.token} className="break-all">
                      <span className="text-muted">{t.token}</span> {t.name}
                    </li>
                  ))}
                </ul>
              </Panel>
            </div>
          </div>
        )}

        {view === 'types' && current && (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]" data-assembly-types>
            <Panel title="Types and methods">
              <ul className="space-y-3 text-sm" aria-label="Types">
                {asm.types.map((t) => (
                  <li key={t.token}>
                    <p className="font-mono font-semibold break-all text-ink">
                      {t.kind} {fullTypeName(t)}
                    </p>
                    {advanced && (
                      <p className="font-mono text-xs text-muted">
                        {t.token} · base {t.baseType ?? '—'}
                      </p>
                    )}
                    <ul className="mt-1 space-y-1 border-l border-line pl-3">
                      {t.fields.map((f) => (
                        <li key={f.token} className="font-mono text-xs text-muted">
                          field {f.type} {f.name}
                        </li>
                      ))}
                      {t.methods
                        .filter((m) => m.il)
                        .map((m) => {
                          const k = `${t.token}:${m.token}`;
                          return (
                            <li key={k}>
                              <button
                                type="button"
                                onClick={() => pickMethod(k)}
                                aria-pressed={current.key === k}
                                data-method={m.name}
                                className={`w-full rounded-chip px-2 py-1 text-left font-mono text-xs ${current.key === k ? 'bg-primary text-on-primary' : 'text-ink hover:bg-surface-2'}`}
                              >
                                {m.name}({m.parameters.map((p) => p.type).join(', ')})
                              </button>
                            </li>
                          );
                        })}
                    </ul>
                  </li>
                ))}
              </ul>
            </Panel>
            <div className="min-w-0 space-y-4">
              <p className="text-sm text-ink">
                Select a source line to see the CIL the compiler produced for it, or select a CIL instruction to see the line it came from.
                The link between them comes from the sequence points the compiler wrote into the debug file (PDB).
              </p>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Panel title={`Source: ${file.file}`}>
                  <CodeView
                    label={`Source ${file.file}`}
                    text={file.text}
                    highlight={highlightLines}
                    onLineClick={(n) => {
                      setSelOffset(null);
                      setSelLine(selLine === n ? null : n);
                      recordL01('assembly-il:source-to-il');
                    }}
                    maxHeight="24rem"
                  />
                </Panel>
                <Panel title={`CIL of ${current.type.name}.${current.method.name}`}>
                  <IlView
                    label={`CIL of ${current.method.name}`}
                    il={current.method.il ?? []}
                    highlight={highlightIl}
                    selected={selOffset}
                    onSelect={(o) => {
                      setSelLine(null);
                      setSelOffset(selOffset === o ? null : o);
                      recordL01('assembly-il:il-to-source');
                    }}
                    maxHeight="24rem"
                  />
                </Panel>
              </div>
              <div className="rounded-card border border-line bg-surface p-3 text-sm" aria-live="polite" data-il-explain>
                {selIns ? (
                  <>
                    <p>
                      <span className="font-mono font-semibold text-primary">{selIns.opcode}</span>
                      {selIns.operand ? <span className="font-mono"> {selIns.operand}</span> : null}:{' '}
                      {explainOpcode(selIns.opcode) ?? 'No explanation available.'}
                    </p>
                    <p className="mt-1 text-muted">
                      {map.get(selIns.offset)
                        ? `Comes from line ${map.get(selIns.offset)} of ${file.file}.`
                        : 'Not linked to a source line (compiler-generated code).'}
                      {selIns.token && ` Metadata token ${selIns.token}.`}
                    </p>
                  </>
                ) : selLine ? (
                  <p>
                    Line {selLine}:{' '}
                    {highlightIl.length
                      ? `${highlightIl.length} CIL instruction(s) (${highlightIl.join(', ')}).`
                      : 'no CIL in this method comes from this line.'}
                  </p>
                ) : (
                  <p className="text-muted">Nothing selected.</p>
                )}
              </div>
              <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[auto_1fr]" data-method-info>
                <dt className="text-muted">Signature</dt>
                <dd className="font-mono break-all">
                  {current.method.visibility} {current.method.static ? 'static ' : ''}
                  {current.method.returnType} {current.method.name}({current.method.parameters.map((p) => `${p.type} ${p.name}`).join(', ')}
                  )
                </dd>
                <dt className="text-muted">CIL size</dt>
                <dd>{current.method.codeSize} bytes</dd>
                {advanced && (
                  <>
                    <dt className="text-muted">Metadata token</dt>
                    <dd className="font-mono">{current.method.token}</dd>
                    <dt className="text-muted">Max stack</dt>
                    <dd>{current.method.maxStack}</dd>
                    <dt className="text-muted">Locals</dt>
                    <dd className="font-mono">{current.method.locals?.length ? current.method.locals.join(', ') : 'none'}</dd>
                  </>
                )}
              </dl>
            </div>
          </div>
        )}
      </Tabs>
    </div>
  );
}

export default gated(AssemblyExplorer);
