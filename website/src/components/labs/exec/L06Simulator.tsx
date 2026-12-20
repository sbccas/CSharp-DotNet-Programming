/** Lab L06 island: one scenario of the Function Execution Visualizer. */
import { execRequired } from '../../../labs/exec/completion';
import { L06_TEXT, LAB_ID, LAB_MARKER } from '../../../labs/l06/meta';
import { l06Scenario } from '../../../labs/l06/scenarios';
import ExecSimulator from './ExecSimulator';

const REQUIRED = execRequired(L06_TEXT);

export default function L06Simulator({ slug }: { slug: string }) {
  const scenario = l06Scenario(slug);
  if (!scenario) return <p role="alert">Unknown scenario.</p>;
  return <ExecSimulator labId={LAB_ID} marker={LAB_MARKER} scenario={scenario} required={REQUIRED} />;
}
