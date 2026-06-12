const FIRST = ['Ada', 'Lin', 'Grace', 'Alan', 'Hedy', 'Ken', 'Margaret', 'Tim', 'Joan', 'Dennis'];
const LAST = ['Lovelace', 'Torvalds', 'Hopper', 'Turing', 'Lamarr', 'Thompson', 'Hamilton', 'Berners'];
const CITIES = ['London', 'Paris', 'Tokyo', 'Berlin', 'Austin', 'Oslo', 'Toronto'];
const WORDS = ['lorem', 'ipsum', 'dolor', 'data', 'node', 'json', 'vector', 'matrix', 'cloud'];

const rand = (n: number) => Math.floor(Math.random() * n);
const pick = <T>(a: T[]): T => a[rand(a.length)];

const GENERATORS: Record<string, () => unknown> = {
  firstName: () => pick(FIRST),
  lastName: () => pick(LAST),
  fullName: () => `${pick(FIRST)} ${pick(LAST)}`,
  email: () => `${pick(FIRST).toLowerCase()}.${pick(LAST).toLowerCase()}@example.com`,
  uuid: () => crypto.randomUUID(),
  int: () => rand(1000),
  float: () => Math.round(Math.random() * 10000) / 100,
  bool: () => Math.random() < 0.5,
  date: () => new Date(Date.UTC(2020 + rand(6), rand(12), 1 + rand(28))).toISOString().slice(0, 10),
  city: () => pick(CITIES),
  word: () => pick(WORDS),
  sentence: () => Array.from({ length: 4 + rand(5) }, () => pick(WORDS)).join(' '),
  phone: () => `+1-555-${100 + rand(900)}-${1000 + rand(9000)}`,
};

export const MOCK_TYPES = Object.keys(GENERATORS);

export const DEFAULT_MOCK_SPEC =
  '{\n  "id": "uuid",\n  "name": "fullName",\n  "email": "email",\n  "age": "int",\n  "city": "city",\n  "active": "bool"\n}';

function fill(template: unknown): unknown {
  if (typeof template === 'string') {
    const gen = GENERATORS[template];
    return gen ? gen() : template;
  }
  if (Array.isArray(template)) return template.map(fill);
  if (template && typeof template === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(template)) out[k] = fill(v);
    return out;
  }
  return template;
}

/** Generates `count` records from a template spec (leaf strings are type tokens). */
export function generateMock(specJson: string, count: number): string {
  const template = JSON.parse(specJson);
  const n = Math.max(1, Math.min(Math.floor(count) || 1, 1000));
  const records = Array.from({ length: n }, () => fill(template));
  return JSON.stringify(n === 1 ? records[0] : records, null, 2);
}
