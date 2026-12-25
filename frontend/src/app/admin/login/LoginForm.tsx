'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useLoginMutation } from '@/features/auth/useAuth';
import { useT } from '@/i18n/client';
import { apiErrorMessage } from '@/lib/axios';
import { loginSchema } from '@/schemas/auth.schema';

export function LoginForm() {
  const t = useT();
  const router = useRouter();
  const login = useLoginMutation();
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  return (
    <form
      noValidate
      aria-label={t('Admin sign in')}
      className="mt-6 space-y-4"
      onSubmit={handleSubmit((values) => login.mutate(values, { onSuccess: () => router.replace('/admin/dashboard') }))}
    >
      <Input label="Email" type="email" autoComplete="username" required error={formState.errors.email?.message} {...register('email')} />
      <Input label="Password" type="password" autoComplete="current-password" required error={formState.errors.password?.message} {...register('password')} />
      {login.isError && (
        <p role="alert" className="rounded-md bg-flame-light px-4 py-3 text-flame">
          {t(apiErrorMessage(login.error))}
        </p>
      )}
      <Button type="submit" className="w-full" loading={login.isPending || login.isSuccess}>
        {t('Sign in')}
      </Button>
    </form>
  );
}
