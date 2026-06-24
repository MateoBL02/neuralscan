/** Barra lateral de navegación entre módulos (drawer en móvil). */

import { motion } from 'framer-motion'
import { X, Github, BrainCircuit } from 'lucide-react'
import { MODULES } from '@/modules'
import { useAnalysis } from '@/context/AnalysisContext'

export function Sidebar({
  active,
  onSelect,
  open,
  onClose,
}: {
  active: string
  onSelect: (id: string) => void
  open: boolean
  onClose: () => void
}) {
  const { result } = useAnalysis()
  const d = result.detection

  return (
    <>
      {/* overlay móvil */}
      {open && <div className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden" onClick={onClose} />}

      <aside
        className={`fixed left-0 top-0 z-40 flex h-full w-72 flex-col border-r border-white/10 bg-ink-800/80 backdrop-blur-2xl transition-transform duration-300 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-accent-violet shadow-glow">
              <BrainCircuit className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="text-base font-extrabold leading-none text-white">
                Neural<span className="gradient-text">Scan</span>
              </div>
              <div className="text-[10px] text-slate-400">Detector IA · Educativo</div>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 lg:hidden">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mini estado del detector */}
        <div className="mx-4 mb-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
          <div className="label-muted mb-1">Veredicto actual</div>
          <div className="flex items-center justify-between">
            <span
              className={`text-sm font-bold ${
                d.label === 'IA' ? 'text-ai' : d.label === 'Humano' ? 'text-human' : 'text-accent-amber'
              }`}
            >
              {d.label}
            </span>
            <span className="font-mono text-xs text-slate-400">{d.aiProbability}% IA</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-human via-accent-amber to-ai"
              style={{ width: `${d.aiProbability}%` }}
            />
          </div>
        </div>

        {/* Navegación */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {MODULES.map((m) => {
            const isActive = active === m.id
            return (
              <button
                key={m.id}
                onClick={() => {
                  onSelect(m.id)
                  onClose()
                }}
                className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                  isActive ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="sidebar-active"
                    className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-brand-400 to-accent-violet"
                  />
                )}
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                    isActive ? 'bg-brand-500/25 text-brand-300' : 'bg-white/5 text-slate-400 group-hover:text-slate-200'
                  }`}
                >
                  {m.icon}
                </span>
                <span className="flex-1 truncate font-medium">{m.name}</span>
                <span className="text-[10px] text-slate-600">{m.number}</span>
              </button>
            )
          })}
        </nav>

        <div className="border-t border-white/10 px-4 py-3 text-[11px] text-slate-500">
          <p className="flex items-center gap-1.5">
            <Github className="h-3.5 w-3.5" /> Proyecto educativo · Redes Neuronales
          </p>
          <p className="mt-1">La detección IA es probabilística, no definitiva.</p>
        </div>
      </aside>
    </>
  )
}
