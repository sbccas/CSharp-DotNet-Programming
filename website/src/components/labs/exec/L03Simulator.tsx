/** Lab L03 island: one scenario of the Variable and Memory Visualizer. */
import { execRequired } from '../../../labs/exec/completion';
import { L03_TEXT, LAB_ID, LAB_MARKER } from '../../../labs/l03/meta';
import { l03Scenario } from '../../../labs/l03/scenarios';
import ExecSimulator from './ExecSimulator';

const REQUIRED = execRequired(L03_TEXT);

export default function L03Simulator({ slug }: { slug: string }) {
  const scenario = l03Scenario(slug);
  if (!scenario) return <p role="alert">Unknown scenario.</p>;
  return <ExecSimulator labId={LAB_ID} marker={LAB_MARKER} scenario={scenario} required={REQUIRED} />;
}
