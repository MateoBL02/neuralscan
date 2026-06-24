/**
 * Tokenización en múltiples capas.
 *
 * Implementa, de forma simplificada pero fiel al concepto, las cuatro
 * estrategias que se enseñan en los Módulos 2 y 3:
 *   1. Por palabras (word-level)
 *   2. Por subpalabras (heurística silábica)
 *   3. BPE (Byte-Pair Encoding) — fusión iterativa de pares frecuentes
 *   4. Transformer — asignación de IDs enteros de "vocabulario"
 */

import type { Token, TokenKind, TokenizationLayers, SubToken } from './types'
import { hashString } from './util'

const PUNCT_RE = /[.,;:!¡¿?'"()\[\]{}…—–\-«»]/
const NUMBER_RE = /^\d+([.,]\d+)?$/

/** Clasifica un fragmento en su categoría léxica. */
function classify(text: string): TokenKind {
  if (/^\s+$/.test(text)) return 'space'
  if (PUNCT_RE.test(text) && text.length === 1) return 'punct'
  if (NUMBER_RE.test(text)) return 'number'
  return 'word'
}

/**
 * Tokenización principal que conserva palabras, números y puntuación
 * como tokens separados (similar a un pre-tokenizer real). Ignora espacios
 * en la secuencia final pero los usa para separar.
 */
export function tokenize(text: string): Token[] {
  const raw = text.match(/[\p{L}\p{M}]+|\d+([.,]\d+)?|[^\s\p{L}\d]/gu) ?? []
  return raw.map((t, i) => ({
    text: t,
    index: i,
    kind: classify(t),
    id: 1000 + (hashString(t.toLowerCase()) % 49000), // ID estilo vocabulario [1000, 50000)
  }))
}

/** Devuelve sólo los tokens de tipo palabra (en minúsculas opcionalmente). */
export function words(text: string, lower = false): string[] {
  const w = text.match(/[\p{L}\p{M}]+/gu) ?? []
  return lower ? w.map((x) => x.toLowerCase()) : w
}

/** Divide en oraciones por puntuación terminal. */
export function sentences(text: string): string[] {
  return text
    .split(/(?<=[.!?…])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

/* --------------------------------------------------------------------- *
 *  Capa 2 — Subpalabras (heurística silábica en español)
 * --------------------------------------------------------------------- */

const VOWELS = 'aeiouáéíóúüy'

/** Parte una palabra en pseudo-sílabas (aproximación CV / CVC). */
export function splitSyllables(word: string): string[] {
  const w = word.toLowerCase()
  if (w.length <= 2) return [word]
  const chunks: string[] = []
  let current = ''
  for (let i = 0; i < w.length; i++) {
    current += word[i]
    const isVowel = VOWELS.includes(w[i])
    const nextIsVowel = i + 1 < w.length && VOWELS.includes(w[i + 1])
    // Corta tras una vocal cuando la siguiente es consonante seguida de vocal
    if (isVowel && i + 2 < w.length && !nextIsVowel && VOWELS.includes(w[i + 2])) {
      chunks.push(current)
      current = ''
    }
  }
  if (current) chunks.push(current)
  return chunks.length ? chunks : [word]
}

/* --------------------------------------------------------------------- *
 *  Capa 3 — BPE simplificado (Byte-Pair Encoding)
 * --------------------------------------------------------------------- */

/**
 * BPE didáctico: parte de caracteres y fusiona los pares de símbolos
 * adyacentes más frecuentes durante un número fijo de iter. Devuelve los
 * segmentos resultantes por palabra.
 */
export function bpeEncode(wordList: string[], merges = 12): SubToken[] {
  // Representa cada palabra como lista de símbolos (caracteres al inicio)
  const corpus = wordList.map((w) => w.toLowerCase().split(''))

  for (let m = 0; m < merges; m++) {
    const pairCounts = new Map<string, number>()
    for (const symbols of corpus) {
      for (let i = 0; i < symbols.length - 1; i++) {
        const key = symbols[i] + '' + symbols[i + 1]
        pairCounts.set(key, (pairCounts.get(key) ?? 0) + 1)
      }
    }
    if (!pairCounts.size) break
    // Par más frecuente
    let best = ''
    let bestCount = 1
    for (const [k, c] of pairCounts) {
      if (c > bestCount) {
        bestCount = c
        best = k
      }
    }
    if (!best) break
    const [a, b] = best.split('')
    // Fusiona el par en todo el corpus
    for (const symbols of corpus) {
      for (let i = 0; i < symbols.length - 1; i++) {
        if (symbols[i] === a && symbols[i + 1] === b) {
          symbols.splice(i, 2, a + b)
        }
      }
    }
  }

  const out: SubToken[] = []
  corpus.forEach((symbols, parent) => {
    symbols.forEach((s) => out.push({ text: s, parent }))
  })
  return out
}

/* --------------------------------------------------------------------- *
 *  Orquestador de capas
 * --------------------------------------------------------------------- */

export function buildLayers(text: string): TokenizationLayers {
  const wordTokens = words(text)

  const subwords: SubToken[] = []
  wordTokens.forEach((w, parent) => {
    splitSyllables(w).forEach((s) => subwords.push({ text: s, parent }))
  })

  const bpe = bpeEncode(wordTokens, 14)

  const transformer = wordTokens.map((w) => ({
    text: w,
    id: 1000 + (hashString(w.toLowerCase()) % 49000),
  }))

  return { words: wordTokens, subwords, bpe, transformer }
}
