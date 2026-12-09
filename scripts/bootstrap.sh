#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# pnpm keeps its store-operation lock in $XDG_RUNTIME_DIR. On some sandboxes
# that path is read-only, so fall back to a writable temp dir.
if [ -z "${XDG_RUNTIME_DIR:-}" ] || [ ! -w "${XDG_RUNTIME_DIR:-/nonexistent}" ]; then
  export XDG_RUNTIME_DIR="${TMPDIR:-/tmp}/pms-lab-runtime-$(id -u)"
  mkdir -p "$XDG_RUNTIME_DIR" && chmod 700 "$XDG_RUNTIME_DIR"
fi

[ -f .env ] || cp .env.example .env

echo "== postgres"
docker compose up -d --wait

echo "== dependencies"
pnpm install

echo "== migrations"
pnpm db:migrate

echo "== seed"
pnpm db:seed

echo
echo "ready. in two terminals:"
echo "  pnpm api:dev     # http://localhost:4000"
echo "  pnpm demo        # reproduce the three seeded defects"
