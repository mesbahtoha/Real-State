'use client';

import { usePathname } from 'next/navigation';
import { stripLang } from '@/i18n/core';

/** The current path without its language. The same on the server and in the browser, unlike usePathname here. */
export const useSitePath = (): string => stripLang(usePathname());
