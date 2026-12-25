import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { useT } from '@/i18n/client';
import { controlClass, FieldFrame, useField, type FieldProps } from './Field';

type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & FieldProps;

export const Textarea = forwardRef<HTMLTextAreaElement, Props>(function Textarea({ label, error, hint, className, id, required, rows = 4, placeholder, ...rest }, ref) {
  const t = useT();
  const { fieldId, aria, note } = useField(id, { error, hint });
  return (
    <FieldFrame id={fieldId} note={note} label={label} error={error} hint={hint} required={required}>
      <textarea ref={ref} id={fieldId} rows={rows} aria-required={required} className={controlClass(error, `py-2.5 ${className ?? ''}`)} {...aria} placeholder={placeholder && t(placeholder)} {...rest} />
    </FieldFrame>
  );
});
