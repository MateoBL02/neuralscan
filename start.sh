#!/usr/bin/env bash
# Arranque rápido de NeuralScan.
#   ./start.sh            -> solo frontend (todo funciona)
#   ./start.sh full       -> backend (FastAPI) + frontend
set -e
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

start_frontend() {
  echo "▶ Frontend (Vite) en http://localhost:5173"
  cd "$ROOT/frontend"
  [ -d node_modules ] || npm install
  npm run dev
}

start_backend() {
  echo "▶ Backend (FastAPI) en http://localhost:8000/docs"
  cd "$ROOT/backend"
  [ -d .venv ] || python3 -m venv .venv
  # shellcheck disable=SC1091
  source .venv/bin/activate
  pip install -q -r requirements.txt
  uvicorn app.main:app --reload --port 8000
}

if [ "${1:-}" = "full" ]; then
  start_backend &
  sleep 2
  start_frontend
else
  start_frontend
fi
