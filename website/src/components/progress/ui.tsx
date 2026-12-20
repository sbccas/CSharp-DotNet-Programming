/** Shared presentation pieces for the progress, quiz and Passport islands. */
import { useEffect, useRef, useState, type ReactNode, useId } from 'react';
import { ACHIEVEMENTS } from '../../lib/passport/rules';
import { onAchievements } from '../../lib/progress/client';
import type { StoreStatus } from '../../lib/progress/store';

export const btnBase =
  'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-chip border px-3 py-1.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50';
export const btn = `${btnBase} border-line bg-surface text-ink hover:bg-surface-2`;
export const btnPrimary = `${btnBase} border-primary bg-primary text-on-primary hover:bg-primary-strong`;
export const btnDanger = `${btnBase} border-danger bg-surface text-ink hover:bg-danger-soft`;
export const card = 'rounded-card border border-line bg-surface p-4';

export function ProgressBar({ value, label }: { value: number | null; label: string }) {
  const v = value ?? 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value === null ? undefined : v}
      aria-valuetext={value === null ? 'Nothing available yet' : `${v}%`}
      className="h-2.5 w-full overflow-hidden rounded-full bg-surface-3"
    >
      <div className="h-full rounded-full bg-primary motion-safe:transition-[width]" style={{ width: `${v}%` }} />
    </div>
  );
}

/** Native modal dialog for confirmations (focus is trapped and restored by the browser). */
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  danger = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  // A page can hold several of these dialogs, so each heading needs its own id.
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-card border border-line bg-surface p-0 text-ink shadow-xl backdrop:bg-black/50"
      data-confirm-dialog
    >
      <div className="space-y-3 p-5">
        <h2 id={titleId} className="text-lg font-semibold">
          {title}
        </h2>
        <div className="space-y-2 text-sm">{children}</div>
        <div className="flex flex-wrap justify-end gap-2 pt-2">
          <button type="button" className={btn} onClick={onCancel} autoFocus>
            Cancel
          </button>
          <button
            type="button"
            className={danger ? `${btnBase} border-danger bg-danger-soft text-ink hover:bg-surface-2` : btnPrimary}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}

/** Polite announcement of newly earned Passport achievements. */
export function AchievementNotice() {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => onAchievements((n) => setIds((p) => [...p, ...n])), []);
  const titles = ids.map((id) => ACHIEVEMENTS.find((a) => a.id === id)?.title).filter(Boolean);
  return (
    <div
      role="status"
      aria-live="polite"
      className={titles.length ? 'rounded-card border border-accent bg-accent-soft p-3 text-sm text-ink' : 'sr-only'}
      data-achievement-notice
    >
      {titles.length > 0 && (
        <>
          <strong>Developer Passport:</strong> you earned {titles.join(', ')}.
        </>
      )}
    </div>
  );
}

export function StorageNotice({ status }: { status: StoreStatus }) {
  if (status === 'ok') return null;
  const text: Record<Exclude<StoreStatus, 'ok'>, string> = {
    unavailable:
      'This browser is not allowing the site to save data (for example private browsing or blocked storage). Progress works on this page but will not be kept.',
    recovered: 'Saved progress in this browser could not be read, so it was set aside and a new record was started.',
    incompatible:
      'Progress in this browser was saved by a newer version of this site. It has not been changed, and new progress is not being saved.',
  };
  return (
    <p role="note" className="rounded-card border border-warning/60 bg-warning-soft p-3 text-sm text-ink" data-storage-status={status}>
      {text[status]}
    </p>
  );
}

export const formatDate = (iso: string | null | undefined): string =>
  iso ? new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '';
