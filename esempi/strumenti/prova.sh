#!/usr/bin/env bash
# prova.sh <pacchetto> — il giro end-to-end di un pacchetto d'esempio (R4): un database vuoto nuovo sullo stesso server
# di DATABASE_URL, il binario avviato col pacchetto sulla porta 8118, il giro, poi il binario fermato e il database
# tolto. Lo usa `make prove-esempi`; il binario è quello di `cargo build -p ordito-epm` in CARGO_TARGET_DIR.
set -euo pipefail
nome="$1"
radice="$(cd "$(dirname "$0")/../.." && pwd)"
binario="${CARGO_TARGET_DIR:?}/debug/ordito-epm"
porta="${EPM_PORTA_PROVE:-8118}"
db="epm_giro_${nome//-/_}"
server="${DATABASE_URL%/*}"
password="$(openssl rand -hex 16)"
cartella="$(mktemp -d)"

psql "$server/postgres" -qc "drop database if exists $db" -c "create database $db" >/dev/null 2>&1
fine() {
  [[ -n "${pid:-}" ]] && kill "$pid" 2>/dev/null && wait "$pid" 2>/dev/null || true
  psql "$server/postgres" -qc "drop database if exists $db" >/dev/null || true
  rm -rf "$cartella"
}
trap fine EXIT

DATABASE_URL="$server/$db" PORTA="$porta" ORDITO_ADMIN_PASSWORD="$password" EPM_PACCHETTO="$radice/esempi/$nome" \
  ORDITO_FILE_DIR="$cartella/file" ORDITO_CACHE_DIR="$cartella/cache" "$binario" > "$cartella/server.log" 2>&1 &
pid=$!
for _ in $(seq 1 60); do
  curl -sf "http://127.0.0.1:$porta/api/salute" >/dev/null && break
  kill -0 "$pid" 2>/dev/null || { cat "$cartella/server.log"; exit 1; }
  sleep 0.5
done
EPM_URL="http://127.0.0.1:$porta" EPM_PASSWORD="$password" node "$radice/esempi/$nome/prove/giro.mjs" || { tail -20 "$cartella/server.log"; exit 1; }
