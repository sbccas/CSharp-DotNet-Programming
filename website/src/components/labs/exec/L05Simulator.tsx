/** Lab L05 island: one scenario of the Collection Explorer. */
import { execRequired } from '../../../labs/exec/completion';
import { L05_TEXT, LAB_ID, LAB_MARKER } from '../../../labs/l05/meta';
import { l05Scenario } from '../../../labs/l05/scenarios';
import ExecSimulator from './ExecSimulator';

const REQUIRED = execRequired(L05_TEXT);

export default function L05Simulator({ slug }: { slug: string }) {
  const scenario = l05Scenario(slug);
  if (!scenario) return <p role="alert">Unknown scenario.</p>;
  return <ExecSimulator labId={LAB_ID} marker={LAB_MARKER} scenario={scenario} required={REQUIRED} />;
}
