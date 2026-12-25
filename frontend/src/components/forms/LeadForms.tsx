'use client';

import { useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CircleCheck } from 'lucide-react';
import { useT } from '@/i18n/client';
import { leadSchema, todayInDhaka, visitSchema } from '@/schemas/lead.schema';
import { leadService, visitService } from '@/services/lead.service';
import { apiErrorMessage } from '@/lib/axios';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';

const TIMES = ['Morning (9am–12pm)', 'Afternoon (12pm–4pm)', 'Evening (4pm–8pm)'];

function Sent({ title, children, onAgain }: { title: string; children: ReactNode; onAgain: () => void }) {
  const t = useT();
  return (
    <div role="status" className="rounded-md bg-pond-light p-5">
      <p className="flex items-center gap-2 font-semibold">
        <CircleCheck className="h-5 w-5 text-pond" aria-hidden="true" /> {title}
      </p>
      <p className="mt-1.5">{children}</p>
      <button type="button" onClick={onAgain} className="link mt-3">
        {t('Send another')}
      </button>
    </div>
  );
}

function FormError({ message }: { message?: string }) {
  const t = useT();
  return message ? (
    <p role="alert" className="rounded-md bg-flame-light px-4 py-3 text-flame">
      {t(message)}
    </p>
  ) : null;
}

export function InquiryForm({ propertyId }: { propertyId?: string }) {
  const t = useT();
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, reset, setError, formState } = useForm({
    resolver: zodResolver(leadSchema),
    defaultValues: { name: '', phone: '', email: '', message: '' },
  });
  const { errors, isSubmitting } = formState;

  if (sent) {
    return (
      <Sent title={t('Inquiry sent')} onAgain={() => setSent(false)}>
        {t('We will call you on the number you gave.')}
      </Sent>
    );
  }
  return (
    <form
      noValidate
      className="space-y-4"
      aria-label={t('Send an inquiry')}
      onSubmit={handleSubmit(async (values) => {
        try {
          await leadService.submit({ ...values, propertyId, source: 'website' });
          reset();
          setSent(true);
        } catch (e) {
          setError('root', { message: apiErrorMessage(e) });
        }
      })}
    >
      <Input label="Your name" required autoComplete="name" error={errors.name?.message} {...register('name')} />
      <Input label="Phone" required type="tel" autoComplete="tel" placeholder="01711-000000" error={errors.phone?.message} {...register('phone')} />
      <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
      <Textarea label="Message" rows={3} placeholder={propertyId ? 'Is this still available?' : 'What are you looking for?'} error={errors.message?.message} {...register('message')} />
      <FormError message={errors.root?.message} />
      <Button type="submit" className="w-full" loading={isSubmitting}>
        {t('Send inquiry')}
      </Button>
    </form>
  );
}

export function VisitForm({ propertyId }: { propertyId: string }) {
  const t = useT();
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, reset, setError, formState } = useForm({
    resolver: zodResolver(visitSchema),
    defaultValues: { name: '', phone: '', preferredDate: '', preferredTime: '', message: '' },
  });
  const { errors, isSubmitting } = formState;

  if (sent) {
    return (
      <Sent title={t('Visit requested')} onAgain={() => setSent(false)}>
        {t('We will call you to confirm the time.')}
      </Sent>
    );
  }
  return (
    <form
      noValidate
      className="space-y-4"
      aria-label={t('Book a visit')}
      onSubmit={handleSubmit(async (values) => {
        try {
          await visitService.submit({ ...values, propertyId });
          reset();
          setSent(true);
        } catch (e) {
          setError('root', { message: apiErrorMessage(e) });
        }
      })}
    >
      <Input label="Your name" required autoComplete="name" error={errors.name?.message} {...register('name')} />
      <Input label="Phone" required type="tel" autoComplete="tel" placeholder="01711-000000" error={errors.phone?.message} {...register('phone')} />
      <Input label="Day" type="date" min={todayInDhaka()} suppressHydrationWarning error={errors.preferredDate?.message} {...register('preferredDate')} />
      <Select label="Time" placeholder="Any time" options={TIMES.map((t) => ({ label: t, value: t }))} error={errors.preferredTime?.message} {...register('preferredTime')} />
      <Textarea label="Message" rows={2} error={errors.message?.message} {...register('message')} />
      <FormError message={errors.root?.message} />
      <Button type="submit" className="w-full" loading={isSubmitting}>
        {t('Book a visit')}
      </Button>
    </form>
  );
}

/** Both ways to get in touch about a listing, one at a time. */
export function ContactTabs({ propertyId }: { propertyId: string }) {
  const t = useT();
  const [tab, setTab] = useState<'visit' | 'inquiry'>('visit');
  const tabs = [
    { id: 'visit', label: 'Book a visit' },
    { id: 'inquiry', label: 'Send inquiry' },
  ] as const;
  return (
    <div>
      <div role="tablist" aria-label={t('Contact about this property')} className="grid grid-cols-2 border-b border-line">
        {tabs.map((it) => (
          <button
            key={it.id}
            type="button"
            role="tab"
            id={`tab-${it.id}`}
            aria-selected={tab === it.id}
            aria-controls={`panel-${it.id}`}
            tabIndex={tab === it.id ? 0 : -1}
            onClick={() => setTab(it.id)}
            onKeyDown={(e) => {
              if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
              const next = tab === 'visit' ? 'inquiry' : 'visit';
              setTab(next);
              document.getElementById(`tab-${next}`)?.focus();
            }}
            className={cn('-mb-px border-b-[3px] px-2 py-3 font-semibold', tab === it.id ? 'border-sun' : 'border-transparent text-ink-soft hover:text-ink')}
          >
            {t(it.label)}
          </button>
        ))}
      </div>
      {/* Both stay mounted so switching tabs keeps what was typed. */}
      <div role="tabpanel" id="panel-visit" aria-labelledby="tab-visit" hidden={tab !== 'visit'} className="pt-5">
        <VisitForm propertyId={propertyId} />
      </div>
      <div role="tabpanel" id="panel-inquiry" aria-labelledby="tab-inquiry" hidden={tab !== 'inquiry'} className="pt-5">
        <InquiryForm propertyId={propertyId} />
      </div>
    </div>
  );
}
