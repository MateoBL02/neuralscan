/**
 * Módulo 5 — Arquitectura de la Red Neuronal.
 * Diagrama animado del flujo de datos a través de las capas del modelo.
 */

import { motion } from 'framer-motion'
import { Network, ArrowDown } from 'lucide-react'
import { useAnalysis } from '@/context/AnalysisContext'
import { ModuleHeader, Panel, Badge } from '@/components/ui/Card'

interface LayerDef {
  name: string
  detail: string
  color: string
  nodes: number
}

const LAYERS: LayerDef[] = [
  { name: 'Input Layer', detail: 'Secuencia de IDs de token', color: '#60a5fa', nodes: 6 },
  { name: 'Embedding Layer', detail: 'IDs → vectores densos (dim 16)', color: '#22d3ee', nodes: 5 },
  { name: 'Transformer Encoder', detail: 'Bloques con auto-atención + feed-forward', color: '#8b5cf6', nodes: 6 },
  { name: 'Attention Layer', detail: 'Pesos de atención multi-cabeza', color: '#d946ef', nodes: 4 },
  { name: 'Dense Layer', detail: 'Capa totalmente conectada + ReLU', color: '#f59e0b', nodes: 4 },
  { name: 'Output Layer', detail: 'Softmax → P(IA) / P(humano)', color: '#10b981', nodes: 2 },
]

function NodeRow({ layer, index }: { layer: LayerDef; index: number }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: index * 0.12 }}
        className="relative flex w-full max-w-xl items-center justify-between rounded-2xl border bg-white/[0.03] px-5 py-4"
        style={{ borderColor: `${layer.color}55`, boxShadow: `0 0 30px -16px ${layer.color}` }}
      >
        <div>
          <div className="text-sm font-bold text-white">{layer.name}</div>
          <div className="text-xs text-slate-400">{layer.detail}</div>
        </div>
        <div className="flex items-center gap-1.5">
          {Array.from({ length: layer.nodes }).map((_, n) => (
            <motion.span
              key={n}
              className="h-3 w-3 rounded-full"
              style={{ background: layer.color }}
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2, repeat: Infinity, delay: n * 0.15 + index * 0.1 }}
            />
          ))}
        </div>
      </motion.div>
      {index < LAYERS.length - 1 && (
        <motion.div
          animate={{ y: [0, 6, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.6, repeat: Infinity, delay: index * 0.1 }}
        >
          <ArrowDown className="h-5 w-5 text-slate-500" />
        </motion.div>
      )}
    </div>
  )
}

export function ArchitectureModule() {
  const { result } = useAnalysis()
  const d = result.detection

  return (
    <section>
      <ModuleHeader
        number={5}
        title="Arquitectura de la Red Neuronal"
        subtitle="Así fluyen los datos por un clasificador moderno basado en Transformers, desde los tokens de entrada hasta la probabilidad final."
        icon={<Network className="h-6 w-6" />}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <div className="flex flex-col items-center gap-2 py-2">
            {LAYERS.map((l, i) => (
              <NodeRow key={l.name} layer={l} index={i} />
            ))}
          </div>
        </Panel>

        <Panel>
          <h3 className="mb-3 text-sm font-semibold text-white">Salida del modelo</h3>
          <div className="space-y-3">
            <div className="rounded-xl border border-ai/30 bg-ai/10 p-3">
              <div className="label-muted">Neurona de salida · IA</div>
              <div className="text-2xl font-bold text-ai">{d.aiProbability}%</div>
            </div>
            <div className="rounded-xl border border-human/30 bg-human/10 p-3">
              <div className="label-muted">Neurona de salida · Humano</div>
              <div className="text-2xl font-bold text-human">{d.humanProbability}%</div>
            </div>
          </div>

          <div className="mt-4 space-y-2 text-xs text-slate-400">
            <p className="flex items-center gap-2">
              <Badge tone="info">Forward pass</Badge> el texto recorre las capas de arriba a abajo.
            </p>
            <p>
              Las <strong className="text-accent-violet">capas de atención</strong> permiten que cada token
              "mire" a los demás, capturando el contexto. La capa <strong className="text-accent-amber">densa</strong>
              {' '}combina toda esa información y el <strong className="text-human">softmax</strong> final produce las dos probabilidades.
            </p>
          </div>
        </Panel>
      </div>
    </section>
  )
}
