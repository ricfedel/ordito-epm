#!/bin/sh
# La prova del deploy su VM (PIANO.md R5), in contenitori: il binario Linux di `make binario-linux`, l'ambiente e la
# configurazione di nginx di strumenti/vm/, il pacchetto del Comune d'esempio, un Postgres. Fa il giro di
# docs/deploy-vm.md con verifica.sh (giro end-to-end attraverso nginx, riavvio del servizio) e alla fine toglie tutto.
#
#   make binario-linux && make prova-vm
set -eu

QUI=$(cd "$(dirname "$0")" && pwd)
RADICE=$(cd "$QUI/../.." && pwd)
DIST=${DIST_LINUX:-$HOME/.cache/ordito-epm-linux}
NOME=ordito-epm-prova-vm
PORTA_HOST=${PORTA_HOST:-18110}
LAVORO=$(mktemp -d)

[ -x "$DIST/ordito-epm" ] || { echo "manca $DIST/ordito-epm: prima make binario-linux"; exit 1; }

pulisci() {
  docker rm -f "$NOME" "$NOME-pg" >/dev/null 2>&1 || true
  docker network rm "$NOME" >/dev/null 2>&1 || true
  rm -rf "$LAVORO"
}
trap pulisci EXIT
pulisci 2>/dev/null; LAVORO=$(mktemp -d)

EPM_PASSWORD=$(openssl rand -hex 16); export EPM_PASSWORD
sed -e "s#^DATABASE_URL=.*#DATABASE_URL=postgres://epm:epm@$NOME-pg:5432/ordito_epm#" \
    -e "s#^ORDITO_SEGRETO=.*#ORDITO_SEGRETO=$(openssl rand -hex 32)#" \
    -e "s#^ORDITO_FILE_DIR=.*#ORDITO_FILE_DIR=/tmp/dati/file#" \
    -e "s#^ORDITO_CACHE_DIR=.*#ORDITO_CACHE_DIR=/tmp/dati/varianti#" \
    -e "s/^#ORDITO_ADMIN_PASSWORD=.*/ORDITO_ADMIN_PASSWORD=$EPM_PASSWORD/" \
    "$QUI/epm.env.esempio" > "$LAVORO/epm.env"
# Come systemd: l'ambiente dal file, il processo in secondo piano; riavvia ferma e riparte.
cat > "$LAVORO/servizio.sh" <<'FINE'
#!/bin/sh
[ -f /tmp/epm.pid ] && kill "$(cat /tmp/epm.pid)" 2>/dev/null && sleep 1
set -a; . /opt/ordito/epm.env; set +a
nohup /opt/ordito/bin/ordito-epm >> /tmp/epm.log 2>&1 &
echo $! > /tmp/epm.pid
FINE
chmod +x "$LAVORO/servizio.sh"

docker network create "$NOME" >/dev/null
docker run -d --name "$NOME-pg" --network "$NOME" -e POSTGRES_USER=epm -e POSTGRES_PASSWORD=epm -e POSTGRES_DB=ordito_epm postgres:16-alpine >/dev/null
sleep 3
docker run -d --name "$NOME" --network "$NOME" --platform linux/amd64 -p "127.0.0.1:$PORTA_HOST:80" \
  -v "$DIST/ordito-epm:/opt/ordito/bin/ordito-epm:ro" \
  -v "$LAVORO/epm.env:/opt/ordito/epm.env:ro" \
  -v "$RADICE/esempi/comune-esempio:/opt/ordito/pacchetto:ro" \
  -v "$LAVORO/servizio.sh:/opt/ordito/servizio.sh:ro" \
  -v "$QUI/nginx-epm.conf:/etc/nginx/conf.d/default.conf:ro" \
  nginx:1.27 sh -c '/opt/ordito/servizio.sh; exec nginx -g "daemon off;"' >/dev/null

"$QUI/verifica.sh" "http://127.0.0.1:$PORTA_HOST" "docker exec $NOME /opt/ordito/servizio.sh" \
  || { docker exec "$NOME" tail -30 /tmp/epm.log; exit 1; }
echo "prova-vm: verde"
