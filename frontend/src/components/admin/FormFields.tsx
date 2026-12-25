'use client';

import { Controller, useForm, type DefaultValues, type FieldValues, type Path } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { ZodType } from 'zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { useT } from '@/i18n/client';
import { apiErrorMessage } from '@/lib/axios';
import { ImageField } from './ImageField';

export interface FieldSpec {
  name: string;
  label: string;
  kind?: 'text' | 'textarea' | 'number' | 'url' | 'email' | 'checkbox' | 'image';
  hint?: string;
  required?: boolean;
}

/** A form described by data, for records that are just a handful of simple fields. */
export function RecordForm({
  schema,
  fields,
  values,
  submitLabel,
  onSave,
}: {
  schema: ZodType<any, any>;
  fields: FieldSpec[];
  values: FieldValues;
  submitLabel: string;
  onSave: (payload: Record<string, unknown>) => Promise<unknown>;
}) {
  const t = useT();
  const defaults = Object.fromEntries(fields.map((f) => [f.name, values[f.name] ?? (f.kind === 'checkbox' ? false : '')]));
  const { register, handleSubmit, formState, control } = useForm<FieldValues>({
    resolver: zodResolver(schema),
    defaultValues: defaults as DefaultValues<FieldValues>,
  });
  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit(async (payload) => {
        try {
          await onSave(payload);
        } catch (e) {
          toast.error(t(apiErrorMessage(e)));
        }
      })}
    >
      {fields.map((f) => {
        const props = {
          label: f.label,
          hint: f.hint,
          required: f.required,
          error: formState.errors[f.name]?.message as string | undefined,
          ...register(f.name as Path<FieldValues>),
        };
        if (f.kind === 'image') {
          return (
            <Controller
              key={f.name}
              control={control}
              name={f.name}
              render={({ field }) => <ImageField label={f.label} hint={f.hint} error={props.error} value={field.value ?? ''} onChange={field.onChange} />}
            />
          );
        }
        if (f.kind === 'textarea') return <Textarea key={f.name} {...props} />;
        if (f.kind === 'checkbox') {
          return (
            <label key={f.name} className="flex items-center gap-2.5 font-semibold">
              <input type="checkbox" className="h-5 w-5 accent-pond" {...register(f.name as Path<FieldValues>)} />
              {t(f.label)}
            </label>
          );
        }
        return <Input key={f.name} type={f.kind === 'number' ? 'number' : f.kind === 'email' ? 'email' : 'text'} inputMode={f.kind === 'url' ? 'url' : undefined} {...props} />;
      })}
      <Button type="submit" loading={formState.isSubmitting}>
        {t(submitLabel)}
      </Button>
    </form>
  );
}
