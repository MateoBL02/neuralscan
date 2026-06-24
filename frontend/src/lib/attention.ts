/**
 * Mecanismo de auto-atención simplificado (Módulo 6).
 *
 * Calcula una matriz de atención al estilo "scaled dot-product attention":
 *   scores = Q·Kᵀ / √d   →   softmax por fila   →   pesos de atención.
 *
 * Como no tenemos pesos entrenados, usamos los embeddings deterministas como
 * Q y K (más una pequeña preferencia posicional y por mismo token). El
 * resultado es una matriz fila-estocástica donde cada token "presta atención"
 * a los demás de forma reproducible e interpretable.
 */

import type { AttentionData } from './types'
import { embedToken } from './embeddings'
import { softmax, dot, seededRandom, hashString } from './util'

const DIM = 16

function buildHeadMatrix(tokens: string[], head: number): number[][] {
  const n = tokens.length
  // Cada cabeza usa una proyección lineal distinta (determinista) de los embeddings
  const rand = seededRandom(hashString('head' + head))
  const proj = Array.from({ length: DIM }, () => rand() * 2 - 1)

  const vecs = tokens.map((t) => {
    const e = embedToken(t, DIM)
    // "rota" el embedding con la proyección de la cabeza
    return e.map((x, i) => x * proj[i])
  })

  const scale = Math.sqrt(DIM)
  const matrix: number[][] = []
  for (let i = 0; i < n; i++) {
    const scores: number[] = []
    for (let j = 0; j < n; j++) {
      let s = dot(vecs[i], vecs[j]) / scale
      if (i === j) s += 0.6 // ligera auto-atención
      if (tokens[i].toLowerCase() === tokens[j].toLowerCase() && i !== j) s += 0.8 // mismo token
      s += Math.max(0, 0.4 - Math.abs(i - j) * 0.08) // preferencia local (posición)
      scores.push(s)
    }
    matrix.push(softmax(scores))
  }
  return matrix
}

export function buildAttention(tokens: string[], heads = 4): AttentionData {
  const useTokens = tokens.slice(0, 24) // límite para una matriz legible
  const perHead: number[][][] = []
  for (let h = 0; h < heads; h++) {
    perHead.push(buildHeadMatrix(useTokens, h))
  }

  // Matriz promedio (lo que se muestra por defecto)
  const n = useTokens.length
  const matrix: number[][] = Array.from({ length: n }, () => new Array(n).fill(0))
  for (let h = 0; h < heads; h++) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        matrix[i][j] += perHead[h][i][j] / heads
      }
    }
  }

  return { tokens: useTokens, matrix, heads, perHead }
}
