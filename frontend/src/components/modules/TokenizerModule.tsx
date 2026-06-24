/**
 * Módulo 2 — Visualizador de Tokenización.
 * Muestra paso a paso cómo se divide el texto en tokens, con métricas clave.
 */

import { motion } from 'framer-motion'
import { Type } from 'lucide-react'
import { useAnalysis } from '@/context/AnalysisContext'
import { ModuleHeader, Panel, Stat } from '@/components/ui/Card'
import { tokenColor } from '@/lib/colors'

export function TokenizerModule() {
  const { result, focusToken, setFocusToken } = useAnalysis()
  const tokens = result.tokens.filter((t) => t.kind !== 'space')
  const { stats } = result

  return (
    <section>
      <ModuleHeader
        number={2}
        title="Visualizador de Tokenización"
        subtitle="Un modelo de lenguaje no ve palabras, ve tokens. Aquí se muestra cómo se segmenta tu texto, igual que haría un tokenizer real antes de procesarlo."
        icon={<Type className="h-6 w-6" />}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Secuencia de tokens</h3>
            <span className="label-muted">{tokens.length} tokens</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {tokens.map((t, i) => (
              <motion.button
                key={t.index}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: Math.min(i * 0.012, 0.6) }}
                onMouseEnter={() => setFocusToken(t.index)}
                onMouseLeave={() => setFocusToken(null)}
                className="token-pill group relative rounded-lg border px-2.5 py-1.5 text-left"
                style={{
                  borderColor: focusToken === t.index ? tokenColor(i) : 'rgba(255,255,255,0.1)',
                  background: focusToken === t.index ? `${tokenColor(i)}22` : 'rgba(255,255,255,0.03)',
                }}
              >
                <span className="absolute -top-2 -left-1 rounded-full px-1 text-[9px] font-bold" style={{ background: tokenColor(i), color: '#0b1120' }}>
                  {i + 1}
                </span>
                <span className="font-mono text-sm" style={{ color: tokenColor(i) }}>
                  {t.kind === 'punct' ? `·${t.text}·` : t.text}
                </span>
              </motion.button>
            ))}
            {tokens.length === 0 && <p className="text-sm text-slate-500">Escribe algo para ver los tokens…</p>}
          </div>

          {/* Detalle paso a paso del estilo "Token N:" */}
          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
            {tokens.slice(0, 12).map((t, i) => (
              <div key={t.index} className="rounded-lg border border-white/8 bg-ink-800/50 p-2">
                <div className="label-muted">Token {i + 1}</div>
                <div className="font-mono text-sm" style={{ color: tokenColor(i) }}>
                  {t.text}
                </div>
              </div>
            ))}
          </div>
          {tokens.length > 12 && (
            <p className="mt-2 text-xs text-slate-500">… y {tokens.length - 12} tokens más.</p>
          )}
        </Panel>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
          <Stat label="Total de tokens" value={stats.tokens} accent="violet" />
          <Stat label="Palabras" value={stats.words} accent="brand" />
          <Stat label="Caracteres" value={stats.characters} accent="cyan" />
          <Stat label="Frases" value={stats.sentences} accent="amber" />
          <Stat
            label="Densidad léxica"
            value={`${Math.round(stats.lexicalDensity * 100)}%`}
            accent="human"
            hint="palabras de contenido / total"
          />
          <Stat
            label="Palabras únicas"
            value={stats.uniqueWords}
            accent="violet"
            hint={`TTR ${stats.typeTokenRatio.toFixed(2)}`}
          />
        </div>
      </div>
    </section>
  )
}
