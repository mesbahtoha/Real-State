import { forwardRef, type SelectHTMLAttributes } from 'react';
import { useT } from '@/i18n/client';
import { controlClass, FieldFrame, useField, type FieldProps } from './Field';

type Props = SelectHTMLAttributes<HTMLSelectElement> &
  FieldProps & {
    options: Array<{ label: string; value: string }>;
    placeholder?: string;
  };

export const Select = forwardRef<HTMLSelectElement, Props>(function Select(
  { label, error, hint, options, placeholder, className, id, required, 'aria-label': ariaLabel, ...rest },
  ref
) {
  const t = useT();
  const { fieldId, aria, note } = useField(id, { error, hint });
  return (
    <FieldFrame id={fieldId} note={note} label={label} error={error} hint={hint} required={required}>
      <select ref={ref} id={fieldId} aria-required={required} className={controlClass(error, `h-11 ${className ?? ''}`)} {...aria} aria-label={ariaLabel && t(ariaLabel)} {...rest}>
        {placeholder !== undefined && <option value="">{t(placeholder)}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {t(o.label)}
          </option>
        ))}
      </select>
    </FieldFrame>
  );
});
