// Small admin UI building blocks: page header, status badge, confirm dialog, noindex head.
import { useEffect, useRef, type ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import type { LeadStatus } from '@shared/admin';
import { Button } from '@/components/ui/Button';

/** Every admin screen: noindex, never cached by search engines. */
export function AdminHead({ title }: { title: string }) {
  return (
    <Helmet>
      <title>{`${title} | Admin | Hakuna Matata Tanzania`}</title>
      <meta name="robots" content="noindex, nofollow" />
    </Helmet>
  );
}

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-3xl">{title}</h1>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export const STATUS_LABEL: Record<LeadStatus, string> = {
  NEW: 'New',
  CONTACTED: 'Contacted',
  QUOTED: 'Quoted',
  CONFIRMED: 'Confirmed',
  LOST: 'Lost',
};

const STATUS_CLASS: Record<LeadStatus, string> = {
  NEW: 'bg-sunset-300 text-ink-900',
  CONTACTED: 'bg-sand-200 text-ink-900',
  QUOTED: 'bg-acacia-700 text-sand-50',
  CONFIRMED: 'bg-acacia-900 text-sand-50',
  LOST: 'bg-ink-500 text-white',
};

export function StatusBadge({ status }: { status: LeadStatus }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_CLASS[status]}`}>{STATUS_LABEL[status]}</span>;
}

export function PublishedBadge({ published }: { published: boolean }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${published ? 'bg-acacia-700 text-sand-50' : 'bg-sand-200 text-ink-700'}`}>
      {published ? 'Published' : 'Unpublished'}
    </span>
  );
}

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel?: string;
  /** Omit for an information-only dialog (no confirm button). */
  onConfirm?: () => void;
  onClose: () => void;
  busy?: boolean;
  extraAction?: ReactNode;
}

/** Native modal <dialog>: focus is trapped and Escape closes it. */
export function ConfirmDialog({ open, title, children, confirmLabel = 'Delete', onConfirm, onClose, busy, extraAction }: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="dialog-title"
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-2xl border border-sand-200 p-6 backdrop:bg-ink-900/50"
    >
      <h2 id="dialog-title" className="text-2xl">
        {title}
      </h2>
      <div className="mt-3 text-ink-700">{children}</div>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button variant="ghost" onClick={onClose}>
          {onConfirm ? 'Cancel' : 'Close'}
        </Button>
        {extraAction}
        {onConfirm && (
          <Button variant="secondary" onClick={onConfirm} disabled={busy} className="!bg-earth-700 hover:!bg-earth-600">
            {busy ? 'Working…' : confirmLabel}
          </Button>
        )}
      </div>
    </dialog>
  );
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'error' | 'success'; children: ReactNode }) {
  const cls = {
    info: 'border-sand-300 bg-sand-100',
    error: 'border-earth-600/50 bg-earth-600/10',
    success: 'border-acacia-700/40 bg-acacia-700/10',
  }[tone];
  return (
    <p role={tone === 'error' ? 'alert' : 'status'} className={`rounded-xl border p-3 text-ink-900 ${cls}`}>
      {children}
    </p>
  );
}

export const fmtDate = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '—';
export const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
