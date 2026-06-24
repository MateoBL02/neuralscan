/**
 * Contexto global de análisis.
 *
 * Mantiene el texto del usuario y el resultado del pipeline. El análisis se
 * recalcula (con un pequeño debounce) cada vez que el texto cambia, y todos
 * los módulos consumen el mismo `AnalysisResult` ⇒ todo se actualiza en
 * tiempo real y de forma sincronizada (Módulo 10).
 */

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { AnalysisResult } from '@/lib/types'
import { analyze } from '@/lib/analyze'
import { DEFAULT_TEXT } from '@/lib/sampleTexts'

interface AnalysisContextValue {
  text: string
  setText: (t: string) => void
  result: AnalysisResult
  isAnalyzing: boolean
  /** Token resaltado de forma global (para vincular módulos) */
  focusToken: number | null
  setFocusToken: (i: number | null) => void
}

const AnalysisContext = createContext<AnalysisContextValue | null>(null)

export function AnalysisProvider({ children }: { children: ReactNode }) {
  const [text, setText] = useState(DEFAULT_TEXT)
  const [debounced, setDebounced] = useState(DEFAULT_TEXT)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [focusToken, setFocusToken] = useState<number | null>(null)

  // Debounce del texto para no recalcular en cada pulsación
  useEffect(() => {
    if (text === debounced) return
    setIsAnalyzing(true)
    const id = setTimeout(() => {
      setDebounced(text)
      setIsAnalyzing(false)
    }, 250)
    return () => clearTimeout(id)
  }, [text, debounced])

  const result = useMemo(() => {
    const r = analyze(debounced || ' ')
    r.computedAt = Date.now()
    return r
  }, [debounced])

  const value = useMemo(
    () => ({ text, setText, result, isAnalyzing, focusToken, setFocusToken }),
    [text, result, isAnalyzing, focusToken],
  )

  return <AnalysisContext.Provider value={value}>{children}</AnalysisContext.Provider>
}

export function useAnalysis(): AnalysisContextValue {
  const ctx = useContext(AnalysisContext)
  if (!ctx) throw new Error('useAnalysis debe usarse dentro de <AnalysisProvider>')
  return ctx
}
