import type { ReactNode } from 'react';
import type { UseFormRegisterReturn } from 'react-hook-form';

export const inputClass =
  'h-11 w-full rounded-lg border border-sand-300 bg-white px-3 text-ink-900 aria-[invalid=true]:border-earth-600 aria-[invalid=true]:ring-1 aria-[invalid=true]:ring-earth-600';

/** ids that link an input to its hint and error text */
export const describedBy = (id: string, hint?: string, error?: string) =>
  [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined;

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  children: ReactNode;
}

/** Label + control + hint + error, wired for screen readers. */
export function Field({ id, label, error, hint, optional, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink-700">
        {label}
        {optional && <span className="font-normal text-ink-500"> (optional)</span>}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-ink-500">
          {hint}
        </p>
      )}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 text-sm font-medium text-earth-700">
      {message}
    </p>
  );
}

/**
 * Honeypot: hidden from people (off-screen, not focusable, hidden from assistive tech) but present
 * for bots that fill every field. The server silently drops submissions where it is filled.
 */
export function Honeypot({ registration, id = 'hp-website' }: { registration: UseFormRegisterReturn; id?: string }) {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', top: 'auto', width: 1, height: 1, overflow: 'hidden' }}>
      <label htmlFor={id}>Leave this field empty</label>
      <input id={id} type="text" tabIndex={-1} autoComplete="off" {...registration} />
    </div>
  );
}

/** Announces a submit-level error. */
export function FormAlert({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-xl border border-earth-600/40 bg-earth-600/10 p-4 text-ink-900">
      {message}
    </p>
  );
}
