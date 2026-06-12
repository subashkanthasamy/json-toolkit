/** Computes a hex digest of `text` using the Web Crypto API. */
export async function hashText(algo: 'SHA-1' | 'SHA-256' | 'SHA-512', text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest(algo, data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export const HASH_ALGOS: Array<'SHA-1' | 'SHA-256' | 'SHA-512'> = ['SHA-1', 'SHA-256', 'SHA-512'];
