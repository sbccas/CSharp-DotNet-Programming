/** Lab L04 island: one scenario of the Array Explorer. */
import { execRequired } from '../../../labs/exec/completion';
import { L04_TEXT, LAB_ID, LAB_MARKER } from '../../../labs/l04/meta';
import { l04Scenario } from '../../../labs/l04/scenarios';
import ExecSimulator from './ExecSimulator';

const REQUIRED = execRequired(L04_TEXT);

export default function L04Simulator({ slug }: { slug: string }) {
  const scenario = l04Scenario(slug);
  if (!scenario) return <p role="alert">Unknown scenario.</p>;
  return <ExecSimulator labId={LAB_ID} marker={LAB_MARKER} scenario={scenario} required={REQUIRED} />;
}
