"""
Clasificador en PyTorch (opcional).

Demuestra el uso real de PyTorch construyendo una pequeña red feed-forward que
toma las contribuciones de los rasgos lingüísticos y produce dos logits
(IA / humano). Para que funcione SIN entrenamiento ni datasets, los pesos se
inicializan de forma que reproduzcan el modelo lineal interpretable de
`analysis.py` (los rasgos ya vienen orientados "hacia IA").

Si PyTorch no está instalado, `TorchDetector.available` es False y la API usa
el detector de numpy puro. Así el backend nunca deja de funcionar.
"""

from __future__ import annotations

from typing import Dict, List, Optional

try:  # PyTorch es opcional
    import torch
    import torch.nn as nn

    _TORCH_OK = True
except Exception:  # pragma: no cover
    _TORCH_OK = False


class _MLP:  # placeholder de tipo cuando torch no está
    pass


if _TORCH_OK:

    class AITextClassifier(nn.Module):
        """MLP minúsculo: rasgos → capa oculta (tanh) → 2 logits (softmax)."""

        def __init__(self, n_features: int, hidden: int = 8):
            super().__init__()
            self.fc1 = nn.Linear(n_features, hidden)
            self.act = nn.Tanh()
            self.fc2 = nn.Linear(hidden, 2)

            # Inicialización determinista que reproduce el modelo lineal:
            # la primera capa "pasa" las contribuciones, la segunda las suma
            # como logit de la clase IA.
            with torch.no_grad():
                self.fc1.weight.copy_(torch.eye(hidden, n_features))
                self.fc1.bias.zero_()
                w2 = torch.zeros(2, hidden)
                w2[0, :] = 1.0   # clase IA = suma de contribuciones
                w2[1, :] = -1.0  # clase humano = opuesto
                self.fc2.weight.copy_(w2)
                self.fc2.bias.copy_(torch.tensor([-0.25, 0.25]))  # sesgo

        def forward(self, x):  # type: ignore
            return self.fc2(self.act(self.fc1(x)))


class TorchDetector:
    """Envoltorio que aplica el clasificador PyTorch sobre las contribuciones."""

    def __init__(self) -> None:
        self.available = _TORCH_OK
        self.model: Optional[object] = None

    def _ensure(self, n_features: int) -> None:
        if self.available and self.model is None:
            self.model = AITextClassifier(n_features)  # type: ignore
            self.model.eval()  # type: ignore

    def predict(self, factors: List[Dict]) -> Optional[Dict]:
        """Devuelve probabilidades usando PyTorch, o None si no está disponible."""
        if not self.available:
            return None
        contributions = [f["contribution"] for f in factors]
        self._ensure(len(contributions))
        with torch.no_grad():  # type: ignore
            x = torch.tensor([contributions], dtype=torch.float32)  # type: ignore
            logits = self.model(x)  # type: ignore
            probs = torch.softmax(logits, dim=1)[0]  # type: ignore
            ai_p = float(probs[0])
        return {
            "aiProbability": round(ai_p * 100, 1),
            "humanProbability": round((1 - ai_p) * 100, 1),
            "engine": "pytorch",
        }


# Instancia única reutilizable
torch_detector = TorchDetector()


def transformers_available() -> bool:
    """Indica si Hugging Face Transformers está disponible (tokenización BPE real)."""
    try:
        import transformers  # noqa: F401

        return True
    except Exception:
        return False
