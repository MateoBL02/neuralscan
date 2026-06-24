# NeuralScan · Frontend

App React + TypeScript + Tailwind. Implementa **todo el análisis en el navegador**
(motor en `src/lib/`), por lo que funciona de forma autónoma sin backend.

## Scripts

```bash
npm install      # instalar dependencias
npm run dev      # servidor de desarrollo (http://localhost:5173)
npm run build    # build de producción (carpeta dist/)
npm run preview  # previsualizar el build
npm run lint     # comprobación de tipos (tsc --noEmit)
```

## Estructura

```
src/
├── lib/                 # Motor de análisis (TypeScript)
│   ├── tokenize.ts      # Tokenización multicapa (palabras, subpalabras, BPE, Transformer)
│   ├── stats.ts         # Estadísticas lingüísticas (entropía, n-gramas, diversidad…)
│   ├── detector.ts      # Clasificador IA/Humano interpretable + explicabilidad
│   ├── embeddings.ts    # Embeddings deterministas
│   ├── attention.ts     # Auto-atención (scaled dot-product simplificada)
│   ├── pca.ts           # PCA a 2D (iteración de potencias)
│   └── analyze.ts       # Orquestador del pipeline completo
├── components/modules/  # Un componente por módulo (1..10)
├── components/layout/   # Sidebar, panel de texto, cabecera
├── components/ui/       # Tarjetas, métricas, badges
└── context/             # Estado global de análisis (tiempo real)
```

## Conexión opcional con el backend

`vite.config.ts` redirige `/api` a `http://localhost:8000`. Si levantas el
backend FastAPI, puedes consumir sus endpoints; el frontend no lo necesita para
funcionar.
