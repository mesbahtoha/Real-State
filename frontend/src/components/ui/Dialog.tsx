'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useT } from '@/i18n/client';
import { cn } from '@/lib/utils';
import { Button } from './Button';

/**
 * Built on the native <dialog>: focus is trapped inside, Escape closes it,
 * and focus returns to the control that opened it.
 */
export function Dialog({
  open,
  onClose,
  title,
  children,
  side = 'center',
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  side?: 'center' | 'left' | 'right';
  footer?: ReactNode;
}) {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    dialog.showModal();
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
      dialog.close();
    };
  }, [open]);

  if (!open) return null;
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // A press on the element itself is a press on the backdrop.
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      className={cn(
        'max-h-none max-w-none overflow-hidden bg-surface p-0 shadow-2xl',
        side === 'center' && 'm-auto max-h-[min(90dvh,56rem)] w-[calc(100%-2rem)] max-w-xl rounded-lg',
        side === 'left' && 'm-0 mr-auto h-dvh w-80 max-w-[88vw]',
        side === 'right' && 'm-0 ml-auto h-dvh w-96 max-w-[92vw]'
      )}
    >
      <div className={cn('flex flex-col', side === 'center' ? 'max-h-[min(90dvh,56rem)]' : 'h-full')}>
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3">
          <h2 id={titleId} className="font-display text-lg font-semibold">
            {t(title)}
          </h2>
          <button type="button" onClick={onClose} aria-label={t('Close')} className="-mr-2 rounded-md p-2 hover:bg-mist-deep">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain p-5">{children}</div>
        {footer && <div className="border-t border-line px-5 py-3">{footer}</div>}
      </div>
    </dialog>
  );
}

export function ConfirmDialog({
  open,
  onCancel,
  onConfirm,
  title,
  description,
  confirmLabel,
  loading,
  danger,
}: {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel: string;
  loading?: boolean;
  danger?: boolean;
}) {
  const t = useT();
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      title={title}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onCancel}>
            {t('Cancel')}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>
            {t(confirmLabel)}
          </Button>
        </div>
      }
    >
      <p>{t(description)}</p>
    </Dialog>
  );
}
