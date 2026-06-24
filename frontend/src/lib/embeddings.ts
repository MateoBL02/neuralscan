/**
 * Embeddings deterministas (Módulo 4).
 *
 * Convierte cada token en un vector denso. En un modelo real esto lo hace una
 * capa Embedding entrenada; aquí derivamos el vector de un hash estable del
 * token para que sea reproducible y didáctico. Tokens parecidos
 * (mismo prefijo / longitud) acaban con vectores correlacionados, lo que hace
 * que la proyección PCA muestre agrupaciones interpretables.
 */

import type { EmbeddingData } from './types'
import { hashString, seededRandom } from './util'
import { pca2d } from './pca'

const DEFAULT_DIM = 16

/** Genera un vector de embedding determinista para un token. */
export function embedToken(token: string, dim = DEFAULT_DIM): number[] {
  const base = token.toLowerCase()
  const seed = hashString(base)
  const rand = seededRandom(seed)
  const vec: number[] = []

  // Señales semánticas suaves: longitud y primera letra modulan el vector,
  // de modo que tokens similares quedan cerca en el espacio.
  const lenSignal = Math.tanh((base.length - 5) / 5)
  const firstChar = base.charCodeAt(0) || 97
  const charSignal = Math.sin(firstChar)

  for (let i = 0; i < dim; i++) {
    const r = rand() * 2 - 1 // [-1, 1]
    const mod = i % 4 === 0 ? lenSignal : i % 4 === 1 ? charSignal : 0
    vec.push(Math.round((r * 0.8 + mod * 0.4) * 1000) / 1000)
  }
  return vec
}

export function buildEmbeddings(tokens: string[], dim = DEFAULT_DIM): EmbeddingData {
  // Deduplica preservando orden para una visualización más limpia
  const seen = new Set<string>()
  const unique: string[] = []
  for (const t of tokens) {
    const key = t.toLowerCase()
    if (!seen.has(key)) {
      seen.add(key)
      unique.push(t)
    }
  }
  const useTokens = unique.slice(0, 40) // límite razonable para la matriz/heatmap

  const matrix = useTokens.map((t) => embedToken(t, dim))

  const { points, explainedVariance } = pca2d(matrix)
  const projection2d = points.map((p, i) => ({ x: p.x, y: p.y, token: useTokens[i] }))

  return {
    tokens: useTokens,
    matrix,
    dim,
    projection2d,
    explainedVariance,
  }
}
