'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { leadSchema, visitSchema, type LeadInput, type VisitInput } from '@/schemas/lead.schema';
import { leadService, visitService } from '@/services/lead.service';
import { apiErrorMessage } from '@/lib/axios';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';

export function InquiryForm({ propertyId }: { propertyId?: string }) {
  const { register, handleSubmit, reset, formState } = useForm<LeadInput>({
    resolver: zodResolver(leadSchema),
    defaultValues: { propertyId },
  });
  const onSubmit = async (values: LeadInput) => {
    try {
      await leadService.submit({ ...values, propertyId });
      toast.success('Inquiry sent successfully');
      reset({ propertyId, name: '', phone: '', email: '', message: '' });
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" aria-label="Send inquiry">
      <Input label="Name" required placeholder="Your name" error={formState.errors.name?.message} {...register('name')} />
      <Input label="Phone" required placeholder="+8801XXXXXXXXX" error={formState.errors.phone?.message} {...register('phone')} />
      <Input label="Email" placeholder="you@email.com" error={formState.errors.email?.message} {...register('email')} />
      <Textarea label="Message" placeholder="I am interested in this property…" error={formState.errors.message?.message} {...register('message')} />
      <Button type="submit" className="w-full" loading={formState.isSubmitting}>
        Send Inquiry
      </Button>
    </form>
  );
}

export function VisitForm({ propertyId }: { propertyId?: string }) {
  const { register, handleSubmit, reset, formState } = useForm<VisitInput>({
    resolver: zodResolver(visitSchema),
    defaultValues: { propertyId },
  });
  const onSubmit = async (values: VisitInput) => {
    try {
      await visitService.submit({ ...values, propertyId });
      toast.success('Visit request submitted');
      reset({ propertyId, name: '', phone: '', email: '', preferredDate: '', preferredTime: '', message: '' });
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" aria-label="Book a visit">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Input label="Name" required error={formState.errors.name?.message} {...register('name')} />
        <Input label="Phone" required error={formState.errors.phone?.message} {...register('phone')} />
        <Input label="Preferred Date" type="date" {...register('preferredDate')} />
        <Input label="Preferred Time" placeholder="e.g. 10:00 AM" {...register('preferredTime')} />
      </div>
      <Textarea label="Message" {...register('message')} />
      <Button type="submit" className="w-full" loading={formState.isSubmitting}>
        Book a Visit
      </Button>
    </form>
  );
}
