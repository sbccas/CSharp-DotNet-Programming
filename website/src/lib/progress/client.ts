/**
 * Browser side: one progress store per page, shared by every island, plus a React hook.
 * The build mode comes from <html data-build-mode>, so review and production data stay apart.
 */
import { useSyncExternalStore } from 'react';
import syllabus from '../../../../1_Syllabus/syllabus.json';
import { storageKey, type BuildMode, type ProgressState } from './schema';
import { createProgressStore, type ProgressStore, type StoreStatus } from './store';

const units = (syllabus as unknown as { units: { number: number; topics: { id: string }[] }[] }).units;
export const OFFICIAL_TOPICS = new Set(units.flatMap((u) => u.topics.map((t) => t.id)));
const topicsOf = (n: number) => units.find((u) => u.number === n)?.topics.map((t) => t.id) ?? [];
export const UNIT1_TOPICS = topicsOf(1);
export const UNIT2_TOPICS = topicsOf(2);
export const UNIT3_TOPICS = topicsOf(3);
export const UNIT4_TOPICS = topicsOf(4);
export const UNIT5_TOPICS = topicsOf(5);

export function buildMode(): BuildMode {
  return typeof document !== 'undefined' && document.documentElement.dataset.buildMode === 'review' ? 'review' : 'production';
}

function browserStorage(): Storage | null {
  try {
    const s = window.localStorage;
    const probe = '__c403_probe__';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}

let store: ProgressStore | null = null;
const announcers = new Set<(ids: string[]) => void>();

export function getStore(): ProgressStore {
  if (store) return store;
  const mode = buildMode();
  store = createProgressStore({
    mode,
    storage: browserStorage(),
    knownTopics: OFFICIAL_TOPICS,
    passport: {
      unit1Topics: UNIT1_TOPICS,
      unit2Topics: UNIT2_TOPICS,
      unit3Topics: UNIT3_TOPICS,
      unit4Topics: UNIT4_TOPICS,
      unit5Topics: UNIT5_TOPICS,
    },
  });
  window.addEventListener('storage', (e) => {
    if (e.key === storageKey(mode) || e.key === null) store?.reload();
  });
  return store;
}

/** Apply a transition and tell listeners (the Passport toast) about new achievements. */
export function updateProgress(fn: (s: ProgressState, now: string) => ProgressState): string[] {
  const awarded = getStore().update(fn);
  if (awarded.length) announcers.forEach((a) => a(awarded));
  return awarded;
}

export function onAchievements(fn: (ids: string[]) => void): () => void {
  announcers.add(fn);
  return () => announcers.delete(fn);
}

const subscribe = (fn: () => void) => getStore().subscribe(fn);

/** Current progress; null during server rendering and the first client render (no flash of wrong data). */
export function useProgress(): { state: ProgressState | null; status: StoreStatus } {
  const state = useSyncExternalStore(
    subscribe,
    () => getStore().getState(),
    () => null,
  );
  const status = useSyncExternalStore(
    subscribe,
    () => getStore().getStatus(),
    () => 'ok' as StoreStatus,
  );
  return { state, status };
}
