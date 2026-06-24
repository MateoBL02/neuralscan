/**
 * Módulo 7 — Explicabilidad de la IA (Explainable AI).
 * Explica POR QUÉ se clasificó el texto, separando factores que empujan
 * hacia IA y hacia humano, con una explicación en lenguaje natural.
 */

import { motion } from 'framer-motion'
import { Lightbulb, Check, X } from 'lucide-react'
import { useAnalysis } from '@/context/AnalysisContext'
import { ModuleHeader, Panel } from '@/components/ui/Card'

export function ExplainabilityModule() {
  const { result } = useAnalysis()
  const d = result.detection

  const aiFactors = d.factors.filter((f) => f.contribution > 0.05).sort((a, b) => b.contribution - a.contribution)
  const humanFactors = d.factors.filter((f) => f.contribution < -0.05).sort((a, b) => a.contribution - b.contribution)
  const maxAbs = Math.max(...d.factors.map((f) => Math.abs(f.contribution)), 0.5)

  return (
    <section>
      <ModuleHeader
        number={7}
        title="Explicabilidad de la IA"
        subtitle="Un modelo no debería ser una caja negra. Aquí se muestra qué evidencia llevó a la decisión y cuánto pesó cada factor."
        icon={<Lightbulb className="h-6 w-6" />}
      />

      {/* Explicación en lenguaje natural */}
      <Panel className="mb-4 border-animated">
        <div className="flex gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-500/20 text-brand-300">
            <Lightbulb className="h-5 w-5" />
          </div>
          <div>
            <div className="label-muted mb-1">Explicación automática</div>
            <p className="text-sm leading-relaxed text-slate-200">{d.explanation}</p>
          </div>
        </div>
      </Panel>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Factores hacia IA */}
        <Panel>
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ai">
            <Check className="h-4 w-4" /> Factores que sugieren IA
          </h3>
          <div className="space-y-3">
            {aiFactors.length === 0 && <p className="text-xs text-slate-500">No se detectaron señales claras de IA.</p>}
            {aiFactors.map((f) => (
              <FactorRow key={f.key} factor={f} maxAbs={maxAbs} tone="ai" />
            ))}
          </div>
        </Panel>

        {/* Factores hacia humano */}
        <Panel>
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-human">
            <X className="h-4 w-4" /> Factores que sugieren escritura humana
          </h3>
          <div className="space-y-3">
            {humanFactors.length === 0 && <p className="text-xs text-slate-500">No se detectaron señales claras de escritura humana.</p>}
            {humanFactors.map((f) => (
              <FactorRow key={f.key} factor={f} maxAbs={maxAbs} tone="human" />
            ))}
          </div>
        </Panel>
      </div>
    </section>
  )
}

function FactorRow({
  factor,
  maxAbs,
  tone,
}: {
  factor: ReturnType<typeof Object> & { label: string; display: string; contribution: number; explanation: string }
  maxAbs: number
  tone: 'ai' | 'human'
}) {
  const pct = (Math.abs(factor.contribution) / maxAbs) * 100
  const color = tone === 'ai' ? '#f43f5e' : '#10b981'
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-sm font-medium text-slate-200">
          <span style={{ color }}>{tone === 'ai' ? '✓' : '✗'}</span>
          {factor.label}
        </span>
        <span className="font-mono text-xs font-bold" style={{ color }}>
          {factor.display}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/5">
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6 }}
        />
      </div>
      <p className="mt-1.5 text-[11px] leading-snug text-slate-400">{factor.explanation}</p>
    </div>
  )
}
