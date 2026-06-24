/**
 * Paleta de colores para tokens y mapas de calor.
 * Color estable por índice para que cada token tenga su propio color (Módulo 3).
 */

export const TOKEN_PALETTE = [
  '#60a5fa', '#a78bfa', '#34d399', '#f472b6', '#fbbf24',
  '#22d3ee', '#fb7185', '#c084fc', '#4ade80', '#f59e0b',
  '#38bdf8', '#e879f9', '#2dd4bf', '#facc15', '#818cf8',
]

export function tokenColor(index: number): string {
  return TOKEN_PALETTE[index % TOKEN_PALETTE.length]
}

/** Convierte un valor 0..1 en color del heatmap (azul → violeta → magenta). */
export function heatColor(t: number): string {
  const v = Math.max(0, Math.min(1, t))
  // interpolación en HSL: 220° (azul) → 280° (violeta) → 320° (magenta)
  const hue = 220 - v * 100 + (v > 0.5 ? (v - 0.5) * 80 : 0)
  const light = 18 + v * 52
  const sat = 70 + v * 25
  return `hsl(${hue}, ${sat}%, ${light}%)`
}

/** Color para una probabilidad IA (0..100): verde→ámbar→rojo. */
export function aiProbColor(pct: number): string {
  const t = Math.max(0, Math.min(100, pct)) / 100
  const hue = (1 - t) * 150 // 150°=verde, 0°=rojo
  return `hsl(${hue}, 80%, 55%)`
}
