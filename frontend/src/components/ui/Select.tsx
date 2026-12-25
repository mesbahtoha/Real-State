import { forwardRef, type SelectHTMLAttributes } from 'react';
import { controlClass, FieldFrame, useField, type FieldProps } from './Field';

type Props = SelectHTMLAttributes<HTMLSelectElement> &
  FieldProps & {
    options: Array<{ label: string; value: string }>;
    placeholder?: string;
  };

export const Select = forwardRef<HTMLSelectElement, Props>(function Select(
  { label, error, hint, options, placeholder, className, id, required, ...rest },
  ref
) {
  const { fieldId, aria, note } = useField(id, { error, hint });
  return (
    <FieldFrame id={fieldId} note={note} label={label} error={error} hint={hint} required={required}>
      <select ref={ref} id={fieldId} aria-required={required} className={controlClass(error, `h-11 ${className ?? ''}`)} {...aria} {...rest}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldFrame>
  );
});
