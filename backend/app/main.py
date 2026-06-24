"""
API FastAPI del detector de texto IA vs Humano.

Expone el motor de análisis para que el frontend (o cualquier cliente) pueda
obtener tokenización, estadísticas, embeddings, atención y la clasificación.

El frontend funciona de forma autónoma sin este backend; la API es una capa
opcional que permite usar PyTorch / scikit-learn reales en el servidor.

Ejecutar:
    uvicorn app.main:app --reload --port 8000
Docs interactivas:  http://localhost:8000/docs
"""

from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from . import __version__, analysis
from .model import torch_detector, transformers_available

app = FastAPI(
    title="NeuralScan API · Detector IA vs Humano",
    description="Análisis lingüístico, tokenización, embeddings, atención y "
    "clasificación IA/Humano. La detección es probabilística, no definitiva.",
    version=__version__,
)

# CORS abierto para desarrollo (Vite en :5173, etc.)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TextRequest(BaseModel):
    text: str = Field(..., description="Texto a analizar", examples=["Hola mundo"])


@app.get("/api/health", tags=["meta"])
def health() -> dict:
    """Estado del servicio y motores de ML disponibles."""
    return {
        "status": "ok",
        "version": __version__,
        "engines": {
            "pytorch": torch_detector.available,
            "transformers": transformers_available(),
            "numpy_fallback": True,
        },
        "disclaimer": "La detección de texto IA es probabilística, no definitiva.",
    }


@app.post("/api/analyze", tags=["analysis"])
def analyze(req: TextRequest) -> dict:
    """Pipeline completo: tokens, estadísticas, embeddings, atención, detección."""
    result = analysis.analyze(req.text)

    # Si PyTorch está disponible, recalcula las probabilidades con la red real
    # y anota qué motor se usó (didáctico).
    torch_pred = torch_detector.predict(result["detection"]["factors"])
    if torch_pred:
        result["detection"]["aiProbability"] = torch_pred["aiProbability"]
        result["detection"]["humanProbability"] = torch_pred["humanProbability"]
        result["detection"]["engine"] = "pytorch"
    else:
        result["detection"]["engine"] = "numpy"
    return result


@app.post("/api/detect", tags=["analysis"])
def detect(req: TextRequest) -> dict:
    """Sólo la clasificación IA/Humano con sus factores explicativos."""
    stats = analysis.compute_stats((req.text or "").strip())
    detection = analysis.detect((req.text or "").strip(), stats)
    torch_pred = torch_detector.predict(detection["factors"])
    if torch_pred:
        detection["aiProbability"] = torch_pred["aiProbability"]
        detection["humanProbability"] = torch_pred["humanProbability"]
        detection["engine"] = "pytorch"
    else:
        detection["engine"] = "numpy"
    return detection


@app.post("/api/tokenize", tags=["analysis"])
def tokenize(req: TextRequest) -> dict:
    """Tokenización + estadísticas básicas."""
    text = (req.text or "").strip()
    return {
        "tokens": analysis.tokenize(text),
        "stats": analysis.compute_stats(text).__dict__,
    }


@app.get("/", tags=["meta"])
def root() -> dict:
    return {
        "name": "NeuralScan API",
        "docs": "/docs",
        "endpoints": ["/api/health", "/api/analyze", "/api/detect", "/api/tokenize"],
    }
