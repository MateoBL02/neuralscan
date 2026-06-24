/**
 * Módulo 1 — Detector de Texto IA vs Humano.
 * Muestra probabilidad IA / humano, confianza, clasificación final y un
 * desglose de los rasgos analizados.
 */

import { motion } from 'framer-motion'
import { Bot, User, Gauge as GaugeIcon, ScanSearch } from 'lucide-react'
import { useAnalysis } from '@/context/AnalysisContext'
import { ModuleHeader, Panel, InfoNote } from '@/components/ui/Card'
import { aiProbColor } from '@/lib/colors'

function ProbRing({ value }: { value: number }) {
  const size = 200
  const stroke = 16
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const color = aiProbColor(value)
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.07)" strokeWidth={stroke} fill="none" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (value / 100) * c }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          style={{ filter: `drop-shadow(0 0 12px ${color}aa)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-extrabold text-white">{value}%</span>
        <span className="label-muted mt-1">probabilidad IA</span>
      </div>
    </div>
  )
}

function ProbBar({ label, value, color, icon }: { label: string; value: number; color: string; icon: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className="flex items-center gap-1.5 font-medium text-slate-200">
          {icon} {label}
        </span>
        <span className="font-mono font-bold" style={{ color }}>
          {value}%
        </span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-white/5">
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}

export function DetectorModule() {
  const { result } = useAnalysis()
  const d = result.detection

  const labelTone =
    d.label === 'IA' ? 'text-ai' : d.label === 'Humano' ? 'text-human' : 'text-accent-amber'
  const labelBg =
    d.label === 'IA'
      ? 'from-ai/20 to-ai/5 border-ai/30'
      : d.label === 'Humano'
        ? 'from-human/20 to-human/5 border-human/30'
        : 'from-accent-amber/20 to-accent-amber/5 border-accent-amber/30'

  return (
    <section>
      <ModuleHeader
        number={1}
        title="Detector de Texto IA vs Humano"
        subtitle="Red neuronal interpretable que estima si un texto fue generado por IA analizando patrones lingüísticos, diversidad léxica, repetición y más."
        icon={<ScanSearch className="h-6 w-6" />}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Anillo de probabilidad */}
        <Panel className="flex flex-col items-center justify-center lg:col-span-1">
          <ProbRing value={d.aiProbability} />
          <motion.div
            key={d.label}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`mt-5 w-full rounded-xl border bg-gradient-to-br ${labelBg} p-4 text-center`}
          >
            <div className="label-muted">Clasificación final</div>
            <div className={`text-xl font-extrabold ${labelTone}`}>{d.verdict}</div>
          </motion.div>
        </Panel>

        {/* Barras + confianza */}
        <Panel className="lg:col-span-2">
          <div className="space-y-5">
            <ProbBar label="Texto generado por IA" value={d.aiProbability} color="#f43f5e" icon={<Bot className="h-4 w-4 text-ai" />} />
            <ProbBar label="Texto escrito por humano" value={d.humanProbability} color="#10b981" icon={<User className="h-4 w-4 text-human" />} />

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="glass-strong rounded-xl p-4">
                <div className="flex items-center gap-2 label-muted">
                  <GaugeIcon className="h-3.5 w-3.5" /> Confianza del modelo
                </div>
                <div className="mt-1 text-3xl font-bold text-brand-300">{d.confidence}%</div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/5">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-cyan"
                    initial={{ width: 0 }}
                    animate={{ width: `${d.confidence}%` }}
                    transition={{ duration: 0.8 }}
                  />
                </div>
              </div>
              <div className="glass-strong rounded-xl p-4">
                <div className="label-muted">Etiqueta</div>
                <div className={`mt-1 text-3xl font-bold ${labelTone}`}>{d.label}</div>
                <div className="mt-2 text-[11px] text-slate-500">
                  Umbrales: ≥65% IA · ≤40% Humano · resto incierto
                </div>
              </div>
            </div>

            {/* Mini desglose de factores principales */}
            <div>
              <div className="mb-2 label-muted">Rasgos analizados</div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {result.detection.factors.slice(0, 8).map((f) => (
                  <div
                    key={f.key}
                    className="rounded-lg border border-white/8 bg-white/[0.03] p-2.5"
                    title={f.explanation}
                  >
                    <div className="truncate text-[11px] text-slate-400">{f.label}</div>
                    <div className="mt-0.5 flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-slate-200">{f.display}</span>
                      <span className={`text-xs font-bold ${f.contribution >= 0 ? 'text-ai' : 'text-human'}`}>
                        {f.contribution >= 0 ? '↑IA' : '↓Hum'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Panel>
      </div>

      <div className="mt-4">
        <InfoNote>
          La detección de texto IA es <strong>probabilística, no definitiva</strong>. Ningún detector
          es perfecto: pueden darse falsos positivos (texto humano marcado como IA) y falsos negativos.
          Usa este resultado como orientación, nunca como prueba concluyente.
        </InfoNote>
      </div>
    </section>
  )
}
