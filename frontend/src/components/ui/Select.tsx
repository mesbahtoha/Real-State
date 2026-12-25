import { SelectHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface Props extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: Array<{ label: string; value: string }>;
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, Props>(({ label, error, options, placeholder, className, id, ...rest }, ref) => (
  <div className="space-y-1.5">
    {label && (
      <label htmlFor={id ?? rest.name} className="block text-sm font-medium">
        {label}
      </label>
    )}
    <select
      ref={ref}
      id={id ?? rest.name}
      aria-invalid={!!error}
      className={cn('h-10 w-full rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-primary', error && 'border-danger', className)}
      {...rest}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
    {error && (
      <p role="alert" className="text-xs text-danger">
        {error}
      </p>
    )}
  </div>
));
Select.displayName = 'Select';
