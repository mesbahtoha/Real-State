'use client';

import NextLink from 'next/link';
import type { ComponentProps } from 'react';
import { useLang } from '@/i18n/client';
import { localHref } from '@/i18n/core';

/** A link that stays in the visitor's language. Write addresses without /bn. */
export function Link({ href, ...rest }: Omit<ComponentProps<typeof NextLink>, 'href'> & { href: string }) {
  return <NextLink href={localHref(useLang(), href)} {...rest} />;
}
