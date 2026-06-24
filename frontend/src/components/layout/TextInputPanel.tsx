/**
 * Panel de entrada de texto (siempre visible).
 * Al escribir aquí se recalcula todo el pipeline y se actualizan los 10 módulos.
 */

import { motion } from 'framer-motion'
import { Sparkles, Eraser, Loader2 } from 'lucide-react'
import { useAnalysis } from '@/context/AnalysisContext'
import { SAMPLE_TEXTS } from '@/lib/sampleTexts'
import { Badge } from '@/components/ui/Card'

export function TextInputPanel() {
  const { text, setText, result, isAnalyzing } = useAnalysis()
  const { stats } = result

  return (
    <div className="glass border-animated relative overflow-hidden p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-brand-300" />
          <h3 className="text-sm font-semibold text-white">Texto a analizar</h3>
          {isAnalyzing && (
            <span className="flex items-center gap-1 text-xs text-slate-400">
              <Loader2 className="h-3 w-3 animate-spin" /> analizando…
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {SAMPLE_TEXTS.map((s) => (
            <button
              key={s.id}
              onClick={() => setText(s.text)}
              className={`chip border transition ${
                s.hint === 'ai'
                  ? 'border-ai/30 bg-ai/10 text-ai-soft hover:bg-ai/20'
                  : 'border-human/30 bg-human/10 text-human-soft hover:bg-human/20'
              }`}
            >
              {s.label}
            </button>
          ))}
          <button
            onClick={() => setText('')}
            className="chip border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
          >
            <Eraser className="h-3 w-3" /> Limpiar
          </button>
        </div>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Escribe o pega aquí el texto que quieres analizar…"
        spellCheck={false}
        className="h-36 w-full resize-y rounded-xl border border-white/10 bg-ink-800/70 p-4 font-mono text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-brand-400/50 focus:outline-none focus:ring-2 focus:ring-brand-400/20"
      />

      <motion.div layout className="mt-3 flex flex-wrap gap-2">
        <Badge tone="info">{stats.words} palabras</Badge>
        <Badge tone="info">{stats.characters} caracteres</Badge>
        <Badge tone="info">{stats.sentences} frases</Badge>
        <Badge tone="info">{stats.tokens} tokens</Badge>
        <Badge tone={result.detection.label === 'IA' ? 'ai' : result.detection.label === 'Humano' ? 'human' : 'warn'}>
          {result.detection.label === 'IA' ? '🤖' : result.detection.label === 'Humano' ? '🧑' : '❔'} {result.detection.aiProbability}% IA
        </Badge>
      </motion.div>
    </div>
  )
}
