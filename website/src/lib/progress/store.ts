/**
 * Progress store backed by an injectable Storage (localStorage in the browser, a fake in tests).
 * It never throws: when storage is unavailable progress lives in memory for this page only, and
 * unreadable or incompatible data is reported instead of being silently overwritten.
 */
import { awardAchievements, ACHIEVEMENT_IDS, type PassportContext } from '../passport/rules';
import { migrate } from './migrate';
import { backupKey, emptyState, storageKey, validateState, type BuildMode, type ProgressState } from './schema';

export type StoreStatus =
  /** Saved in this browser. */
  | 'ok'
  /** Storage is blocked or unavailable: progress is kept for this page only. */
  | 'unavailable'
  /** Saved data could not be read; it was set aside (key ".unreadable") and a fresh record started. */
  | 'recovered'
  /** Saved data comes from a newer version of the site; it is left untouched and nothing is saved. */
  | 'incompatible';

export interface StoreOptions {
  mode: BuildMode;
  storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null;
  knownTopics: Set<string>;
  passport: PassportContext;
  now?: () => string;
}

export interface ProgressStore {
  getState(): ProgressState;
  getStatus(): StoreStatus;
  subscribe(fn: () => void): () => void;
  /** Apply a pure transition, award achievements, save. Returns newly awarded achievement ids. */
  update(fn: (s: ProgressState, now: string) => ProgressState): string[];
  replace(next: ProgressState): void;
  reset(): void;
  /** Re-read storage (another tab changed it). */
  reload(): void;
}

export function createProgressStore(o: StoreOptions): ProgressStore {
  const now = o.now ?? (() => new Date().toISOString());
  const key = storageKey(o.mode);
  const ctx = { mode: o.mode, knownTopics: o.knownTopics, knownAchievements: ACHIEVEMENT_IDS };
  let status: StoreStatus = 'ok';
  let state: ProgressState = emptyState(o.mode, now());
  const listeners = new Set<() => void>();

  const read = (): void => {
    status = 'ok';
    state = emptyState(o.mode, now());
    if (!o.storage) {
      status = 'unavailable';
      return;
    }
    let text: string | null;
    try {
      text = o.storage.getItem(key);
    } catch {
      status = 'unavailable';
      return;
    }
    if (text === null) return;
    let raw: unknown;
    try {
      raw = JSON.parse(text);
    } catch {
      raw = undefined;
    }
    const m = migrate(raw);
    if (!m.ok && m.reason === 'newer') {
      status = 'incompatible';
      return;
    }
    if (m.ok && validateState(m.value, ctx).length === 0) {
      state = m.value as unknown as ProgressState;
      if (m.from !== m.value.schema) write();
      return;
    }
    // Corrupted, tampered or unsupported: keep a copy aside, start again.
    try {
      o.storage.setItem(backupKey(o.mode), text);
      o.storage.removeItem(key);
      status = 'recovered';
    } catch {
      status = 'unavailable';
    }
  };

  const write = (): void => {
    if (!o.storage || status === 'incompatible' || status === 'unavailable') return;
    try {
      o.storage.setItem(key, JSON.stringify(state));
    } catch {
      status = 'unavailable';
    }
  };

  const emit = () => listeners.forEach((fn) => fn());
  read();

  return {
    getState: () => state,
    getStatus: () => status,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    update(fn) {
      if (status === 'incompatible') return [];
      const t = now();
      const next = fn(state, t);
      if (next === state) return [];
      const { state: withBadges, awarded } = awardAchievements(next, o.passport, t);
      state = withBadges;
      write();
      emit();
      return awarded;
    },
    replace(next) {
      if (status === 'recovered' || status === 'incompatible') status = 'ok';
      // Achievement consistency: an imported record earns every achievement whose rule already
      // holds for it, so the Passport never disagrees with the activity it shows.
      state = awardAchievements(next, o.passport, now()).state;
      write();
      emit();
    },
    reset() {
      if (status === 'recovered' || status === 'incompatible') status = 'ok';
      state = emptyState(o.mode, now());
      try {
        o.storage?.removeItem(key);
        o.storage?.removeItem(backupKey(o.mode));
      } catch {
        status = 'unavailable';
      }
      emit();
    },
    reload() {
      read();
      emit();
    },
  };
}
