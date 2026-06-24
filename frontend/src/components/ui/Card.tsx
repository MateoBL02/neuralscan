/** Componentes UI reutilizables: tarjetas, cabeceras de módulo, métricas, badges. */

import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

export function Panel({
  children,
  className = '',
  animated = true,
}: {
  children: ReactNode
  className?: string
  animated?: boolean
}) {
  if (!animated) return <div className={`panel ${className}`}>{children}</div>
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className={`panel ${className}`}
    >
      {children}
    </motion.div>
  )
}

export function ModuleHeader({
  number,
  title,
  subtitle,
  icon,
}: {
  number: number
  title: string
  subtitle?: string
  icon?: ReactNode
}) {
  return (
    <div className="mb-6 flex items-start gap-4">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500/30 to-accent-violet/30 border border-white/10 text-brand-300">
        {icon ?? <span className="font-bold">{number}</span>}
      </div>
      <div>
        <div className="flex items-center gap-2">
          <span className="label-muted">Módulo {number}</span>
        </div>
        <h2 className="text-2xl font-bold text-white tracking-tight">{title}</h2>
        {subtitle && <p className="mt-1 max-w-2xl text-sm text-slate-400">{subtitle}</p>}
      </div>
    </div>
  )
}

export function Stat({
  label,
  value,
  unit,
  accent = 'brand',
  hint,
}: {
  label: string
  value: ReactNode
  unit?: string
  accent?: 'brand' | 'violet' | 'cyan' | 'amber' | 'ai' | 'human'
  hint?: string
}) {
  const accentMap: Record<string, string> = {
    brand: 'text-brand-300',
    violet: 'text-accent-violet',
    cyan: 'text-accent-cyan',
    amber: 'text-accent-amber',
    ai: 'text-ai',
    human: 'text-human',
  }
  return (
    <div className="glass-strong rounded-xl p-4">
      <div className="label-muted">{label}</div>
      <div className={`mt-1 text-2xl font-bold ${accentMap[accent]}`}>
        {value}
        {unit && <span className="ml-1 text-sm font-medium text-slate-400">{unit}</span>}
      </div>
      {hint && <div className="mt-0.5 text-[11px] text-slate-500">{hint}</div>}
    </div>
  )
}

export function Badge({
  children,
  tone = 'neutral',
}: {
  children: ReactNode
  tone?: 'neutral' | 'ai' | 'human' | 'info' | 'warn'
}) {
  const tones: Record<string, string> = {
    neutral: 'bg-white/8 text-slate-300 border-white/10',
    ai: 'bg-ai/15 text-ai-soft border-ai/30',
    human: 'bg-human/15 text-human-soft border-human/30',
    info: 'bg-brand-500/15 text-brand-300 border-brand-500/30',
    warn: 'bg-accent-amber/15 text-accent-amber border-accent-amber/30',
  }
  return <span className={`chip border ${tones[tone]}`}>{children}</span>
}

export function InfoNote({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-2 rounded-xl border border-accent-amber/20 bg-accent-amber/5 p-3 text-xs text-amber-200/90">
      <span className="mt-0.5">⚠️</span>
      <p>{children}</p>
    </div>
  )
}
