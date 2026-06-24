/**
 * Módulo 10 — Visualización del Flujo Completo.
 * Anima paso a paso todo el pipeline con los datos reales del texto actual:
 * Texto → Tokenización → Embeddings → Atención → Red neuronal → Clasificación → Resultado.
 */

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Waypoints, Play, RotateCcw, ChevronDown } from 'lucide-react'
import { useAnalysis } from '@/context/AnalysisContext'
import { ModuleHeader, Panel, Badge } from '@/components/ui/Card'
import { tokenColor, heatColor } from '@/lib/colors'

export function FullFlowModule() {
  const { result } = useAnalysis()
  const [step, setStep] = useState(6) // por defecto, todo visible
  const [playing, setPlaying] = useState(false)

  const tokens = result.tokens.filter((t) => t.kind !== 'space').slice(0, 10)
  const emb = result.embeddings
  const d = result.detection

  // Reproducción animada del pipeline
  useEffect(() => {
    if (!playing) return
    if (step >= 6) {
      setPlaying(false)
      return
    }
    const id = setTimeout(() => setStep((s) => s + 1), 900)
    return () => clearTimeout(id)
  }, [playing, step])

  const play = () => {
    setStep(0)
    setPlaying(true)
  }

  const stages = [
    {
      key: 'texto',
      title: '1 · Texto de entrada',
      color: '#60a5fa',
      content: (
        <p className="line-clamp-2 font-mono text-xs text-slate-300">{result.text || '—'}</p>
      ),
    },
    {
      key: 'token',
      title: '2 · Tokenización',
      color: '#22d3ee',
      content: (
        <div className="flex flex-wrap gap-1">
          {tokens.map((t, i) => (
            <span key={i} className="rounded px-1.5 py-0.5 font-mono text-xs" style={{ color: tokenColor(i), background: `${tokenColor(i)}1a` }}>
              {t.text}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: 'emb',
      title: '3 · Embeddings',
      color: '#8b5cf6',
      content: (
        <div className="space-y-1">
          {emb.tokens.slice(0, 3).map((t, i) => (
            <div key={i} className="font-mono text-[11px]">
              <span style={{ color: tokenColor(i) }}>{t}</span>
              <span className="text-slate-500"> → [{emb.matrix[i].slice(0, 5).map((v) => v.toFixed(2)).join(', ')}…]</span>
            </div>
          ))}
        </div>
      ),
    },
    {
      key: 'attn',
      title: '4 · Atención',
      color: '#d946ef',
      content: (
        <div className="flex gap-0.5">
          {result.attention.matrix.slice(0, 8).map((row, i) => (
            <div key={i} className="flex flex-col gap-0.5">
              {row.slice(0, 8).map((w, j) => (
                <div key={j} className="h-2.5 w-2.5 rounded-sm" style={{ background: heatColor(w) }} />
              ))}
            </div>
          ))}
        </div>
      ),
    },
    {
      key: 'nn',
      title: '5 · Red neuronal',
      color: '#f59e0b',
      content: (
        <div className="flex items-center gap-2">
          {['Embed', 'Encoder', 'Attn', 'Dense', 'Softmax'].map((l, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="rounded-md bg-white/5 px-2 py-1 text-[10px] text-slate-300">{l}</span>
              {i < 4 && <span className="text-slate-600">→</span>}
            </div>
          ))}
        </div>
      ),
    },
    {
      key: 'clf',
      title: '6 · Clasificación',
      color: '#10b981',
      content: (
        <div className="flex gap-3 text-xs">
          <span className="text-ai">IA {d.aiProbability}%</span>
          <span className="text-human">Humano {d.humanProbability}%</span>
          <span className="text-brand-300">conf. {d.confidence}%</span>
        </div>
      ),
    },
    {
      key: 'res',
      title: '7 · Resultado',
      color: d.label === 'IA' ? '#f43f5e' : d.label === 'Humano' ? '#10b981' : '#f59e0b',
      content: <p className="text-sm font-bold text-white">{d.verdict}</p>,
    },
  ]

  return (
    <section>
      <ModuleHeader
        number={10}
        title="Flujo Completo del Pipeline"
        subtitle="Todo el recorrido del texto, de principio a fin, con tus datos reales. Pulsa «Reproducir» para verlo etapa por etapa."
        icon={<Waypoints className="h-6 w-6" />}
      />

      <div className="mb-4 flex items-center gap-2">
        <button onClick={play} className="btn-primary">
          <Play className="h-4 w-4" /> Reproducir animación
        </button>
        <button onClick={() => { setStep(6); setPlaying(false) }} className="btn-ghost">
          <RotateCcw className="h-4 w-4" /> Mostrar todo
        </button>
        <Badge tone="info">tiempo real</Badge>
      </div>

      <div className="mx-auto max-w-2xl space-y-2">
        {stages.map((s, i) => (
          <div key={s.key} className="flex flex-col items-center">
            <AnimatePresence>
              {i <= step && (
                <motion.div
                  initial={{ opacity: 0, y: 16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="w-full rounded-2xl border bg-white/[0.03] p-4"
                  style={{ borderColor: `${s.color}55`, boxShadow: i === step && playing ? `0 0 30px -10px ${s.color}` : 'none' }}
                >
                  <div className="mb-2 flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
                    <span className="text-sm font-semibold text-white">{s.title}</span>
                  </div>
                  {s.content}
                </motion.div>
              )}
            </AnimatePresence>
            {i < stages.length - 1 && i < step && (
              <motion.div animate={{ y: [0, 5, 0] }} transition={{ duration: 1.4, repeat: Infinity }}>
                <ChevronDown className="my-1 h-5 w-5 text-slate-600" />
              </motion.div>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
