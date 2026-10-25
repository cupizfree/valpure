#!/usr/bin/env bash
set -euo pipefail
export BASE_URL="${BASE_URL:-http://127.0.0.1:4420}"
node scripts/capture-mockup-layout.mjs
uv run --with opencv-python-headless --with numpy python scripts/extract-mockup-assets.py
uv run --with opencv-python-headless --with numpy python scripts/extract-section-plates.py
npm run build
node scripts/parity-home.mjs
