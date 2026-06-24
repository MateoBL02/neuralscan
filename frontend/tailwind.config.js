/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Paleta futurista (TensorBoard / Gemini / Claude inspired)
        ink: {
          900: '#070b16',
          800: '#0b1120',
          700: '#0f172a',
          600: '#141d33',
          500: '#1b2740',
        },
        ai: {
          DEFAULT: '#f43f5e', // rojo/rosa = IA
          soft: '#fb7185',
        },
        human: {
          DEFAULT: '#10b981', // verde esmeralda = Humano
          soft: '#34d399',
        },
        brand: {
          50: '#eef6ff',
          100: '#d9ecff',
          300: '#7cc0ff',
          400: '#4aa6ff',
          500: '#2b8bff',
          600: '#1f6fe0',
          700: '#1a57b8',
        },
        accent: {
          violet: '#8b5cf6',
          cyan: '#22d3ee',
          amber: '#f59e0b',
          fuchsia: '#d946ef',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Segoe UI', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(43,139,255,0.45)',
        'glow-violet': '0 0 40px -8px rgba(139,92,246,0.5)',
        card: '0 8px 30px -12px rgba(0,0,0,0.6)',
      },
      backgroundImage: {
        grid: 'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
        'radial-fade': 'radial-gradient(ellipse at top, rgba(43,139,255,0.15), transparent 60%)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        shimmer: 'shimmer 2s infinite',
        pulseGlow: 'pulseGlow 2.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
