/**
 * Módulo 6 — Visualización de Atención.
 * Matriz de atención (heatmap) + desglose interactivo de a qué tokens
 * "presta atención" un token seleccionado, con flechas dinámicas.
 */

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Eye } from 'lucide-react'
import { useAnalysis } from '@/context/AnalysisContext'
import { ModuleHeader, Panel, Badge } from '@/components/ui/Card'
import { heatColor } from '@/lib/colors'

export function AttentionModule() {
  const { result } = useAnalysis()
  const { attention } = result
  const [query, setQuery] = useState(0)
  const [head, setHead] = useState(-1) // -1 = promedio

  const tokens = attention.tokens
  const matrix = head === -1 ? attention.matrix : attention.perHead[head]
  const hasData = tokens.length > 1

  const q = Math.min(query, tokens.length - 1)
  const row = hasData ? matrix[q] : []
  // top destinos para el token seleccionado
  const ranked = row
    .map((w, j) => ({ token: tokens[j], weight: w, index: j }))
    .sort((a, b) => b.weight - a.weight)

  return (
    <section>
      <ModuleHeader
        number={6}
        title="Visualización de Atención"
        subtitle="El corazón del Transformer. Cada token decide cuánta «atención» presta a los demás. Selecciona un token para ver su distribución de atención."
        icon={<Eye className="h-6 w-6" />}
      />

      {!hasData ? (
        <Panel>
          <p className="text-sm text-slate-500">Escribe una frase con varias palabras para ver la atención…</p>
        </Panel>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="label-muted">Cabeza:</span>
            <button
              onClick={() => setHead(-1)}
              className={`chip border ${head === -1 ? 'border-brand-400 bg-brand-500/20 text-brand-300' : 'border-white/10 bg-white/5 text-slate-300'}`}
            >
              Promedio
            </button>
            {Array.from({ length: attention.heads }).map((_, h) => (
              <button
                key={h}
                onClick={() => setHead(h)}
                className={`chip border ${head === h ? 'border-accent-violet bg-accent-violet/20 text-accent-violet' : 'border-white/10 bg-white/5 text-slate-300'}`}
              >
                Head {h + 1}
              </button>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {/* Heatmap */}
            <Panel>
              <h3 className="mb-3 text-sm font-semibold text-white">Matriz de atención (query → key)</h3>
              <div className="overflow-x-auto">
                <table className="border-separate" style={{ borderSpacing: 2 }}>
                  <thead>
                    <tr>
                      <th className="px-1" />
                      {tokens.map((t, j) => (
                        <th key={j} className="px-0.5 pb-1 text-[9px] font-normal text-slate-500">
                          <div className="mx-auto w-5 truncate" title={t}>
                            {t}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {matrix.map((r, i) => (
                      <tr key={i}>
                        <td
                          className="cursor-pointer pr-1 text-right font-mono text-[10px] font-semibold"
                          style={{ color: i === q ? '#7cc0ff' : '#64748b' }}
                          onClick={() => setQuery(i)}
                          title={`Seleccionar query: ${tokens[i]}`}
                        >
                          {tokens[i]}
                        </td>
                        {r.map((w, j) => (
                          <td key={j}>
                            <div
                              className="h-5 w-5 cursor-pointer rounded-sm transition-transform hover:scale-125"
                              style={{
                                background: heatColor(w),
                                outline: i === q ? '1.5px solid #7cc0ff' : 'none',
                              }}
                              onClick={() => setQuery(i)}
                              title={`${tokens[i]} → ${tokens[j]}: ${(w * 100).toFixed(1)}%`}
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-[11px] text-slate-500">
                Cada fila suma 100%. Las celdas brillantes indican mayor atención. Haz clic en una fila para inspeccionarla.
              </p>
            </Panel>

            {/* Desglose del token + flechas */}
            <Panel>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">
                  Atención de <span className="font-mono text-brand-300">«{tokens[q]}»</span>
                </h3>
                <Badge tone="info">{tokens.length} tokens</Badge>
              </div>

              {/* selector rápido */}
              <div className="mb-4 flex flex-wrap gap-1.5">
                {tokens.map((t, i) => (
                  <button
                    key={i}
                    onClick={() => setQuery(i)}
                    className={`rounded-md px-2 py-1 font-mono text-xs transition ${
                      i === q ? 'bg-brand-500/30 text-brand-200' : 'bg-white/5 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                {ranked.slice(0, 8).map((d) => (
                  <div key={d.index} className="flex items-center gap-2">
                    <span className="w-20 shrink-0 truncate text-right font-mono text-xs text-slate-300" title={d.token}>
                      {d.token}
                    </span>
                    <div className="relative h-5 flex-1 overflow-hidden rounded-md bg-white/5">
                      <motion.div
                        className="h-full rounded-md"
                        style={{ background: heatColor(d.weight) }}
                        initial={{ width: 0 }}
                        animate={{ width: `${d.weight * 100}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                    <span className="w-12 shrink-0 text-right font-mono text-xs font-bold text-slate-200">
                      {(d.weight * 100).toFixed(0)}%
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[11px] text-slate-500">
                Ej.: el token «{tokens[q]}» presta {(ranked[0]?.weight * 100).toFixed(0)}% de su atención a «{ranked[0]?.token}».
              </p>
            </Panel>
          </div>
        </>
      )}
    </section>
  )
}
