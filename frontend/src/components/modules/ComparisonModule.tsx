/**
 * Módulo 9 — Comparación Humano vs IA.
 * Tabla comparativa + gráfico radar del texto actual frente a los promedios
 * típicos de texto humano y texto generado por IA.
 */

import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from 'recharts'
import { GitCompareArrows } from 'lucide-react'
import { useAnalysis } from '@/context/AnalysisContext'
import { ModuleHeader, Panel } from '@/components/ui/Card'

export function ComparisonModule() {
  const { result } = useAnalysis()
  const { comparison, detection } = result

  const radarData = comparison.map((c) => ({
    metric: c.metric,
    Actual: c.normalizedCurrent,
    Humano: c.normalizedHuman,
    IA: c.normalizedAi,
  }))

  return (
    <section>
      <ModuleHeader
        number={9}
        title="Comparación: Humano vs IA"
        subtitle="¿En qué se parece tu texto a la escritura humana o a la generada por IA? Compara sus métricas con los perfiles de referencia."
        icon={<GitCompareArrows className="h-6 w-6" />}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Radar */}
        <Panel>
          <h3 className="mb-3 text-sm font-semibold text-white">Perfil lingüístico (radar)</h3>
          <div className="h-[340px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} outerRadius="72%">
                <PolarGrid stroke="rgba(255,255,255,0.12)" />
                <PolarAngleAxis dataKey="metric" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#475569', fontSize: 9 }} stroke="rgba(255,255,255,0.08)" />
                <Radar name="Texto actual" dataKey="Actual" stroke="#2b8bff" fill="#2b8bff" fillOpacity={0.35} />
                <Radar name="Promedio humano" dataKey="Humano" stroke="#10b981" fill="#10b981" fillOpacity={0.15} />
                <Radar name="Promedio IA" dataKey="IA" stroke="#f43f5e" fill="#f43f5e" fillOpacity={0.15} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        {/* Tabla */}
        <Panel>
          <h3 className="mb-3 text-sm font-semibold text-white">Tabla comparativa</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left">
                  <th className="py-2 pr-2 label-muted font-medium">Métrica</th>
                  <th className="px-2 py-2 text-right label-muted font-medium text-brand-300">Actual</th>
                  <th className="px-2 py-2 text-right label-muted font-medium text-human">Humano</th>
                  <th className="px-2 py-2 text-right label-muted font-medium text-ai">IA</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((c) => {
                  // ¿a quién se parece más esta métrica?
                  const dh = Math.abs(c.current - c.human)
                  const da = Math.abs(c.current - c.ai)
                  const closer = dh <= da ? 'human' : 'ai'
                  return (
                    <tr key={c.metric} className="border-b border-white/5">
                      <td className="py-2.5 pr-2 text-slate-300">{c.metric}</td>
                      <td className="px-2 py-2.5 text-right font-mono font-bold text-brand-300">{c.current}</td>
                      <td className={`px-2 py-2.5 text-right font-mono ${closer === 'human' ? 'text-human font-bold' : 'text-slate-500'}`}>
                        {c.human}
                      </td>
                      <td className={`px-2 py-2.5 text-right font-mono ${closer === 'ai' ? 'text-ai font-bold' : 'text-slate-500'}`}>
                        {c.ai}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-4 rounded-xl border border-white/8 bg-white/[0.02] p-3 text-xs text-slate-400">
            En negrita, el perfil (humano/IA) al que más se acerca cada métrica de tu texto. Resultado global del detector:{' '}
            <span className={detection.label === 'IA' ? 'font-bold text-ai' : detection.label === 'Humano' ? 'font-bold text-human' : 'font-bold text-accent-amber'}>
              {detection.verdict}
            </span>
            .
          </div>
        </Panel>
      </div>
    </section>
  )
}
