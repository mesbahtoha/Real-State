import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const SRC = path.resolve(__dirname, '../../src');
const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(dir, e.name)] : []));

const QUOTED = /'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g;
/** Properties whose text is translated by the component that receives it. */
const PROPS = /\b(?:title|label|hint|placeholder|description|header|empty|noun|plural|submitLabel|confirmLabel|aria-label|text|message)\s*[:=]\s*\{?\s*(?:"([^"\n]+)"|'((?:[^'\\\n]|\\.)*)')/g;

const clean = (text: string) => text.replace(/\\'/g, "'").replace(/\$\{[^}]*\}/g, '1').replace(/\d+(?:,\d+)*(?:\.\d+)?/g, '#');
/** The part of a call between its brackets. */
function argumentsAt(source: string, open: number): string {
  let depth = 0;
  for (let i = open; i < source.length; i++) {
    if (source[i] === '(') depth++;
    if (source[i] === ')' && --depth === 0) return source.slice(open + 1, i);
  }
  return '';
}

/** Every English text in the source that visitors or admins can see, with the file it is in. */
export function interfaceTexts(): Map<string, string> {
  const found = new Map<string, string>();
  for (const file of files(SRC)) {
    const name = path.relative(SRC, file).replace(/\\/g, '/');
    if (/^(i18n|services|types)\/|global|components\/scene\/(stage|building|neighborhood)\.ts$/.test(name)) continue;
    const source = readFileSync(file, 'utf8');
    const add = (raw?: string) => {
      const text = raw && clean(raw);
      if (text && /[A-Za-z]{2}/.test(text) && (/^[A-Z#(,{]/.test(text) || / /.test(text)) && !/^https?:|^[A-Z_]+$|^\/|=>|className/.test(text)) found.set(text, name);
    };
    for (const m of source.matchAll(/\bt\(/g)) for (const q of argumentsAt(source, m.index + 1).matchAll(QUOTED)) add(q[1] ?? q[2]);
    for (const m of source.matchAll(PROPS)) add(m[1] ?? m[2]);
    for (const m of source.matchAll(/noun[=:]\s*["']([^"']+)["']/g)) found.set(m[1], name);
    if (/^(schemas|lib\/constants|lib\/axios)/.test(name)) for (const q of source.matchAll(QUOTED)) if (/[a-z]/.test(q[1] ?? q[2]) && / |^[A-Z]/.test(q[1] ?? q[2])) add(q[1] ?? q[2]);
  }
  return found;
}
