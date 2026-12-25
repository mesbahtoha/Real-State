import { TextareaHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface Props extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, Props>(({ label, error, className, id, ...rest }, ref) => (
  <div className="space-y-1.5">
    {label && (
      <label htmlFor={id ?? rest.name} className="block text-sm font-medium">
        {label}
      </label>
    )}
    <textarea
      ref={ref}
      id={id ?? rest.name}
      rows={4}
      aria-invalid={!!error}
      className={cn('w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-primary', error && 'border-danger', className)}
      {...rest}
    />
    {error && (
      <p role="alert" className="text-xs text-danger">
        {error}
      </p>
    )}
  </div>
));
Textarea.displayName = 'Textarea';
