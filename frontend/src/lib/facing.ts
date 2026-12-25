/** Reads directions such as "South", "south-east" or "SE facing". */
export function parseFacing(text?: string | null): number | null {
  if (!text) return null;
  const t = text.toLowerCase();
  const has = (word: string, letter: string) => t.includes(word) || new RegExp(`\\b(${letter}[ew]?|[ns]?${letter})\\b`).test(t);
  const y = has('north', 'n') ? 1 : has('south', 's') ? -1 : 0;
  const x = has('east', 'e') ? 1 : has('west', 'w') ? -1 : 0;
  return x || y ? (Math.atan2(x, y) + Math.PI * 2) % (Math.PI * 2) : null;
}
