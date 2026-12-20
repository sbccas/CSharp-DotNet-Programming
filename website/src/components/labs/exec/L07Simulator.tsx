/** Lab L07 island: one scenario of the Control Flow Visualizer. */
import { execRequired } from '../../../labs/exec/completion';
import { L07_TEXT, LAB_ID, LAB_MARKER } from '../../../labs/l07/meta';
import { l07Scenario } from '../../../labs/l07/scenarios';
import ExecSimulator from './ExecSimulator';

const REQUIRED = execRequired(L07_TEXT);

export default function L07Simulator({ slug }: { slug: string }) {
  const scenario = l07Scenario(slug);
  if (!scenario) return <p role="alert">Unknown scenario.</p>;
  return <ExecSimulator labId={LAB_ID} marker={LAB_MARKER} scenario={scenario} required={REQUIRED} />;
}
