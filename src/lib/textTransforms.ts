/** Splits an identifier/phrase into lowercase words across camel/snake/kebab/space boundaries. */
export function words(input: string): string[] {
  return input
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((w) => w.toLowerCase());
}

const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);

export const toCamel = (s: string) => words(s).map((w, i) => (i ? cap(w) : w)).join('');
export const toPascal = (s: string) => words(s).map(cap).join('');
export const toSnake = (s: string) => words(s).join('_');
export const toKebab = (s: string) => words(s).join('-');
export const toConstant = (s: string) => words(s).join('_').toUpperCase();
export const toTitle = (s: string) => words(s).map(cap).join(' ');
export const toSlug = (s: string) => words(s).join('-');
export const toUpper = (s: string) => s.toUpperCase();
export const toLower = (s: string) => s.toLowerCase();

export const TEXT_TRANSFORMS: Array<{ label: string; fn: (s: string) => string }> = [
  { label: 'camelCase', fn: toCamel },
  { label: 'PascalCase', fn: toPascal },
  { label: 'snake_case', fn: toSnake },
  { label: 'kebab-case', fn: toKebab },
  { label: 'CONSTANT_CASE', fn: toConstant },
  { label: 'Title Case', fn: toTitle },
  { label: 'slug', fn: toSlug },
  { label: 'UPPERCASE', fn: toUpper },
  { label: 'lowercase', fn: toLower },
];
