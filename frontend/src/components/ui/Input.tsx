import { forwardRef, type InputHTMLAttributes } from 'react';
import { useT } from '@/i18n/client';
import { controlClass, FieldFrame, useField, type FieldProps } from './Field';

export type InputProps = InputHTMLAttributes<HTMLInputElement> & FieldProps;

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ label, error, hint, className, id, required, placeholder, 'aria-label': ariaLabel, ...rest }, ref) {
  const t = useT();
  const { fieldId, aria, note } = useField(id, { error, hint });
  return (
    <FieldFrame id={fieldId} note={note} label={label} error={error} hint={hint} required={required}>
      <input ref={ref} id={fieldId} aria-required={required} className={controlClass(error, className ?? 'h-11')} {...aria} placeholder={placeholder && t(placeholder)} aria-label={ariaLabel && t(ariaLabel)} {...rest} />
    </FieldFrame>
  );
});
