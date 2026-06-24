# 🧠 NeuralScan — Detector de Texto IA vs Humano

Plataforma web **moderna, profesional y educativa** para detectar si un texto fue
**generado por Inteligencia Artificial** o **escrito por un humano**, y para
**visualizar por dentro** cómo una red neuronal moderna procesa el lenguaje:
tokenización, embeddings, atención y clasificación.

> ⚠️ **Aviso importante:** la detección de texto IA es **probabilística, no
> definitiva**. Ningún detector es perfecto: pueden producirse falsos positivos
> y falsos negativos. Los resultados son orientativos, **nunca una prueba
> concluyente**. Esta herramienta tiene fines **educativos**.

![stack](https://img.shields.io/badge/React-18-61dafb) ![ts](https://img.shields.io/badge/TypeScript-5-3178c6) ![tailwind](https://img.shields.io/badge/Tailwind-3-38bdf8) ![fastapi](https://img.shields.io/badge/FastAPI-0.115-009688) ![pytorch](https://img.shields.io/badge/PyTorch-opcional-ee4c2c)

---

## ✨ Los 10 módulos

| # | Módulo | Qué muestra |
|---|--------|-------------|
| 1 | **Detector IA vs Humano** | Probabilidad IA / humano, confianza, clasificación y rasgos analizados |
| 2 | **Visualizador de Tokenización** | Tokens paso a paso + nº de tokens, palabras, caracteres, frases, densidad léxica |
| 3 | **Tokenización Avanzada** | 4 capas: palabras · subpalabras · BPE · Transformer (con IDs), coloreadas |
| 4 | **Embeddings** | Vector por token, matriz, mapa de calor, tabla y proyección **PCA 2D** |
| 5 | **Arquitectura Neuronal** | Diagrama animado del flujo: Input → Embedding → Encoder → Attention → Dense → Output |
| 6 | **Atención** | Matriz de atención (heatmap), por cabeza, con desglose interactivo y barras |
| 7 | **Explicabilidad (XAI)** | Factores que empujan a IA / humano + explicación en lenguaje natural |
| 8 | **Estadísticas Lingüísticas** | Frecuencias, n-gramas, entropía, diversidad, complejidad… con gráficas |
| 9 | **Comparación Humano vs IA** | Tabla + **gráfico radar** frente a perfiles de referencia |
| 10 | **Flujo Completo** | Animación del pipeline de extremo a extremo, en tiempo real |

Todo se **recalcula en tiempo real** mientras escribes: cambiar el texto actualiza
los 10 módulos de forma sincronizada.

---

## 🏗️ Arquitectura

```
redes neuronales/
├── frontend/          # App React + TS + Tailwind (FUNCIONA SOLA, sin backend)
│   └── src/
│       ├── lib/       # Motor de análisis en TypeScript (el "cerebro")
│       ├── components/modules/   # Un componente por módulo (1..10)
│       ├── components/layout/    # Sidebar, panel de texto, header
│       └── context/   # Estado global de análisis (tiempo real)
└── backend/           # API FastAPI + PyTorch (OPCIONAL, motor de ML en servidor)
    └── app/
        ├── analysis.py   # Motor de análisis en Python (espejo del frontend)
        ├── model.py      # Clasificador PyTorch (opcional, con fallback numpy)
        └── main.py       # Endpoints REST
```

**Decisión de diseño:** el frontend implementa **todo el análisis en el navegador**
(TypeScript determinista), por lo que **arranca y funciona al instante** sin
depender del backend. El backend FastAPI/PyTorch es una **capa opcional** para
quien quiera el motor de ML del lado del servidor (PyTorch, scikit-learn,
Hugging Face).

---

## 🚀 Puesta en marcha rápida

### Opción A — Solo frontend (recomendado, todo funciona)

```bash
cd frontend
npm install
npm run dev
```

Abre **http://localhost:5173** 🎉

### Opción B — Frontend + Backend (motor de ML en servidor)

Terminal 1 — backend:
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Docs interactivas (Swagger): **http://localhost:8000/docs**

Terminal 2 — frontend (el proxy `/api` ya apunta a `:8000`):
```bash
cd frontend
npm install
npm run dev
```

> Para activar **PyTorch** y **Hugging Face** reales, descomenta `torch` y
> `transformers` en `backend/requirements.txt` y reinstala. El backend funciona
> igualmente sin ellos (fallback en numpy puro).

---

## 🛠️ Tecnologías

**Frontend:** React 18 · TypeScript · TailwindCSS · Framer Motion · Recharts · D3
**Backend:** Python · FastAPI · Uvicorn · Pydantic
**Machine Learning:** PyTorch *(opcional)* · Transformers / Hugging Face *(opcional)* · scikit-learn · NumPy
**Visualización:** PCA · heatmaps interactivos · diagramas neuronales animados · radar

**Diseño UI/UX:** modo oscuro, *glassmorphism*, animaciones suaves, dashboard
profesional y *responsive* (móvil y escritorio), inspirado en ChatGPT, Claude,
Gemini y TensorBoard.

---

## 🔬 ¿Cómo funciona el detector? (transparencia)

No es una caja negra: es un **modelo lineal interpretable** (estilo regresión
logística) sobre rasgos lingüísticos legibles. Cada rasgo aporta una
**contribución firmada** hacia "IA" o "humano":

- **Variabilidad de longitud de oración** (*burstiness*) — los humanos varían más.
- **Repetición de vocabulario** y **diversidad léxica** (TTR).
- **Entropía** de la distribución de palabras.
- **Conectores de relleno** típicos de IA («además», «es importante destacar»…).
- **Expresiones coloquiales** y **marcas de informalidad** (señales humanas).
- **Pulcritud de la puntuación**.

La suma de contribuciones pasa por una sigmoide → probabilidad de IA. Como los
rasgos son explícitos, el **Módulo 7 (XAI)** puede explicar exactamente *por qué*.

Los embeddings y la atención son **deterministas** (derivados de un hash estable
del token) para que sean reproducibles y didácticos, sin la opacidad de un
modelo entrenado.

---

## 📚 Uso educativo

Pensado para que un estudiante comprenda, viéndolo:

1. Cómo se **tokeniza** un texto (y por qué hay varias estrategias).
2. Cómo los tokens se convierten en **vectores** (embeddings) y se proyectan a 2D.
3. Qué es la **atención** y cómo cada token "mira" a los demás.
4. Cómo una **red neuronal** combina todo para **clasificar**.
5. Por qué la detección de IA es **difícil y probabilística**.

Prueba los botones **«Ejemplo tipo IA»** y **«Ejemplo tipo Humano»** del panel
de texto para ver las diferencias al instante.

---

## 📄 Licencia

Proyecto educativo. Úsalo y modifícalo libremente con fines de aprendizaje.
