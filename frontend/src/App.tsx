/**
 * Componente raíz: layout general, navegación entre módulos y panel de texto.
 */

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, ChevronLeft, ChevronRight } from 'lucide-react'
import { AnalysisProvider } from '@/context/AnalysisContext'
import { Sidebar } from '@/components/layout/Sidebar'
import { TextInputPanel } from '@/components/layout/TextInputPanel'
import { MODULES } from '@/modules'

function Shell() {
  const [active, setActive] = useState(MODULES[0].id)
  const [menuOpen, setMenuOpen] = useState(false)

  const index = MODULES.findIndex((m) => m.id === active)
  const current = MODULES[index]
  const Current = current.component

  const go = (dir: -1 | 1) => {
    const next = (index + dir + MODULES.length) % MODULES.length
    setActive(MODULES[next].id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen">
      <Sidebar active={active} onSelect={setActive} open={menuOpen} onClose={() => setMenuOpen(false)} />

      <div className="lg:pl-72">
        {/* Top bar */}
        <header className="sticky top-0 z-20 border-b border-white/10 bg-ink-900/70 backdrop-blur-xl">
          <div className="flex items-center justify-between px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button onClick={() => setMenuOpen(true)} className="rounded-lg p-2 text-slate-300 hover:bg-white/10 lg:hidden">
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-sm font-bold text-white sm:text-base">
                  {current.name}
                </h1>
                <p className="hidden text-xs text-slate-500 sm:block">
                  Detección de texto IA vs Humano · plataforma educativa
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button onClick={() => go(-1)} className="btn-ghost px-2.5 py-2" title="Módulo anterior">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="hidden font-mono text-xs text-slate-500 sm:inline">
                {current.number} / {MODULES.length}
              </span>
              <button onClick={() => go(1)} className="btn-ghost px-2.5 py-2" title="Siguiente módulo">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Contenido */}
        <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
          <TextInputPanel />

          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
            >
              <Current />
            </motion.div>
          </AnimatePresence>

          <footer className="py-6 text-center text-xs text-slate-600">
            NeuralScan · Herramienta educativa de redes neuronales. Los resultados de detección son
            <span className="text-slate-500"> probabilísticos y no constituyen una prueba definitiva.</span>
          </footer>
        </main>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <AnalysisProvider>
      <Shell />
    </AnalysisProvider>
  )
}
