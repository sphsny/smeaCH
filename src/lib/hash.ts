/** FNV-1a, 32 bit. Deterministic and good enough for IDs and placeholder art. */
export function fnv1a(input: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/** 8-character base36 digest, padded. */
export function shortHash(input: string): string {
  const a = fnv1a(input)
  const b = fnv1a(input + '\u0000salt')
  return (a.toString(36) + b.toString(36)).slice(0, 8).padEnd(8, '0')
}
