#!/bin/sh
# verifica.sh <url> <comando di riavvio> — il giro del runbook (docs/deploy-vm.md, «Verifiche») attraverso nginx, comune
# a prova-vm.sh (contenitori) e prova-vm-locale.sh (senza Docker): l'app e l'API dal nome di EPM, il vecchio prefisso
# che rimanda alla radice, il giro end-to-end del Comune d'esempio, un riavvio del servizio e il piano che resta.
# Vuole EPM_PASSWORD, la password di admin del primo avvio.
set -eu
URL=$1
RIAVVIA=$2
RADICE=$(cd "$(dirname "$0")/../.." && pwd)

aspetta() {
  for _ in $(seq 1 120); do
    curl -fsS "$URL/api/salute" >/dev/null 2>&1 && return 0
    sleep 0.5
  done
  echo "EPM non risponde su $URL"; return 1
}

aspetta
curl -fsS "$URL/" | grep -qi '<!doctype html' || { echo "l'app non arriva attraverso nginx"; exit 1; }
[ "$(curl -s -o /dev/null -w '%{http_code}' "$URL/perform/vecchia/pagina")" = 301 ] || { echo "il vecchio prefisso non rimanda"; exit 1; }
echo "nginx: l'app e il vecchio prefisso"

piano=$(EPM_URL=$URL node "$RADICE/esempi/comune-esempio/prove/giro.mjs" | tee /dev/stderr | sed -n 's#.*il piano: /piano/##p')
[ -n "$piano" ] || { echo "il giro non ha stampato il piano"; exit 1; }

sh -c "$RIAVVIA"
aspetta
token=$(curl -fsS -H 'content-type: application/json' -d "{\"username\":\"admin\",\"password\":\"$EPM_PASSWORD\"}" "$URL/api/accesso/entrata" | sed -n 's/.*"token":"\([^"]*\)".*/\1/p')
curl -fsS -H "authorization: Bearer $token" "$URL/api/alberi/$piano" | grep -q '"nodi"' || { echo "dopo il riavvio il piano non c'è"; exit 1; }
echo "riavvio: il servizio riparte e il piano resta"
