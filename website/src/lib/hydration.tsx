import { useEffect, useState, type ComponentType } from 'react';

/**
 * The server renders an island's controls before its script has loaded and hydrated. A choice made in that gap is
 * silently lost: React resets the control, or no handler exists yet. `gated` keeps every form control of an island
 * disabled until React has committed it. A disabled fieldset (not `inert`) keeps the text readable and in the
 * accessibility tree meanwhile; `display: contents` keeps it out of the layout.
 */
export function gated<P extends object>(Island: ComponentType<P>) {
  return function Gated(props: P) {
    const [ready, setReady] = useState(false);
    useEffect(() => setReady(true), []);
    return (
      <fieldset className="contents" disabled={!ready} data-ready={ready}>
        <Island {...props} />
      </fieldset>
    );
  };
}
