/** Lab L09 island: one scenario of the Interface Design Gallery. */
import { L09_TEXT, LAB_ID, LAB_MARKER } from '../../../labs/l09/meta';
import { winformsRequired } from '../../../labs/winforms/completion';
import { L09 } from '../../../labs/winforms/l09';
import WinFormsLab from './WinFormsLab';

const REQUIRED = winformsRequired(L09_TEXT);

export default function L09Simulator({ slug }: { slug: string }) {
  const scenario = L09.find((s) => s.slug === slug);
  if (!scenario) return <p role="alert">Unknown scenario.</p>;
  return <WinFormsLab labId={LAB_ID} marker={LAB_MARKER} scenario={scenario} required={REQUIRED} />;
}
