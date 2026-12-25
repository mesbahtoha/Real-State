/** The site's languages. English pages live at /about, Bangla ones at /bn/about. */
export const LANGS = ['en', 'bn'] as const;
export type Lang = (typeof LANGS)[number];
/** Remembers the choice for the admin area, whose addresses do not carry a language. */
export const LANG_COOKIE = 'lang';

/** English text to its translation. A "#" stands for any number: "Page # of #". */
export type Dictionary = Record<string, string>;
export type Vars = Record<string, string | number>;
export type T = (text: string, vars?: Vars) => string;

export const isLang = (value: unknown): value is Lang => LANGS.includes(value as Lang);

const NUMBER = /\d+(?:,\d+)*(?:\.\d+)?/g;
const banglaDigits = (text: string) => text.replace(/\d/g, (d) => String.fromCharCode(0x09e6 + Number(d)));

/**
 * The English text itself is the key. Text without a translation, such as a title typed by an
 * admin, comes back unchanged, so any text can safely be passed through.
 */
export function translate(dictionary: Dictionary | null, text: string, vars?: Vars): string {
  let out = text;
  if (dictionary) {
    if (Object.hasOwn(dictionary, text)) out = dictionary[text];
    else {
      const numbers = text.match(NUMBER);
      const shape = text.replace(NUMBER, '#');
      if (numbers && Object.hasOwn(dictionary, shape)) {
        let i = 0;
        out = dictionary[shape].replace(/#/g, () => banglaDigits(numbers[i++] ?? ''));
      }
    }
  }
  if (!vars) return out;
  return out.replace(/\{(\w+)\}/g, (whole, key: string) => {
    if (!Object.hasOwn(vars, key)) return whole;
    const value = vars[key];
    return typeof value === 'number' && dictionary ? banglaDigits(value.toLocaleString('en-IN')) : String(value);
  });
}

/** Parts of the site that have one address for all languages. */
const SHARED = /^\/(admin|api|uploads|demo|_next)(\/|$)/;

/** Adds /bn to a site path when needed. Leaves other sites, anchors and shared paths alone. */
export function localHref(lang: Lang, href: string): string {
  if (lang === 'en' || !/^\/(?!\/)/.test(href) || SHARED.test(href) || /^\/bn(?=[/?#]|$)/.test(href)) return href;
  return `/${lang}${href === '/' ? '' : href.replace(/^\/(?=[?#])/, '')}`;
}

/** The path without its language: /bn/about and the internal /en/about both become /about. */
export const stripLang = (path: string): string => path.replace(/^\/(en|bn)(?=\/|$)/, '') || '/';
