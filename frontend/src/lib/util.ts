/**
 * Utilidades numéricas deterministas.
 *
 * Para que la app sea reproducible y didáctica, los "embeddings" y la
 * "atención" no son aleatorios: derivan de un hash estable de cada token.
 * Así el mismo texto siempre produce la misma visualización, lo que ayuda
 * a explicar el concepto sin la opacidad de un modelo real.
 */

/** Hash entero estable (FNV-1a de 32 bits) sobre una cadena. */
export function hashString(str: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/** Generador pseudoaleatorio mulberry32 con semilla (determinista). */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Softmax numéricamente estable. */
export function softmax(arr: number[]): number[] {
  if (arr.length === 0) return []
  const max = Math.max(...arr)
  const exps = arr.map((v) => Math.exp(v - max))
  const sum = exps.reduce((a, b) => a + b, 0) || 1
  return exps.map((v) => v / sum)
}

/** Clampa un valor entre min y max. */
export function clamp(v: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, v))
}

/** Mapea linealmente un valor de un rango a otro. */
export function mapRange(v: number, inMin: number, inMax: number, outMin: number, outMax: number): number {
  if (inMax === inMin) return outMin
  const t = (v - inMin) / (inMax - inMin)
  return outMin + clamp(t) * (outMax - outMin)
}

/** Media aritmética. */
export function mean(arr: number[]): number {
  if (!arr.length) return 0
  return arr.reduce((a, b) => a + b, 0) / arr.length
}

/** Desviación estándar poblacional. */
export function std(arr: number[]): number {
  if (arr.length < 2) return 0
  const m = mean(arr)
  const variance = arr.reduce((a, b) => a + (b - m) ** 2, 0) / arr.length
  return Math.sqrt(variance)
}

/** Producto punto. */
export function dot(a: number[], b: number[]): number {
  let s = 0
  for (let i = 0; i < a.length; i++) s += a[i] * b[i]
  return s
}

/** Norma euclídea. */
export function norm(a: number[]): number {
  return Math.sqrt(dot(a, a))
}

/** Similitud coseno entre dos vectores. */
export function cosineSimilarity(a: number[], b: number[]): number {
  const na = norm(a)
  const nb = norm(b)
  if (na === 0 || nb === 0) return 0
  return dot(a, b) / (na * nb)
}

/** Redondea a n decimales. */
export function round(v: number, decimals = 2): number {
  const f = 10 ** decimals
  return Math.round(v * f) / f
}
