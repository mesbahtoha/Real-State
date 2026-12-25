import { expect, it } from 'vitest';
import { parseFacing } from '@/lib/facing';

const degrees = (text?: string | null) => {
  const r = parseFacing(text);
  return r === null ? null : Math.round((r * 180) / Math.PI);
};

it.each([
  ['North', 0], ['north-east', 45], ['NE', 45], ['East facing', 90], ['South East', 135], ['SE', 135],
  ['S', 180], ['south-west', 225], ['West', 270], ['NW', 315],
])('%s is %i degrees', (text, deg) => expect(degrees(text)).toBe(deg));

it.each([null, undefined, '', 'Lake side', 'Road'])('%s has no direction', (text) => expect(degrees(text)).toBeNull());
