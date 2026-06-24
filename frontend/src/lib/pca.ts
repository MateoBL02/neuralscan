/**
 * PCA (Análisis de Componentes Principales) implementado a mano.
 *
 * Se usa para proyectar los embeddings de alta dimensión a 2D (Módulo 4).
 * Algoritmo: centrar datos → matriz de covarianza → extraer los 2 primeros
 * autovectores mediante iteración de potencias con deflación.
 */

import { mean, dot, norm } from './util'

interface PCAResult {
  points: { x: number; y: number }[]
  explainedVariance: [number, number]
}

/** Multiplica matriz cuadrada (d×d) por vector (d). */
function matVec(M: number[][], v: number[]): number[] {
  const d = v.length
  const out = new Array(d).fill(0)
  for (let i = 0; i < d; i++) {
    let s = 0
    for (let j = 0; j < d; j++) s += M[i][j] * v[j]
    out[i] = s
  }
  return out
}

function normalize(v: number[]): number[] {
  const n = norm(v) || 1
  return v.map((x) => x / n)
}

/** Mayor autovalor/autovector vía iteración de potencias. */
function powerIteration(M: number[][], iters = 100): { value: number; vector: number[] } {
  const d = M.length
  // Vector inicial determinista (no aleatorio) para reproducibilidad
  let v = normalize(new Array(d).fill(0).map((_, i) => Math.sin(i + 1) + 0.5))
  let value = 0
  for (let k = 0; k < iters; k++) {
    const Mv = matVec(M, v)
    const nv = norm(Mv)
    if (nv < 1e-12) break
    v = Mv.map((x) => x / nv)
    value = nv
  }
  // Estimación final del autovalor (cociente de Rayleigh)
  value = dot(v, matVec(M, v))
  return { value, vector: v }
}

/** Resta la componente rank-1 λ·vvᵀ de la matriz (deflación). */
function deflate(M: number[][], value: number, vector: number[]): number[][] {
  const d = M.length
  return M.map((row, i) => row.map((x, j) => x - value * vector[i] * vector[j]))
}

export function pca2d(data: number[][]): PCAResult {
  const n = data.length
  if (n === 0) return { points: [], explainedVariance: [0, 0] }
  const d = data[0].length

  // 1. Centrar
  const means = new Array(d).fill(0).map((_, j) => mean(data.map((row) => row[j])))
  const centered = data.map((row) => row.map((x, j) => x - means[j]))

  // 2. Covarianza (d×d)
  const cov: number[][] = Array.from({ length: d }, () => new Array(d).fill(0))
  for (let i = 0; i < d; i++) {
    for (let j = i; j < d; j++) {
      let s = 0
      for (let k = 0; k < n; k++) s += centered[k][i] * centered[k][j]
      const v = s / Math.max(n - 1, 1)
      cov[i][j] = v
      cov[j][i] = v
    }
  }

  // Varianza total (traza)
  let totalVar = 0
  for (let i = 0; i < d; i++) totalVar += cov[i][i]
  totalVar = totalVar || 1

  // 3. Primer componente
  const pc1 = powerIteration(cov)
  // 4. Deflación + segundo componente
  const cov2 = deflate(cov, pc1.value, pc1.vector)
  const pc2 = powerIteration(cov2)

  const points = centered.map((row) => ({
    x: dot(row, pc1.vector),
    y: dot(row, pc2.vector),
  }))

  const explainedVariance: [number, number] = [
    Math.max(0, Math.min(1, pc1.value / totalVar)),
    Math.max(0, Math.min(1, pc2.value / totalVar)),
  ]

  return { points, explainedVariance }
}
