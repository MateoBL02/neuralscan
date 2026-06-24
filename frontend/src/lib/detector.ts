/**
 * Clasificador IA vs Humano (Módulo 1) + base de Explicabilidad (Módulo 7).
 *
 * NO es un modelo entrenado de caja negra: es un modelo lineal interpretable
 * (estilo regresión logística) sobre rasgos lingüísticos legibles. Cada rasgo
 * aporta una contribución FIRMADA al logit final, lo que permite explicar
 * exactamente por qué el texto se clasificó como IA o humano.
 *
 * IMPORTANTE (didáctico): la detección de texto IA es PROBABILÍSTICA y falible.
 * Modelos reales y heurísticas como esta pueden equivocarse. Los resultados
 * son orientativos, nunca una prueba definitiva.
 */

import type { DetectionResult, DetectionFactor, LinguisticStats } from './types'
import { clamp, mapRange, round } from './util'
import { words, sentences } from './tokenize'

/** Conectores y muletillas típicas de redacción generada por IA. */
const AI_MARKERS = [
  'además', 'sin embargo', 'por lo tanto', 'en conclusión', 'es importante destacar',
  'cabe destacar', 'en resumen', 'por otro lado', 'en primer lugar', 'asimismo',
  'de igual manera', 'en este sentido', 'es fundamental', 'desempeña un papel',
  'juega un papel', 'en el mundo actual', 'en la actualidad', 'es esencial',
  'vale la pena', 'en última instancia', 'no obstante', 'en definitiva',
]

/** Marcadores coloquiales / informales propios de escritura humana espontánea. */
const HUMAN_MARKERS = [
  'jaja', 'jeje', 'jaj', 'xd', 'o sea', 'la verdad', 'tipo', 'onda', 'posta',
  'che', 'wey', 'güey', 'tío', 'vale', 'pues', 'bueno', 'nada', 'en plan',
  'la neta', 'chido', 'uff', 'obvio', 'porfa', 'igual', 'rollo', 'flipante',
  'mmm', 'eh', 'ósea', 'pa', 'q', 'xq', 'porq', 'tmb',
]

function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x))
}

function countOccurrences(haystack: string, needles: string[]): number {
  let n = 0
  for (const needle of needles) {
    const re = new RegExp(`(^|\\W)${needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\W|$)`, 'gi')
    const matches = haystack.match(re)
    if (matches) n += matches.length
  }
  return n
}

/**
 * Construye la lista de factores con su contribución firmada hacia "IA".
 * Contribución > 0 ⇒ empuja a IA; < 0 ⇒ empuja a humano.
 */
function buildFactors(text: string, stats: LinguisticStats): DetectionFactor[] {
  const lower = text.toLowerCase()
  const wordCount = Math.max(stats.words, 1)

  // --- Rasgos derivados ---
  const cv = stats.avgSentenceLength > 0 ? stats.sentenceLengthStd / stats.avgSentenceLength : 0 // burstiness
  const aiMarkers = countOccurrences(lower, AI_MARKERS)
  const humanMarkers = countOccurrences(lower, HUMAN_MARKERS)
  const aiPer100 = (aiMarkers / wordCount) * 100
  const humanPer100 = (humanMarkers / wordCount) * 100

  // Signos de informalidad humana
  const exclam = (text.match(/[!?¡¿]{2,}|\.{3,}/g) || []).length
  const emojis = (text.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu) || []).length
  const lowercaseStarts = sentences(text).filter((s) => /^[a-záéíóúñ]/.test(s)).length
  const informalScore = exclam + emojis + lowercaseStarts

  // Puntuación: variedad de signos usados
  const punctSet = new Set((text.match(/[.,;:!?¡¿"'()\-—…]/g) || []))
  const punctVariety = punctSet.size

  // --- Factores firmados ---
  const factors: DetectionFactor[] = []

  // 1. Baja "ráfaga" (burstiness): humanos varían mucho la longitud de oración.
  {
    const aiNess = clamp(1 - cv / 0.65) // cv bajo ⇒ IA
    const c = mapRange(aiNess, 0, 1, -0.9, 1.7)
    factors.push({
      key: 'burstiness',
      label: 'Variabilidad en longitud de oración',
      value: round(cv, 2),
      display: `CV ${round(cv, 2)}`,
      contribution: c,
      direction: c >= 0 ? 'ai' : 'human',
      explanation:
        c >= 0
          ? 'Las oraciones tienen longitudes muy uniformes, patrón frecuente en texto generado.'
          : 'Las oraciones varían bastante de longitud, típico de escritura humana espontánea.',
    })
  }

  // 2. Repetición de vocabulario.
  {
    const aiNess = clamp(stats.repetitionRate / 0.35)
    const c = mapRange(aiNess, 0, 1, -0.3, 1.3)
    factors.push({
      key: 'repetition',
      label: 'Repetición de vocabulario',
      value: round(stats.repetitionRate * 100, 1),
      display: `${round(stats.repetitionRate * 100, 1)}%`,
      contribution: c,
      direction: c >= 0 ? 'ai' : 'human',
      explanation:
        c >= 0
          ? 'Reutiliza muchas palabras, lo que sugiere estructuras repetitivas.'
          : 'Vocabulario variado, con poca repetición de términos.',
    })
  }

  // 3. Diversidad léxica (TTR).
  {
    const aiNess = clamp(1 - mapRange(stats.typeTokenRatio, 0.35, 0.85, 0, 1))
    const c = mapRange(aiNess, 0, 1, -0.8, 0.9)
    factors.push({
      key: 'diversity',
      label: 'Diversidad léxica (TTR)',
      value: round(stats.typeTokenRatio, 2),
      display: round(stats.typeTokenRatio, 2).toString(),
      contribution: c,
      direction: c >= 0 ? 'ai' : 'human',
      explanation:
        c >= 0
          ? 'Diversidad léxica moderada/baja, coherente con generación automática.'
          : 'Alta diversidad léxica, señal habitual de redacción humana.',
    })
  }

  // 4. Entropía normalizada.
  {
    const aiNess = clamp(1 - mapRange(stats.normalizedEntropy, 0.6, 0.98, 0, 1))
    const c = mapRange(aiNess, 0, 1, -0.5, 0.8)
    factors.push({
      key: 'entropy',
      label: 'Entropía del texto',
      value: round(stats.entropy, 2),
      display: `${round(stats.entropy, 2)} bits`,
      contribution: c,
      direction: c >= 0 ? 'ai' : 'human',
      explanation:
        c >= 0
          ? 'Distribución de palabras predecible (baja entropía relativa).'
          : 'Distribución de palabras rica e impredecible (alta entropía).',
    })
  }

  // 5. Conectores típicos de IA.
  {
    const aiNess = clamp(aiPer100 / 2.5)
    const c = mapRange(aiNess, 0, 1, -0.1, 1.6)
    factors.push({
      key: 'ai_markers',
      label: 'Conectores formales tipo IA',
      value: aiMarkers,
      display: `${aiMarkers} (${round(aiPer100, 1)}/100)`,
      contribution: c,
      direction: c >= 0 ? 'ai' : 'human',
      explanation:
        aiMarkers > 0
          ? `Usa ${aiMarkers} conector(es) de relleno frecuentes en texto IA («además», «sin embargo», «es importante destacar»…).`
          : 'No abusa de conectores formales de relleno.',
    })
  }

  // 6. Marcadores coloquiales humanos.
  {
    const humanNess = clamp(humanPer100 / 1.5)
    const c = -mapRange(humanNess, 0, 1, 0, 1.8) // siempre empuja a humano
    factors.push({
      key: 'colloquial',
      label: 'Expresiones coloquiales',
      value: humanMarkers,
      display: `${humanMarkers}`,
      contribution: c,
      direction: 'human',
      explanation:
        humanMarkers > 0
          ? `Contiene ${humanMarkers} expresión(es) coloquial(es) o muletillas («o sea», «la verdad», «jaja»…), señal fuerte de escritura humana.`
          : 'No se detectan expresiones coloquiales informales.',
    })
  }

  // 7. Informalidad / errores humanos (puntuación enfática, emojis, minúsculas).
  {
    const humanNess = clamp(informalScore / 3)
    const c = -mapRange(humanNess, 0, 1, 0, 1.4)
    factors.push({
      key: 'informality',
      label: 'Marcas de informalidad / errores',
      value: informalScore,
      display: `${informalScore}`,
      contribution: c,
      direction: 'human',
      explanation:
        informalScore > 0
          ? 'Presenta puntuación enfática, emojis o inicios en minúscula, propios de escritura humana espontánea.'
          : 'Puntuación y mayúsculas perfectamente regulares (más propio de IA).',
    })
  }

  // 8. Perfección de la puntuación.
  {
    const aiNess = clamp(mapRange(punctVariety, 2, 7, 0, 1)) * (informalScore === 0 ? 1 : 0.4)
    const c = mapRange(aiNess, 0, 1, -0.2, 0.6)
    factors.push({
      key: 'punctuation',
      label: 'Pulcritud de la puntuación',
      value: punctVariety,
      display: `${punctVariety} signos`,
      contribution: c,
      direction: c >= 0 ? 'ai' : 'human',
      explanation:
        c >= 0
          ? 'Puntuación variada y bien colocada, sin errores: estilo muy pulido.'
          : 'Puntuación irregular o limitada, más natural en humanos.',
    })
  }

  return factors
}

export function detect(text: string, stats: LinguisticStats): DetectionResult {
  const factors = buildFactors(text, stats)

  // Logit = sesgo + suma de contribuciones. Sesgo ligeramente humano.
  const bias = -0.25
  const logit = bias + factors.reduce((s, f) => s + f.contribution, 0)
  const aiP = sigmoid(logit)

  const aiProbability = round(aiP * 100, 1)
  const humanProbability = round((1 - aiP) * 100, 1)

  // Confianza: depende de la distancia a 0.5 y de la cantidad de evidencia (palabras).
  const margin = Math.abs(aiP - 0.5) * 2 // 0..1
  const evidence = clamp(mapRange(stats.words, 8, 120, 0.3, 1)) // textos cortos ⇒ menos confianza
  const confidence = round(clamp(margin * 0.7 + evidence * 0.3) * 49 + 50, 0) // 50..99

  let label: DetectionResult['label']
  let verdict: string
  if (aiProbability >= 65) {
    label = 'IA'
    verdict = 'Probablemente generado por IA'
  } else if (aiProbability <= 40) {
    label = 'Humano'
    verdict = 'Probablemente escrito por un humano'
  } else {
    label = 'Incierto'
    verdict = 'Resultado incierto — señales mixtas'
  }

  const explanation = buildExplanation(label, aiProbability, factors, stats)

  return {
    aiProbability,
    humanProbability,
    confidence,
    label,
    verdict,
    factors,
    explanation,
  }
}

/** Genera una explicación en lenguaje natural a partir de los factores. */
function buildExplanation(
  label: DetectionResult['label'],
  aiProb: number,
  factors: DetectionFactor[],
  stats: LinguisticStats,
): string {
  const sorted = [...factors].sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution))
  const top = sorted.slice(0, 3)

  const subject =
    label === 'IA'
      ? `El modelo estima un ${aiProb}% de probabilidad de que el texto sea generado por IA`
      : label === 'Humano'
        ? `El modelo estima un ${round(100 - aiProb, 1)}% de probabilidad de que el texto sea humano`
        : `El modelo no encuentra evidencia concluyente (${aiProb}% IA)`

  const drivers = top
    .map((f) => {
      const dir = f.contribution >= 0 ? 'hacia IA' : 'hacia humano'
      return `«${f.label}» (${f.display}, empuja ${dir})`
    })
    .join(', ')

  const tail =
    stats.words < 15
      ? ' Atención: el texto es muy corto, por lo que la fiabilidad es limitada.'
      : ''

  return (
    `${subject}. Los factores más influyentes fueron: ${drivers}. ` +
    `Recuerda que la detección es probabilística y puede equivocarse.${tail}`
  )
}
