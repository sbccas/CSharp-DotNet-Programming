/** Lab L08 island: one control demonstration of the WinForms Control Explorer. */
import { L08_TEXT, LAB_ID, LAB_MARKER } from '../../../labs/l08/meta';
import { winformsRequired } from '../../../labs/winforms/completion';
import { L08 } from '../../../labs/winforms/l08';
import WinFormsLab from './WinFormsLab';

const REQUIRED = winformsRequired(L08_TEXT);

export default function L08Simulator({ slug }: { slug: string }) {
  const scenario = L08.find((s) => s.slug === slug);
  if (!scenario) return <p role="alert">Unknown scenario.</p>;
  return <WinFormsLab labId={LAB_ID} marker={LAB_MARKER} scenario={scenario} required={REQUIRED} />;
}
