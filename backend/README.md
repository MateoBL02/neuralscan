# NeuralScan · Backend (FastAPI)

API REST opcional que expone el motor de análisis de texto IA/Humano.

> El frontend funciona sin este backend. Esta API es para usar el motor desde
> notebooks, scripts u otros clientes, y para activar PyTorch / scikit-learn /
> Hugging Face reales en el servidor.

## Instalación

```bash
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

- Documentación interactiva: http://localhost:8000/docs
- Healthcheck: http://localhost:8000/api/health

## Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/health` | Estado y motores ML disponibles |
| POST | `/api/analyze` | Pipeline completo (tokens, stats, embeddings, atención, detección) |
| POST | `/api/detect` | Solo clasificación IA/Humano + factores |
| POST | `/api/tokenize` | Tokenización + estadísticas básicas |

Cuerpo de la petición: `{ "text": "tu texto aquí" }`

### Ejemplo

```bash
curl -X POST http://localhost:8000/api/detect \
  -H "Content-Type: application/json" \
  -d '{"text":"La inteligencia artificial es fundamental. Además, es importante destacar su impacto."}'
```

## ML opcional

- **scikit-learn** (en `requirements.txt`): PCA real para la proyección 2D.
- **PyTorch** + **Transformers** (comentados en `requirements.txt`): clasificador
  en red neuronal real y tokenización BPE de Hugging Face. Descoméntalos y
  reinstala para activarlos.

Si no están instalados, el backend usa un **fallback en NumPy puro** y sigue
funcionando con normalidad. `/api/health` indica qué motores están activos.

## Estructura

```
backend/app/
├── analysis.py   # Tokenización, estadísticas, detector, embeddings, atención, PCA
├── model.py      # Clasificador PyTorch (opcional) + detección de Transformers
└── main.py       # App FastAPI y endpoints
```
