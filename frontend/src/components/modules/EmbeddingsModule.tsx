/**
 * Módulo 4 — Embeddings.
 * Convierte tokens en vectores y los visualiza como: vector de ejemplo,
 * mapa de calor (matriz), tabla interactiva y proyección PCA en 2D.
 */

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from 'recharts'
import { Boxes } from 'lucide-react'
import { useAnalysis } from '@/context/AnalysisContext'
import { ModuleHeader, Panel, Badge } from '@/components/ui/Card'
import { heatColor, tokenColor } from '@/lib/colors'

export function EmbeddingsModule() {
  const { result } = useAnalysis()
  const { embeddings } = result
  const [selected, setSelected] = useState(0)

  const hasData = embeddings.tokens.length > 0
  const sel = Math.min(selected, embeddings.tokens.length - 1)

  // Normaliza el valor de la matriz a 0..1 para el heatmap
  const flat = embeddings.matrix.flat()
  const min = Math.min(...flat, -1)
  const max = Math.max(...flat, 1)
  const norm = (v: number) => (v - min) / (max - min || 1)

  const scatterData = embeddings.projection2d.map((p, i) => ({
    x: p.x,
    y: p.y,
    token: p.token,
    fill: tokenColor(i),
  }))

  return (
    <section>
      <ModuleHeader
        number={4}
        title="Embeddings — del token al vector"
        subtitle="Cada token se transforma en un vector numérico que captura su significado. Tokens parecidos quedan cerca en el espacio vectorial."
        icon={<Boxes className="h-6 w-6" />}
      />

      {!hasData ? (
        <Panel>
          <p className="text-sm text-slate-500">Escribe algo para generar embeddings…</p>
        </Panel>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Vector de ejemplo */}
          <Panel>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Vector de un token</h3>
              <Badge tone="info">dim = {embeddings.dim}</Badge>
            </div>
            <div className="mb-3 flex flex-wrap gap-1.5">
              {embeddings.tokens.slice(0, 18).map((t, i) => (
                <button
                  key={i}
                  onClick={() => setSelected(i)}
                  className="rounded-md px-2 py-1 font-mono text-xs transition"
                  style={{
                    color: tokenColor(i),
                    background: i === sel ? `${tokenColor(i)}33` : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${i === sel ? tokenColor(i) : 'transparent'}`,
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="rounded-xl border border-white/10 bg-ink-800/60 p-3 font-mono text-sm">
              <span style={{ color: tokenColor(sel) }}>{embeddings.tokens[sel]}</span>
              <span className="text-slate-500"> → </span>
              <span className="text-slate-300">
                [{embeddings.matrix[sel].map((v) => v.toFixed(2)).join(', ')}]
              </span>
            </div>
            {/* mini barras del vector */}
            <div className="mt-3 flex h-20 items-center gap-1">
              {embeddings.matrix[sel].map((v, i) => (
                <motion.div
                  key={i}
                  className="flex-1 rounded-sm"
                  style={{ background: v >= 0 ? '#34d399' : '#f43f5e' }}
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.abs(v) * 70 + 4}%` }}
                  transition={{ delay: i * 0.02 }}
                  title={`dim ${i}: ${v.toFixed(3)}`}
                />
              ))}
            </div>
          </Panel>

          {/* Proyección PCA 2D */}
          <Panel>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Proyección 2D (PCA)</h3>
              <Badge tone="info">
                var. {(embeddings.explainedVariance[0] * 100).toFixed(0)}% / {(embeddings.explainedVariance[1] * 100).toFixed(0)}%
              </Badge>
            </div>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: -10 }}>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" />
                  <XAxis type="number" dataKey="x" name="PC1" tick={{ fill: '#64748b', fontSize: 11 }} stroke="rgba(255,255,255,0.1)" />
                  <YAxis type="number" dataKey="y" name="PC2" tick={{ fill: '#64748b', fontSize: 11 }} stroke="rgba(255,255,255,0.1)" />
                  <ZAxis range={[120, 120]} />
                  <Tooltip
                    cursor={{ strokeDasharray: '3 3' }}
                    content={({ payload }) =>
                      payload && payload[0] ? (
                        <div className="rounded-lg border border-white/15 bg-ink-900/95 px-3 py-1.5 text-xs">
                          <span className="font-mono font-bold text-brand-300">{payload[0].payload.token}</span>
                          <div className="text-slate-400">
                            PC1 {payload[0].payload.x.toFixed(2)} · PC2 {payload[0].payload.y.toFixed(2)}
                          </div>
                        </div>
                      ) : null
                    }
                  />
                  <Scatter data={scatterData}>
                    <LabelList dataKey="token" position="top" style={{ fill: '#94a3b8', fontSize: 9 }} />
                    {scatterData.map((d, i) => (
                      <Scatter key={i} fill={d.fill} />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-[11px] text-slate-500">
              PCA reduce los {embeddings.dim} valores de cada vector a 2 dimensiones para poder dibujarlos. La cercanía indica similitud.
            </p>
          </Panel>

          {/* Heatmap de la matriz de embeddings */}
          <Panel className="lg:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Matriz de embeddings (mapa de calor)</h3>
              <Badge tone="info">
                {embeddings.tokens.length} × {embeddings.dim}
              </Badge>
            </div>
            <div className="overflow-x-auto">
              <table className="border-separate" style={{ borderSpacing: 2 }}>
                <thead>
                  <tr>
                    <th className="sticky left-0 bg-ink-900 px-2 text-left text-[10px] text-slate-500">token \ dim</th>
                    {Array.from({ length: embeddings.dim }).map((_, d) => (
                      <th key={d} className="px-1 text-[9px] font-normal text-slate-600">
                        {d}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {embeddings.matrix.map((row, r) => (
                    <tr key={r}>
                      <td className="sticky left-0 z-10 bg-ink-900 pr-2 font-mono text-[11px] font-semibold" style={{ color: tokenColor(r) }}>
                        {embeddings.tokens[r]}
                      </td>
                      {row.map((v, c) => (
                        <td key={c}>
                          <div
                            className="h-6 w-6 rounded-sm transition-transform hover:scale-125"
                            style={{ background: heatColor(norm(v)) }}
                            title={`${embeddings.tokens[r]} · dim ${c}: ${v.toFixed(3)}`}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-500">
              <span>menor</span>
              <div className="h-2 w-40 rounded-full" style={{ background: 'linear-gradient(90deg, hsl(220,70%,18%), hsl(280,85%,45%), hsl(320,95%,70%))' }} />
              <span>mayor</span>
            </div>
          </Panel>
        </div>
      )}
    </section>
  )
}
