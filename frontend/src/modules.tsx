/** Registro central de los 10 módulos: metadatos + componente. */

import type { ReactNode } from 'react'
import {
  ScanSearch, Type, Layers, Boxes, Network, Eye, Lightbulb, BarChart3, GitCompareArrows, Waypoints,
} from 'lucide-react'
import { DetectorModule } from '@/components/modules/DetectorModule'
import { TokenizerModule } from '@/components/modules/TokenizerModule'
import { AdvancedTokenizerModule } from '@/components/modules/AdvancedTokenizerModule'
import { EmbeddingsModule } from '@/components/modules/EmbeddingsModule'
import { ArchitectureModule } from '@/components/modules/ArchitectureModule'
import { AttentionModule } from '@/components/modules/AttentionModule'
import { ExplainabilityModule } from '@/components/modules/ExplainabilityModule'
import { StatisticsModule } from '@/components/modules/StatisticsModule'
import { ComparisonModule } from '@/components/modules/ComparisonModule'
import { FullFlowModule } from '@/components/modules/FullFlowModule'

export interface ModuleDef {
  id: string
  number: number
  name: string
  short: string
  icon: ReactNode
  component: () => JSX.Element
}

export const MODULES: ModuleDef[] = [
  { id: 'detector', number: 1, name: 'Detector IA vs Humano', short: 'Detector', icon: <ScanSearch className="h-4 w-4" />, component: DetectorModule },
  { id: 'tokenizer', number: 2, name: 'Tokenización', short: 'Tokens', icon: <Type className="h-4 w-4" />, component: TokenizerModule },
  { id: 'advanced-token', number: 3, name: 'Tokenización avanzada', short: 'Capas', icon: <Layers className="h-4 w-4" />, component: AdvancedTokenizerModule },
  { id: 'embeddings', number: 4, name: 'Embeddings', short: 'Vectores', icon: <Boxes className="h-4 w-4" />, component: EmbeddingsModule },
  { id: 'architecture', number: 5, name: 'Arquitectura neuronal', short: 'Red', icon: <Network className="h-4 w-4" />, component: ArchitectureModule },
  { id: 'attention', number: 6, name: 'Atención', short: 'Attention', icon: <Eye className="h-4 w-4" />, component: AttentionModule },
  { id: 'explainability', number: 7, name: 'Explicabilidad', short: 'XAI', icon: <Lightbulb className="h-4 w-4" />, component: ExplainabilityModule },
  { id: 'statistics', number: 8, name: 'Estadísticas', short: 'Stats', icon: <BarChart3 className="h-4 w-4" />, component: StatisticsModule },
  { id: 'comparison', number: 9, name: 'Comparación Humano/IA', short: 'Comparar', icon: <GitCompareArrows className="h-4 w-4" />, component: ComparisonModule },
  { id: 'full-flow', number: 10, name: 'Flujo completo', short: 'Pipeline', icon: <Waypoints className="h-4 w-4" />, component: FullFlowModule },
]
