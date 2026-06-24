/**
 * Estadísticas lingüísticas (Módulos 2 y 8).
 *
 * Calcula métricas clásicas de análisis de texto: diversidad léxica,
 * entropía de Shannon, n-gramas, longitud de oraciones, complejidad, etc.
 * Estas métricas alimentan tanto el dashboard de estadísticas como el
 * clasificador IA/Humano.
 */

import type { LinguisticStats } from './types'
import { words, sentences, tokenize } from './tokenize'
import { mean, std, clamp } from './util'

/** Palabras funcionales frecuentes en español (para densidad léxica). */
const STOPWORDS = new Set([
  'el','la','los','las','un','una','unos','unas','de','del','a','al','y','o','u','e',
  'que','en','con','por','para','se','su','sus','lo','le','les','me','te','nos','os',
  'es','son','fue','ser','estar','este','esta','estos','estas','ese','esa','eso',
  'como','más','pero','sus','si','no','ya','muy','también','sin','sobre','entre',
  'cuando','donde','porque','desde','hasta','mientras','aunque','cada','todo','toda',
])

function shannonEntropy(counts: number[], total: number): number {
  if (total === 0) return 0
  let h = 0
  for (const c of counts) {
    if (c > 0) {
      const p = c / total
      h -= p * Math.log2(p)
    }
  }
  return h
}

function ngrams(tokens: string[], n: number): { gram: string; count: number }[] {
  const map = new Map<string, number>()
  for (let i = 0; i <= tokens.length - n; i++) {
    const g = tokens.slice(i, i + n).join(' ')
    map.set(g, (map.get(g) ?? 0) + 1)
  }
  return [...map.entries()]
    .map(([gram, count]) => ({ gram, count }))
    .sort((a, b) => b.count - a.count)
}

export function computeStats(text: string): LinguisticStats {
  const wordList = words(text)
  const lowerWords = wordList.map((w) => w.toLowerCase())
  const sentenceList = sentences(text)
  const tokens = tokenize(text)

  const characters = text.length
  const charactersNoSpaces = text.replace(/\s/g, '').length
  const wordCount = wordList.length
  const uniqueSet = new Set(lowerWords)
  const uniqueWords = uniqueSet.size

  // Frecuencias de palabra
  const freqMap = new Map<string, number>()
  for (const w of lowerWords) freqMap.set(w, (freqMap.get(w) ?? 0) + 1)
  const wordFrequencies = [...freqMap.entries()]
    .map(([word, count]) => ({ word, count, freq: wordCount ? count / wordCount : 0 }))
    .sort((a, b) => b.count - a.count)

  // Entropía
  const entropy = shannonEntropy([...freqMap.values()], wordCount)
  const maxEntropy = uniqueWords > 1 ? Math.log2(uniqueWords) : 1
  const normalizedEntropy = clamp(entropy / maxEntropy)

  // Longitudes de oración (en palabras)
  const sentLengths = sentenceList.map((s) => words(s).length).filter((n) => n > 0)
  const avgSentenceLength = mean(sentLengths)
  const sentenceLengthStd = std(sentLengths)

  const avgWordLength = wordCount ? mean(wordList.map((w) => w.length)) : 0

  // Densidad léxica: proporción de palabras de contenido
  const contentWords = lowerWords.filter((w) => !STOPWORDS.has(w))
  const lexicalDensity = wordCount ? contentWords.length / wordCount : 0
  const typeTokenRatio = wordCount ? uniqueWords / wordCount : 0

  // Tasa de repetición: 1 - TTR ponderado
  const repeated = wordCount - uniqueWords
  const repetitionRate = wordCount ? repeated / wordCount : 0

  // Complejidad compuesta (0..100): combina longitud de oración, longitud de
  // palabra, diversidad y entropía normalizada.
  const complexity = clamp(
    0.3 * clamp(avgSentenceLength / 30) +
      0.2 * clamp(avgWordLength / 8) +
      0.25 * typeTokenRatio +
      0.25 * normalizedEntropy,
  ) * 100

  const bigrams = ngrams(lowerWords, 2).slice(0, 12)
  const trigrams = ngrams(lowerWords, 3).slice(0, 10)

  return {
    characters,
    charactersNoSpaces,
    words: wordCount,
    uniqueWords,
    sentences: sentenceList.length,
    tokens: tokens.length,
    lexicalDensity,
    typeTokenRatio,
    avgSentenceLength,
    avgWordLength,
    sentenceLengthStd,
    entropy,
    normalizedEntropy,
    complexity,
    repetitionRate,
    wordFrequencies,
    bigrams,
    trigrams,
  }
}
