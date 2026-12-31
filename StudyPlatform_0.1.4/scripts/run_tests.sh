#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
PYTHONDONTWRITEBYTECODE=1 python -m pytest -q -p no:cacheprovider
(
  cd experiments/browser_web_reference
  npm test
)
