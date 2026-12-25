'use client';

import { useId, type ReactNode } from 'react';
import { useT } from '@/i18n/client';
import { cn } from '@/lib/utils';

export interface FieldProps {
  label?: string;
  error?: string;
  hint?: string;
}

export const controlClass = (error?: string, className?: string) =>
  cn(
    'w-full rounded-md border border-ink/25 bg-surface px-3 text-base text-ink transition-colors placeholder:text-ink-soft/80 hover:border-ink/50 focus:border-pond disabled:bg-mist disabled:text-ink-soft',
    error && 'border-flame',
    className
  );

/** Unique ids per field: two forms on one page can both have a "name" input. */
export function useField(id: string | undefined, { error, hint }: FieldProps) {
  const auto = useId();
  const fieldId = id ?? auto;
  const note = error || hint ? `${fieldId}-note` : undefined;
  return { fieldId, aria: { 'aria-invalid': error ? true : undefined, 'aria-describedby': note } as const, note };
}

export function FieldFrame({
  id,
  note,
  label,
  required,
  error,
  hint,
  children,
}: FieldProps & { id: string; note?: string; required?: boolean; children: ReactNode }) {
  const t = useT();
  return (
    <div>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
          {t(label)}
          {required && <span className="text-flame" aria-hidden="true"> *</span>}
        </label>
      )}
      {children}
      {(error || hint) && (
        <p id={note} role={error ? 'alert' : undefined} className={cn('mt-1.5 text-sm', error ? 'text-flame' : 'text-ink-soft')}>
          {t(error ?? hint ?? '')}
        </p>
      )}
    </div>
  );
}
