/** Records Lab L01 completion criteria in the browser-local progress record. */
import { useEffect } from 'react';
import { L01_REQUIRED } from '../../../labs/l01/completion';
import { LAB_ID } from '../../../labs/l01/modules';
import { recordLabCriterion } from '../../../lib/progress/actions';
import { updateProgress } from '../../../lib/progress/client';

export function recordL01(criterion: string): void {
  updateProgress((s, now) => recordLabCriterion(s, LAB_ID, criterion, L01_REQUIRED, now));
}

/** Record `criterion` whenever `when` becomes true. */
export function useL01Criterion(criterion: string | null, when: boolean): void {
  useEffect(() => {
    if (when && criterion) recordL01(criterion);
  }, [criterion, when]);
}
