/**
 * Módulo 8 — Estadísticas Lingüísticas.
 * Métricas y gráficas interactivas: frecuencia de palabras, n-gramas,
 * diversidad léxica, entropía, longitud de oración y complejidad.
 */

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import { BarChart3 } from 'lucide-react'
import { useAnalysis } from '@/context/AnalysisContext'
import { ModuleHeader, Panel, Stat } from '@/components/ui/Card'
import { tokenColor } from '@/lib/colors'

export function StatisticsModule() {
  const { result } = useAnalysis()
  const { stats } = result

  const wordFreq = stats.wordFrequencies.slice(0, 10).map((w) => ({ name: w.word, value: w.count }))
  const bigrams = stats.bigrams.slice(0, 8).map((b) => ({ name: b.gram, value: b.count }))

  return (
    <section>
      <ModuleHeader
        number={8}
        title="Estadísticas Lingüísticas"
        subtitle="El análisis cuantitativo del texto. Estas métricas son las que alimentan al clasificador y revelan el estilo de escritura."
        icon={<BarChart3 className="h-6 w-6" />}
      />

      {/* Tarjetas de métricas */}
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <Stat label="Palabras" value={stats.words} accent="brand" />
        <Stat label="Caracteres" value={stats.characters} accent="cyan" hint={`${stats.charactersNoSpaces} sin espacios`} />
        <Stat label="Frases" value={stats.sentences} accent="amber" />
        <Stat label="Diversidad léxica" value={stats.typeTokenRatio.toFixed(2)} accent="human" hint="Type-Token Ratio" />
        <Stat label="Entropía" value={stats.entropy.toFixed(2)} unit="bits" accent="violet" />
        <Stat label="Long. media oración" value={stats.avgSentenceLength.toFixed(1)} unit="pal." accent="brand" />
        <Stat label="Complejidad" value={stats.complexity.toFixed(0)} unit="/100" accent="cyan" />
        <Stat label="Repetición" value={`${(stats.repetitionRate * 100).toFixed(0)}%`} accent="ai" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Frecuencia de palabras */}
        <Panel>
          <h3 className="mb-3 text-sm font-semibold text-white">Frecuencia de palabras (top 10)</h3>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wordFreq} layout="vertical" margin={{ left: 10, right: 16 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#64748b', fontSize: 11 }} stroke="rgba(255,255,255,0.1)" />
                <YAxis type="category" dataKey="name" width={70} tick={{ fill: '#94a3b8', fontSize: 11 }} stroke="rgba(255,255,255,0.1)" />
                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                  {wordFreq.map((_, i) => (
                    <Cell key={i} fill={tokenColor(i)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        {/* N-gramas */}
        <Panel>
          <h3 className="mb-3 text-sm font-semibold text-white">Bigramas más frecuentes</h3>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bigrams} layout="vertical" margin={{ left: 10, right: 16 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#64748b', fontSize: 11 }} stroke="rgba(255,255,255,0.1)" />
                <YAxis type="category" dataKey="name" width={110} tick={{ fill: '#94a3b8', fontSize: 10 }} stroke="rgba(255,255,255,0.1)" />
                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                  {bigrams.map((_, i) => (
                    <Cell key={i} fill={tokenColor(i + 3)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        {/* Trigramas como chips */}
        <Panel className="lg:col-span-2">
          <h3 className="mb-3 text-sm font-semibold text-white">Trigramas frecuentes</h3>
          <div className="flex flex-wrap gap-2">
            {stats.trigrams.length === 0 && <p className="text-xs text-slate-500">Texto demasiado corto para trigramas.</p>}
            {stats.trigrams.map((t, i) => (
              <span
                key={i}
                className="rounded-lg border px-3 py-1.5 font-mono text-xs"
                style={{ borderColor: `${tokenColor(i)}40`, color: tokenColor(i), background: `${tokenColor(i)}12` }}
              >
                {t.gram} <span className="text-slate-500">×{t.count}</span>
              </span>
            ))}
          </div>
        </Panel>
      </div>
    </section>
  )
}
