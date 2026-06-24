"""
Motor de análisis lingüístico y de detección IA/Humano (lado servidor).

Replica en Python la lógica del frontend para que la API pueda usarse de
forma independiente (p. ej. desde notebooks, scripts o integraciones). Las
métricas y el clasificador interpretable son idénticos en espíritu al cliente.

Diseño consciente: NO depende de modelos pesados. Si `scikit-learn` está
instalado se usa para PCA; si no, hay un fallback con numpy puro. Esto mantiene
la API funcional con `pip install fastapi uvicorn numpy`.
"""

from __future__ import annotations

import math
import re
from collections import Counter
from dataclasses import dataclass, field
from typing import Dict, List

import numpy as np

# ----------------------------------------------------------------------------
# Constantes lingüísticas
# ----------------------------------------------------------------------------

STOPWORDS = {
    "el", "la", "los", "las", "un", "una", "unos", "unas", "de", "del", "a", "al",
    "y", "o", "u", "e", "que", "en", "con", "por", "para", "se", "su", "sus", "lo",
    "le", "les", "me", "te", "nos", "os", "es", "son", "fue", "ser", "estar", "este",
    "esta", "estos", "estas", "ese", "esa", "eso", "como", "más", "pero", "si", "no",
    "ya", "muy", "también", "sin", "sobre", "entre", "cuando", "donde", "porque",
    "desde", "hasta", "mientras", "aunque", "cada", "todo", "toda",
}

AI_MARKERS = [
    "además", "sin embargo", "por lo tanto", "en conclusión", "es importante destacar",
    "cabe destacar", "en resumen", "por otro lado", "en primer lugar", "asimismo",
    "de igual manera", "en este sentido", "es fundamental", "desempeña un papel",
    "juega un papel", "en el mundo actual", "en la actualidad", "es esencial",
    "vale la pena", "en última instancia", "no obstante", "en definitiva",
]

HUMAN_MARKERS = [
    "jaja", "jeje", "jaj", "xd", "o sea", "la verdad", "tipo", "onda", "posta",
    "che", "wey", "güey", "tío", "vale", "pues", "bueno", "nada", "en plan",
    "la neta", "chido", "uff", "obvio", "porfa", "igual", "rollo", "mmm", "eh",
]

WORD_RE = re.compile(r"[^\W\d_]+", re.UNICODE)
TOKEN_RE = re.compile(r"[^\W\d_]+|\d+(?:[.,]\d+)?|[^\s\w]", re.UNICODE)


# ----------------------------------------------------------------------------
# Utilidades
# ----------------------------------------------------------------------------

def _hash_string(s: str) -> int:
    """FNV-1a de 32 bits (idéntico al del frontend)."""
    h = 0x811C9DC5
    for ch in s:
        h ^= ord(ch)
        h = (h * 0x01000193) & 0xFFFFFFFF
    return h


def _sigmoid(x: float) -> float:
    return 1.0 / (1.0 + math.exp(-x))


def _clamp(v: float, lo: float = 0.0, hi: float = 1.0) -> float:
    return max(lo, min(hi, v))


def _map_range(v, in_min, in_max, out_min, out_max):
    if in_max == in_min:
        return out_min
    t = _clamp((v - in_min) / (in_max - in_min))
    return out_min + t * (out_max - out_min)


def words(text: str) -> List[str]:
    return WORD_RE.findall(text)


def sentences(text: str) -> List[str]:
    parts = re.split(r"(?<=[.!?…])\s+|\n+", text)
    return [p.strip() for p in parts if p.strip()]


def tokenize(text: str) -> List[Dict]:
    out = []
    for i, t in enumerate(TOKEN_RE.findall(text)):
        if WORD_RE.fullmatch(t):
            kind = "word"
        elif re.fullmatch(r"\d+(?:[.,]\d+)?", t):
            kind = "number"
        else:
            kind = "punct"
        out.append({
            "text": t,
            "index": i,
            "kind": kind,
            "id": 1000 + (_hash_string(t.lower()) % 49000),
        })
    return out


# ----------------------------------------------------------------------------
# Estadísticas
# ----------------------------------------------------------------------------

@dataclass
class Stats:
    characters: int = 0
    charactersNoSpaces: int = 0
    words: int = 0
    uniqueWords: int = 0
    sentences: int = 0
    tokens: int = 0
    lexicalDensity: float = 0.0
    typeTokenRatio: float = 0.0
    avgSentenceLength: float = 0.0
    avgWordLength: float = 0.0
    sentenceLengthStd: float = 0.0
    entropy: float = 0.0
    normalizedEntropy: float = 0.0
    complexity: float = 0.0
    repetitionRate: float = 0.0
    wordFrequencies: List[Dict] = field(default_factory=list)
    bigrams: List[Dict] = field(default_factory=list)
    trigrams: List[Dict] = field(default_factory=list)


def _ngrams(tokens: List[str], n: int) -> List[Dict]:
    grams = [" ".join(tokens[i:i + n]) for i in range(len(tokens) - n + 1)]
    counter = Counter(grams)
    return [{"gram": g, "count": c} for g, c in counter.most_common()]


def compute_stats(text: str) -> Stats:
    s = Stats()
    word_list = words(text)
    lower = [w.lower() for w in word_list]
    sent_list = sentences(text)
    toks = tokenize(text)

    s.characters = len(text)
    s.charactersNoSpaces = len(re.sub(r"\s", "", text))
    s.words = len(word_list)
    s.tokens = len(toks)
    s.sentences = len(sent_list)

    freq = Counter(lower)
    s.uniqueWords = len(freq)
    s.wordFrequencies = [
        {"word": w, "count": c, "freq": (c / s.words if s.words else 0)}
        for w, c in freq.most_common(15)
    ]

    # Entropía de Shannon
    if s.words:
        probs = np.array([c / s.words for c in freq.values()])
        s.entropy = float(-(probs * np.log2(probs)).sum())
    max_entropy = math.log2(s.uniqueWords) if s.uniqueWords > 1 else 1.0
    s.normalizedEntropy = _clamp(s.entropy / max_entropy)

    sent_lengths = [len(words(x)) for x in sent_list]
    sent_lengths = [n for n in sent_lengths if n > 0]
    s.avgSentenceLength = float(np.mean(sent_lengths)) if sent_lengths else 0.0
    s.sentenceLengthStd = float(np.std(sent_lengths)) if len(sent_lengths) > 1 else 0.0
    s.avgWordLength = float(np.mean([len(w) for w in word_list])) if word_list else 0.0

    content = [w for w in lower if w not in STOPWORDS]
    s.lexicalDensity = len(content) / s.words if s.words else 0.0
    s.typeTokenRatio = s.uniqueWords / s.words if s.words else 0.0
    s.repetitionRate = (s.words - s.uniqueWords) / s.words if s.words else 0.0

    s.complexity = _clamp(
        0.30 * _clamp(s.avgSentenceLength / 30)
        + 0.20 * _clamp(s.avgWordLength / 8)
        + 0.25 * s.typeTokenRatio
        + 0.25 * s.normalizedEntropy
    ) * 100

    s.bigrams = _ngrams(lower, 2)[:12]
    s.trigrams = _ngrams(lower, 3)[:10]
    return s


# ----------------------------------------------------------------------------
# Detector IA vs Humano (modelo lineal interpretable)
# ----------------------------------------------------------------------------

def _count_markers(text: str, markers: List[str]) -> int:
    n = 0
    for m in markers:
        n += len(re.findall(rf"(^|\W){re.escape(m)}(\W|$)", text, re.IGNORECASE))
    return n


def build_factors(text: str, s: Stats) -> List[Dict]:
    lower = text.lower()
    wc = max(s.words, 1)
    cv = s.sentenceLengthStd / s.avgSentenceLength if s.avgSentenceLength > 0 else 0.0
    ai_markers = _count_markers(lower, AI_MARKERS)
    human_markers = _count_markers(lower, HUMAN_MARKERS)
    ai_per100 = ai_markers / wc * 100
    human_per100 = human_markers / wc * 100

    exclam = len(re.findall(r"[!?¡¿]{2,}|\.{3,}", text))
    emojis = len(re.findall(r"[\U0001F300-\U0001FAFF☀-➿]", text))
    lower_starts = sum(1 for x in sentences(text) if re.match(r"^[a-záéíóúñ]", x))
    informal = exclam + emojis + lower_starts
    punct_variety = len(set(re.findall(r"[.,;:!?¡¿\"'()\-—…]", text)))

    factors: List[Dict] = []

    def add(key, label, value, display, contribution, expl):
        factors.append({
            "key": key, "label": label, "value": round(float(value), 3),
            "display": display, "contribution": round(float(contribution), 3),
            "direction": "ai" if contribution >= 0 else "human", "explanation": expl,
        })

    ai_ness = _clamp(1 - cv / 0.65)
    add("burstiness", "Variabilidad en longitud de oración", round(cv, 2), f"CV {round(cv, 2)}",
        _map_range(ai_ness, 0, 1, -0.9, 1.7),
        "Oraciones muy uniformes (patrón IA)." if ai_ness > 0.5 else "Oraciones de longitud variable (humano).")

    ai_ness = _clamp(s.repetitionRate / 0.35)
    add("repetition", "Repetición de vocabulario", round(s.repetitionRate * 100, 1),
        f"{round(s.repetitionRate * 100, 1)}%", _map_range(ai_ness, 0, 1, -0.3, 1.3),
        "Reutiliza muchas palabras." if ai_ness > 0.5 else "Vocabulario variado.")

    ai_ness = _clamp(1 - _map_range(s.typeTokenRatio, 0.35, 0.85, 0, 1))
    add("diversity", "Diversidad léxica (TTR)", round(s.typeTokenRatio, 2), str(round(s.typeTokenRatio, 2)),
        _map_range(ai_ness, 0, 1, -0.8, 0.9),
        "Diversidad léxica moderada/baja." if ai_ness > 0.5 else "Alta diversidad léxica (humano).")

    ai_ness = _clamp(1 - _map_range(s.normalizedEntropy, 0.6, 0.98, 0, 1))
    add("entropy", "Entropía del texto", round(s.entropy, 2), f"{round(s.entropy, 2)} bits",
        _map_range(ai_ness, 0, 1, -0.5, 0.8),
        "Distribución predecible." if ai_ness > 0.5 else "Distribución rica e impredecible.")

    ai_ness = _clamp(ai_per100 / 2.5)
    add("ai_markers", "Conectores formales tipo IA", ai_markers, f"{ai_markers} ({round(ai_per100,1)}/100)",
        _map_range(ai_ness, 0, 1, -0.1, 1.6),
        f"Usa {ai_markers} conector(es) de relleno típicos de IA." if ai_markers else "No abusa de conectores de relleno.")

    human_ness = _clamp(human_per100 / 1.5)
    add("colloquial", "Expresiones coloquiales", human_markers, str(human_markers),
        -_map_range(human_ness, 0, 1, 0, 1.8),
        f"Contiene {human_markers} expresión(es) coloquial(es)." if human_markers else "Sin expresiones coloquiales.")

    human_ness = _clamp(informal / 3)
    add("informality", "Marcas de informalidad / errores", informal, str(informal),
        -_map_range(human_ness, 0, 1, 0, 1.4),
        "Puntuación enfática/emojis/minúsculas (humano)." if informal else "Puntuación y mayúsculas regulares (IA).")

    ai_ness = _clamp(_map_range(punct_variety, 2, 7, 0, 1)) * (1.0 if informal == 0 else 0.4)
    add("punctuation", "Pulcritud de la puntuación", punct_variety, f"{punct_variety} signos",
        _map_range(ai_ness, 0, 1, -0.2, 0.6),
        "Puntuación variada y pulida." if ai_ness > 0.5 else "Puntuación irregular o limitada.")

    return factors


def detect(text: str, s: Stats) -> Dict:
    factors = build_factors(text, s)
    bias = -0.25
    logit = bias + sum(f["contribution"] for f in factors)
    ai_p = _sigmoid(logit)

    ai_prob = round(ai_p * 100, 1)
    human_prob = round((1 - ai_p) * 100, 1)

    margin = abs(ai_p - 0.5) * 2
    evidence = _clamp(_map_range(s.words, 8, 120, 0.3, 1))
    confidence = round(_clamp(margin * 0.7 + evidence * 0.3) * 49 + 50)

    if ai_prob >= 65:
        label, verdict = "IA", "Probablemente generado por IA"
    elif ai_prob <= 40:
        label, verdict = "Humano", "Probablemente escrito por un humano"
    else:
        label, verdict = "Incierto", "Resultado incierto — señales mixtas"

    top = sorted(factors, key=lambda f: abs(f["contribution"]), reverse=True)[:3]
    drivers = ", ".join(
        f"«{f['label']}» ({f['display']}, empuja {'hacia IA' if f['contribution'] >= 0 else 'hacia humano'})"
        for f in top
    )
    subject = (
        f"El modelo estima un {ai_prob}% de probabilidad de IA"
        if label == "IA" else
        f"El modelo estima un {round(100 - ai_prob, 1)}% de probabilidad humana"
        if label == "Humano" else
        f"El modelo no encuentra evidencia concluyente ({ai_prob}% IA)"
    )
    tail = " Atención: el texto es muy corto, fiabilidad limitada." if s.words < 15 else ""
    explanation = (
        f"{subject}. Los factores más influyentes fueron: {drivers}. "
        f"Recuerda que la detección es probabilística y puede equivocarse.{tail}"
    )

    return {
        "aiProbability": ai_prob,
        "humanProbability": human_prob,
        "confidence": confidence,
        "label": label,
        "verdict": verdict,
        "factors": factors,
        "explanation": explanation,
    }


# ----------------------------------------------------------------------------
# Embeddings + PCA
# ----------------------------------------------------------------------------

def embed_token(token: str, dim: int = 16) -> List[float]:
    base = token.lower()
    seed = _hash_string(base)
    rng = np.random.default_rng(seed)
    r = rng.uniform(-1, 1, dim)
    len_signal = math.tanh((len(base) - 5) / 5)
    char_signal = math.sin(ord(base[0]) if base else 97)
    vec = []
    for i in range(dim):
        mod = len_signal if i % 4 == 0 else char_signal if i % 4 == 1 else 0.0
        vec.append(round(float(r[i] * 0.8 + mod * 0.4), 3))
    return vec


def _pca_2d(matrix: np.ndarray):
    """PCA a 2D. Usa sklearn si está disponible; si no, numpy puro."""
    if matrix.shape[0] < 2:
        return np.zeros((matrix.shape[0], 2)), [0.0, 0.0]
    try:
        from sklearn.decomposition import PCA  # type: ignore
        pca = PCA(n_components=2)
        pts = pca.fit_transform(matrix)
        return pts, [float(x) for x in pca.explained_variance_ratio_[:2]]
    except Exception:
        centered = matrix - matrix.mean(axis=0)
        cov = np.cov(centered, rowvar=False)
        vals, vecs = np.linalg.eigh(cov)
        order = np.argsort(vals)[::-1]
        comps = vecs[:, order[:2]]
        pts = centered @ comps
        total = vals.sum() or 1
        ev = [float(vals[order[0]] / total), float(vals[order[1]] / total)]
        return pts, ev


def build_embeddings(tokens: List[str], dim: int = 16) -> Dict:
    seen, unique = set(), []
    for t in tokens:
        k = t.lower()
        if k not in seen:
            seen.add(k)
            unique.append(t)
    use = unique[:40]
    if not use:
        return {"tokens": [], "matrix": [], "dim": dim, "projection2d": [], "explainedVariance": [0, 0]}
    matrix = np.array([embed_token(t, dim) for t in use])
    pts, ev = _pca_2d(matrix)
    projection = [{"x": float(pts[i][0]), "y": float(pts[i][1]), "token": use[i]} for i in range(len(use))]
    return {
        "tokens": use,
        "matrix": matrix.round(3).tolist(),
        "dim": dim,
        "projection2d": projection,
        "explainedVariance": ev,
    }


# ----------------------------------------------------------------------------
# Atención (scaled dot-product simplificada)
# ----------------------------------------------------------------------------

def _softmax(x: np.ndarray) -> np.ndarray:
    e = np.exp(x - x.max())
    return e / (e.sum() or 1)


def build_attention(tokens: List[str], heads: int = 4) -> Dict:
    use = tokens[:24]
    n = len(use)
    if n == 0:
        return {"tokens": [], "matrix": [], "heads": heads, "perHead": []}
    dim = 16
    base = np.array([embed_token(t, dim) for t in use])
    per_head = []
    for h in range(heads):
        rng = np.random.default_rng(_hash_string(f"head{h}"))
        proj = rng.uniform(-1, 1, dim)
        vecs = base * proj
        scale = math.sqrt(dim)
        mat = np.zeros((n, n))
        for i in range(n):
            scores = np.zeros(n)
            for j in range(n):
                s = float(vecs[i] @ vecs[j]) / scale
                if i == j:
                    s += 0.6
                if use[i].lower() == use[j].lower() and i != j:
                    s += 0.8
                s += max(0.0, 0.4 - abs(i - j) * 0.08)
                scores[j] = s
            mat[i] = _softmax(scores)
        per_head.append(mat)
    avg = np.mean(per_head, axis=0)
    return {
        "tokens": use,
        "matrix": avg.round(4).tolist(),
        "heads": heads,
        "perHead": [m.round(4).tolist() for m in per_head],
    }


# ----------------------------------------------------------------------------
# Comparación
# ----------------------------------------------------------------------------

REFERENCE = {
    "ttr": {"human": 0.72, "ai": 0.55},
    "normalizedEntropy": {"human": 0.90, "ai": 0.78},
    "avgSentenceLength": {"human": 17, "ai": 22},
    "repetitionRate": {"human": 0.12, "ai": 0.28},
    "burstiness": {"human": 0.62, "ai": 0.32},
    "complexity": {"human": 58, "ai": 66},
}


def build_comparison(s: Stats) -> List[Dict]:
    cv = s.sentenceLengthStd / s.avgSentenceLength if s.avgSentenceLength > 0 else 0.0
    rows = [
        ("Diversidad léxica", s.typeTokenRatio, REFERENCE["ttr"], 1),
        ("Entropía (norm.)", s.normalizedEntropy, REFERENCE["normalizedEntropy"], 1),
        ("Longitud media", s.avgSentenceLength, REFERENCE["avgSentenceLength"], 35),
        ("Repetición", s.repetitionRate, REFERENCE["repetitionRate"], 0.6),
        ("Variabilidad (burst.)", cv, REFERENCE["burstiness"], 1),
        ("Complejidad", s.complexity, REFERENCE["complexity"], 100),
    ]
    out = []
    for metric, current, ref, mx in rows:
        out.append({
            "metric": metric,
            "current": round(float(current), 2),
            "human": round(float(ref["human"]), 2),
            "ai": round(float(ref["ai"]), 2),
            "normalizedCurrent": round(_clamp(current / mx) * 100),
            "normalizedHuman": round(_clamp(ref["human"] / mx) * 100),
            "normalizedAi": round(_clamp(ref["ai"] / mx) * 100),
        })
    return out


# ----------------------------------------------------------------------------
# Orquestador
# ----------------------------------------------------------------------------

def analyze(text: str) -> Dict:
    text = (text or "").strip()
    toks = tokenize(text)
    s = compute_stats(text)
    detection = detect(text, s)
    word_tokens = [t["text"] for t in toks if t["kind"] in ("word", "number")]
    nonspace = [t["text"] for t in toks if t["kind"] != "space"]
    return {
        "text": text,
        "tokens": toks,
        "stats": s.__dict__,
        "detection": detection,
        "embeddings": build_embeddings(word_tokens),
        "attention": build_attention(nonspace),
        "comparison": build_comparison(s),
    }
