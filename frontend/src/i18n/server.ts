import 'server-only';
import { cookies } from 'next/headers';
import { lang } from 'next/root-params';
import { ADMIN_BN } from './bn.admin';
import { SITE_BN } from './bn.site';
import { isLang, LANG_COOKIE, translate, type Lang, type T } from './core';

export const translator = (language: Lang): T => (text, vars) => translate(language === 'bn' ? SITE_BN : null, text, vars);

/** For public pages: the language in the address. */
export async function getLang(): Promise<Lang> {
  const value = await lang();
  return isLang(value) ? value : 'en';
}
export const getT = async (): Promise<T> => translator(await getLang());

/** For the admin area: the language last chosen in this browser. */
export async function getAdminLang(): Promise<Lang> {
  const value = (await cookies()).get(LANG_COOKIE)?.value;
  return isLang(value) ? value : 'en';
}

/** English visitors download no dictionary at all. */
export const siteDictionary = (language: Lang) => (language === 'bn' ? SITE_BN : null);
export const adminDictionary = (language: Lang) => (language === 'bn' ? { ...SITE_BN, ...ADMIN_BN } : null);
