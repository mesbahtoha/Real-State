'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { loginSchema, type LoginInput } from '@/schemas/auth.schema';
import { useLoginMutation } from '@/features/auth/useAuth';
import { apiErrorMessage } from '@/lib/axios';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Providers } from '@/app/providers';

function LoginForm() {
  const router = useRouter();
  const login = useLoginMutation();
  const { register, handleSubmit, formState } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4">
      <form
        className="w-full max-w-sm space-y-4 rounded-xl border border-border bg-white p-6 shadow-sm"
        aria-label="Admin login"
        onSubmit={handleSubmit(async (v) => {
          try {
            await login.mutateAsync(v);
            toast.success('Login successful');
            router.push('/admin/dashboard');
          } catch (e) {
            toast.error(apiErrorMessage(e, 'Invalid email or password'));
          }
        })}
      >
        <h1 className="text-xl font-bold">Admin Login</h1>
        <Input label="Email" type="email" autoComplete="email" required error={formState.errors.email?.message} {...register('email')} />
        <Input label="Password" type="password" autoComplete="current-password" required error={formState.errors.password?.message} {...register('password')} />
        <Button type="submit" className="w-full" loading={login.isPending}>
          Sign In
        </Button>
      </form>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Providers>
      <LoginForm />
    </Providers>
  );
}
