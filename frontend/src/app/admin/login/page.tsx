import type { Metadata } from 'next';
import { Logo } from '@/components/layout/Logo';
import { LanguageButton, ThemeToggle } from '@/components/layout/Preferences';
import { translate } from '@/i18n/core';
import { adminDictionary, getAdminLang } from '@/i18n/server';
import { getSettings, siteName } from '@/lib/server-api';
import { LoginForm } from './LoginForm';

export const metadata: Metadata = { title: 'Sign in' };

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ expired?: string }> }) {
  const [{ expired }, settings, name] = await Promise.all([searchParams, getSettings(), siteName()]);
  const dictionary = adminDictionary(await getAdminLang());
  return (
    <main className="flex min-h-dvh items-center justify-center bg-mist px-5 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-end gap-1">
          <LanguageButton />
          <ThemeToggle />
        </div>
        <Logo name={name} logoUrl={settings.logoUrl} />
        <h1 className="display mt-8 text-title">{translate(dictionary, 'Sign in')}</h1>
        {expired && (
          <p role="status" className="mt-3 rounded-md bg-sun-light px-4 py-3">
            {translate(dictionary, 'Your session ended. Sign in again to continue.')}
          </p>
        )}
        <LoginForm />
      </div>
    </main>
  );
}
