/** Lab L02 island: one scenario of the Data Type Explorer. */
import { execRequired } from '../../../labs/exec/completion';
import { L02_TEXT, LAB_ID, LAB_MARKER } from '../../../labs/l02/meta';
import { l02Scenario } from '../../../labs/l02/scenarios';
import ExecSimulator from './ExecSimulator';

const REQUIRED = execRequired(L02_TEXT);

export default function L02Simulator({ slug }: { slug: string }) {
  const scenario = l02Scenario(slug);
  if (!scenario) return <p role="alert">Unknown scenario.</p>;
  return <ExecSimulator labId={LAB_ID} marker={LAB_MARKER} scenario={scenario} required={REQUIRED} />;
}
