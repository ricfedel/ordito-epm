#!/bin/sh
# La prova del deploy su VM senza Docker (PIANO.md R5), per una macchina Linux con nginx e Postgres: il binario
# release di questa macchina, l'ambiente e la configurazione di nginx di strumenti/vm/ (la porta 80 diventa
# PORTA_NGINX), il pacchetto del Comune d'esempio, un database nuovo su DATABASE_URL. Fa il giro di verifica.sh e
# alla fine ferma il servizio e nginx e toglie il database.
#
#   DATABASE_URL=postgres://utente:password@127.0.0.1:5432/x strumenti/vm/prova-vm-locale.sh
set -eu

QUI=$(cd "$(dirname "$0")" && pwd)
RADICE=$(cd "$QUI/../.." && pwd)
BINARIO=${BINARIO:-${CARGO_TARGET_DIR:?}/release/ordito-epm}
PORTA_NGINX=${PORTA_NGINX:-18110}
PORTA_EPM=${PORTA_EPM:-18080}
SERVER=${DATABASE_URL%/*}
DB=ordito_epm_prova_vm
LAVORO=$(mktemp -d)

[ -x "$BINARIO" ] || { echo "manca $BINARIO: prima cargo build --release -p ordito-epm"; exit 1; }
pulisci() {
  [ -f "$LAVORO/epm.pid" ] && kill "$(cat "$LAVORO/epm.pid")" 2>/dev/null || true
  [ -f "$LAVORO/nginx.pid" ] && kill "$(cat "$LAVORO/nginx.pid")" 2>/dev/null || true
  psql "$SERVER/postgres" -qc "drop database if exists $DB" >/dev/null 2>&1 || true
  rm -rf "$LAVORO"
}
trap pulisci EXIT
psql "$SERVER/postgres" -qc "drop database if exists $DB" -c "create database $DB" >/dev/null 2>&1

EPM_PASSWORD=$(openssl rand -hex 16); export EPM_PASSWORD
sed -e "s#^DATABASE_URL=.*#DATABASE_URL=$SERVER/$DB#" \
    -e "s#^ORDITO_SEGRETO=.*#ORDITO_SEGRETO=$(openssl rand -hex 32)#" \
    -e "s#^PORTA=.*#PORTA=$PORTA_EPM#" \
    -e "s#^ORDITO_FILE_DIR=.*#ORDITO_FILE_DIR=$LAVORO/dati/file#" \
    -e "s#^ORDITO_CACHE_DIR=.*#ORDITO_CACHE_DIR=$LAVORO/dati/varianti#" \
    -e "s#^EPM_PACCHETTO=.*#EPM_PACCHETTO=$RADICE/esempi/comune-esempio#" \
    -e "s/^#ORDITO_ADMIN_PASSWORD=.*/ORDITO_ADMIN_PASSWORD=$EPM_PASSWORD/" \
    "$QUI/epm.env.esempio" > "$LAVORO/epm.env"
cat > "$LAVORO/servizio.sh" <<FINE
#!/bin/sh
[ -f $LAVORO/epm.pid ] && kill "\$(cat $LAVORO/epm.pid)" 2>/dev/null && sleep 1
set -a; . $LAVORO/epm.env; set +a
nohup $BINARIO >> $LAVORO/epm.log 2>&1 &
echo \$! > $LAVORO/epm.pid
FINE
chmod +x "$LAVORO/servizio.sh"

# nginx col file del runbook: solo le porte cambiano.
sed -e "s/listen 80;/listen 127.0.0.1:$PORTA_NGINX;/" -e "s#127.0.0.1:8080#127.0.0.1:$PORTA_EPM#" "$QUI/nginx-epm.conf" > "$LAVORO/epm.conf"
cat > "$LAVORO/nginx.conf" <<FINE
pid $LAVORO/nginx.pid;
error_log $LAVORO/nginx.err;
events {}
http {
  access_log off;
  client_body_temp_path $LAVORO/nginx-tmp;
  proxy_temp_path $LAVORO/nginx-tmp;
  include $LAVORO/epm.conf;
}
FINE
mkdir -p "$LAVORO/nginx-tmp"
nginx -c "$LAVORO/nginx.conf"
"$LAVORO/servizio.sh"
"$QUI/verifica.sh" "http://127.0.0.1:$PORTA_NGINX" "$LAVORO/servizio.sh" || { tail -30 "$LAVORO/epm.log"; exit 1; }
echo "prova-vm-locale: verde"
