/**
 * Orquestador del pipeline completo (Módulo 10).
 *
 * Ejecuta, en orden, todas las etapas del análisis y devuelve un único objeto
 * `AnalysisResult` que alimenta los 10 módulos de la interfaz:
 *
 *   texto → tokenización → estadísticas → embeddings → atención →
 *   clasificación → comparación
 */

import type { AnalysisResult, ComparisonMetric } from './types'
import { tokenize, buildLayers } from './tokenize'
import { computeStats } from './stats'
import { detect } from './detector'
import { buildEmbeddings } from './embeddings'
import { buildAttention } from './attention'
import { clamp, round } from './util'

/**
 * Promedios de referencia (orientativos) para texto humano y de IA.
 * Sirven para el gráfico radar comparativo del Módulo 9.
 */
const REFERENCE = {
  ttr: { human: 0.72, ai: 0.55 },
  normalizedEntropy: { human: 0.9, ai: 0.78 },
  avgSentenceLength: { human: 17, ai: 22 },
  repetitionRate: { human: 0.12, ai: 0.28 },
  burstiness: { human: 0.62, ai: 0.32 },
  complexity: { human: 58, ai: 66 },
}

function buildComparison(stats: AnalysisResult['stats']): ComparisonMetric[] {
  const cv = stats.avgSentenceLength > 0 ? stats.sentenceLengthStd / stats.avgSentenceLength : 0

  const rows: { metric: string; current: number; ref: { human: number; ai: number }; max: number }[] = [
    { metric: 'Diversidad léxica', current: stats.typeTokenRatio, ref: REFERENCE.ttr, max: 1 },
    { metric: 'Entropía (norm.)', current: stats.normalizedEntropy, ref: REFERENCE.normalizedEntropy, max: 1 },
    { metric: 'Longitud media', current: stats.avgSentenceLength, ref: REFERENCE.avgSentenceLength, max: 35 },
    { metric: 'Repetición', current: stats.repetitionRate, ref: REFERENCE.repetitionRate, max: 0.6 },
    { metric: 'Variabilidad (burst.)', current: cv, ref: REFERENCE.burstiness, max: 1 },
    { metric: 'Complejidad', current: stats.complexity, ref: REFERENCE.complexity, max: 100 },
  ]

  return rows.map((r) => ({
    metric: r.metric,
    current: round(r.current, 2),
    human: round(r.ref.human, 2),
    ai: round(r.ref.ai, 2),
    normalizedCurrent: round(clamp(r.current / r.max) * 100, 0),
    normalizedHuman: round(clamp(r.ref.human / r.max) * 100, 0),
    normalizedAi: round(clamp(r.ref.ai / r.max) * 100, 0),
  }))
}

/** Ejecuta el análisis completo de un texto. */
export function analyze(text: string): AnalysisResult {
  const trimmed = text.trim()
  const tokens = tokenize(trimmed)
  const layers = buildLayers(trimmed)
  const stats = computeStats(trimmed)
  const detection = detect(trimmed, stats)
  const embeddings = buildEmbeddings(
    tokens.filter((t) => t.kind === 'word' || t.kind === 'number').map((t) => t.text),
  )
  const attention = buildAttention(
    tokens.filter((t) => t.kind !== 'space').map((t) => t.text),
  )
  const comparison = buildComparison(stats)

  return {
    text: trimmed,
    tokens,
    layers,
    stats,
    detection,
    embeddings,
    attention,
    comparison,
    computedAt: 0, // se sella en el hook (Date.now no disponible aquí de forma pura)
  }
}
