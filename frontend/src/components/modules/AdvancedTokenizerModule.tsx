/**
 * Módulo 3 — Tokenización Avanzada.
 * Muestra varias capas/estrategias de tokenización con colores distintos:
 * palabras, subpalabras, BPE y Transformer (con IDs de vocabulario).
 */

import { motion } from 'framer-motion'
import { Layers } from 'lucide-react'
import { useAnalysis } from '@/context/AnalysisContext'
import { ModuleHeader, Panel, Badge } from '@/components/ui/Card'
import { tokenColor } from '@/lib/colors'

function LayerBlock({
  title,
  description,
  children,
  count,
}: {
  title: string
  description: string
  count: number
  children: React.ReactNode
}) {
  return (
    <Panel>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-white">{title}</h3>
          <p className="mt-0.5 text-xs text-slate-400">{description}</p>
        </div>
        <Badge tone="info">{count} segmentos</Badge>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">{children}</div>
    </Panel>
  )
}

export function AdvancedTokenizerModule() {
  const { result } = useAnalysis()
  const { layers } = result

  return (
    <section>
      <ModuleHeader
        number={3}
        title="Tokenización Avanzada (multicapa)"
        subtitle="Distintos modelos dividen el texto de formas diferentes. Compara cuatro estrategias sobre el mismo texto. Cada token recibe su propio color."
        icon={<Layers className="h-6 w-6" />}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Capa por palabras */}
        <LayerBlock
          title="1 · Tokenización por palabras"
          description="La más simple: separa por espacios y puntuación. Ej: «Hola | mundo»."
          count={layers.words.length}
        >
          {layers.words.map((w, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.01, 0.4) }}
              className="rounded-md px-2 py-1 font-mono text-sm"
              style={{ color: tokenColor(i), background: `${tokenColor(i)}1a`, border: `1px solid ${tokenColor(i)}40` }}
            >
              {w}
            </motion.span>
          ))}
        </LayerBlock>

        {/* Capa subpalabras */}
        <LayerBlock
          title="2 · Tokenización por subpalabras"
          description="Divide palabras en unidades menores (aprox. silábica). Ej: «Hol | a | mun | do»."
          count={layers.subwords.length}
        >
          {layers.subwords.map((s, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.008, 0.4) }}
              className="rounded-md px-1.5 py-1 font-mono text-sm"
              style={{
                color: tokenColor(s.parent),
                background: `${tokenColor(s.parent)}1a`,
                border: `1px solid ${tokenColor(s.parent)}40`,
              }}
            >
              {s.text}
            </motion.span>
          ))}
        </LayerBlock>

        {/* Capa BPE */}
        <LayerBlock
          title="3 · Tokenización tipo BPE"
          description="Byte-Pair Encoding: fusiona los pares de caracteres más frecuentes. Usado por GPT."
          count={layers.bpe.length}
        >
          {layers.bpe.map((s, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.006, 0.4) }}
              className="rounded-md px-1.5 py-1 font-mono text-sm"
              style={{
                color: tokenColor(s.parent),
                background: `${tokenColor(s.parent)}1a`,
                border: `1px solid ${tokenColor(s.parent)}40`,
              }}
            >
              {s.text}
            </motion.span>
          ))}
        </LayerBlock>

        {/* Capa Transformer con IDs */}
        <LayerBlock
          title="4 · Tokenización tipo Transformer"
          description="Cada token se mapea a un ID entero del vocabulario. Ej: «[1542] Hola»."
          count={layers.transformer.length}
        >
          {layers.transformer.map((t, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.01, 0.4) }}
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 font-mono text-sm"
              style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${tokenColor(i)}40` }}
            >
              <span className="rounded bg-ink-900 px-1 text-[10px] font-bold" style={{ color: tokenColor(i) }}>
                {t.id}
              </span>
              <span style={{ color: tokenColor(i) }}>{t.text}</span>
            </motion.span>
          ))}
        </LayerBlock>
      </div>
    </section>
  )
}
