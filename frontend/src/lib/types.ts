/**
 * Tipos compartidos por todo el motor de análisis.
 * Todo el pipeline (tokenización → embeddings → atención → clasificación)
 * produce objetos fuertemente tipados que los componentes visualizan.
 */

export type TokenKind = 'word' | 'punct' | 'space' | 'number'

export interface Token {
  /** Texto literal del token */
  text: string
  /** Índice dentro de la secuencia */
  index: number
  /** Categoría léxica básica */
  kind: TokenKind
  /** ID entero estilo vocabulario Transformer (determinista) */
  id: number
}

export interface SubToken {
  text: string
  /** índice del token padre (palabra original) */
  parent: number
}

export interface TokenizationLayers {
  words: string[]
  subwords: SubToken[]
  bpe: SubToken[]
  transformer: { text: string; id: number }[]
}

export interface BasicStats {
  characters: number
  charactersNoSpaces: number
  words: number
  uniqueWords: number
  sentences: number
  tokens: number
  /** Densidad léxica = palabras de contenido / total (aprox.) */
  lexicalDensity: number
  /** Type-Token Ratio = palabras únicas / total */
  typeTokenRatio: number
  avgSentenceLength: number
  avgWordLength: number
  /** Desviación estándar de longitud de oraciones (burstiness humano) */
  sentenceLengthStd: number
}

export interface LinguisticStats extends BasicStats {
  /** Entropía de Shannon (bits) sobre la distribución de palabras */
  entropy: number
  /** Entropía normalizada 0..1 */
  normalizedEntropy: number
  /** Complejidad lingüística compuesta 0..100 */
  complexity: number
  /** Proporción de palabras repetidas */
  repetitionRate: number
  wordFrequencies: { word: string; count: number; freq: number }[]
  bigrams: { gram: string; count: number }[]
  trigrams: { gram: string; count: number }[]
}

export interface DetectionFactor {
  /** Nombre legible del factor */
  label: string
  /** Clave técnica */
  key: string
  /** Valor medido del texto */
  value: number
  /** Texto formateado del valor */
  display: string
  /**
   * Contribución firmada hacia "IA".
   * > 0 empuja hacia IA, < 0 empuja hacia humano.
   */
  contribution: number
  /** Dirección hacia la que apunta este factor */
  direction: 'ai' | 'human'
  /** Explicación en lenguaje natural */
  explanation: string
}

export interface DetectionResult {
  /** Probabilidad de IA en 0..100 */
  aiProbability: number
  /** Probabilidad humana en 0..100 */
  humanProbability: number
  /** Confianza del modelo 0..100 */
  confidence: number
  /** Etiqueta final */
  label: 'IA' | 'Humano' | 'Incierto'
  /** Mensaje de resultado legible */
  verdict: string
  factors: DetectionFactor[]
  /** Explicación generada en lenguaje natural */
  explanation: string
}

export interface EmbeddingData {
  tokens: string[]
  /** Matriz [nTokens][dim] */
  matrix: number[][]
  dim: number
  /** Proyección PCA 2D [nTokens][2] */
  projection2d: { x: number; y: number; token: string }[]
  /** Varianza explicada por los 2 componentes principales */
  explainedVariance: [number, number]
}

export interface AttentionData {
  tokens: string[]
  /** Matriz de atención [query][key], filas suman 1 */
  matrix: number[][]
  /** Número de cabezas simuladas */
  heads: number
  /** Matrices por cabeza [head][query][key] */
  perHead: number[][][]
}

export interface ComparisonMetric {
  metric: string
  current: number
  human: number
  ai: number
  /** Valor normalizado 0..100 para gráfico radar */
  normalizedCurrent: number
  normalizedHuman: number
  normalizedAi: number
}

export interface AnalysisResult {
  text: string
  tokens: Token[]
  layers: TokenizationLayers
  stats: LinguisticStats
  detection: DetectionResult
  embeddings: EmbeddingData
  attention: AttentionData
  comparison: ComparisonMetric[]
  /** Marca de tiempo del análisis (ms) */
  computedAt: number
}
