import { forwardRef, type InputHTMLAttributes } from 'react';
import { controlClass, FieldFrame, useField, type FieldProps } from './Field';

export type InputProps = InputHTMLAttributes<HTMLInputElement> & FieldProps;

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ label, error, hint, className, id, required, ...rest }, ref) {
  const { fieldId, aria, note } = useField(id, { error, hint });
  return (
    <FieldFrame id={fieldId} note={note} label={label} error={error} hint={hint} required={required}>
      <input ref={ref} id={fieldId} aria-required={required} className={controlClass(error, className ?? 'h-11')} {...aria} {...rest} />
    </FieldFrame>
  );
});
