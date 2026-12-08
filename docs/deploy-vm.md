# Ordito EPM su una VM

Il runbook per chi riceve la VM: Ordito EPM come servizio systemd, nginx davanti, Postgres sulla stessa macchina o
accanto. EPM non entra in Tomcat (che esegue solo Java): gira come processo a sé e può prendere la porta che era di
Tomcat, così firewall, monitoraggio e permessi SELinux di nginx verso quella porta restano come sono.

I file d'esempio stanno in `strumenti/vm/`:

| File | Dove va |
| --- | --- |
| il binario (`make binario-linux` o `make binario-arm`) | `/opt/ordito/bin/ordito-epm` |
| il pacchetto del cliente (come `esempi/comune-esempio/`) | `/opt/ordito/pacchetto/` |
| `epm.env.esempio` | `/opt/ordito/epm.env` |
| `ordito-epm.service` | `/etc/systemd/system/ordito-epm.service` |
| `nginx-epm.conf` | `/etc/nginx/conf.d/epm.conf` (Rocky) o `sites-available/` (Debian) |

Il binario è statico (musl): gira su Debian e su Rocky Linux senza librerie aggiunte, con l'app di programmazione
dentro.

## 1. Utente, cartelle, database

```sh
useradd --system --home /opt/ordito --shell /usr/sbin/nologin ordito
mkdir -p /opt/ordito/bin /opt/ordito/pacchetto /opt/ordito/dati/epm/file /opt/ordito/dati/epm/varianti
cp ordito-epm /opt/ordito/bin/ && chmod 755 /opt/ordito/bin/ordito-epm
cp -r pacchetto/. /opt/ordito/pacchetto/
chown -R ordito:ordito /opt/ordito/dati
chown -R root:root /opt/ordito/bin /opt/ordito/pacchetto && chmod -R a+rX /opt/ordito/pacchetto
```

Il database, come utente postgres: `createuser -P epm` e `createdb -O epm ordito_epm`. Le tabelle le crea il binario
al primo avvio, e a ogni avvio applica le migrazioni nuove.

## 2. L'ambiente

```sh
cp epm.env.esempio /opt/ordito/epm.env
chown root:ordito /opt/ordito/epm.env && chmod 640 /opt/ordito/epm.env
```

Da scrivere: `DATABASE_URL`, `ORDITO_SEGRETO` (`openssl rand -base64 48`: senza, i token non sopravvivono a un
riavvio), `PORTA` (quella che era di Tomcat, se la prende) e, solo per il primo avvio, `ORDITO_ADMIN_PASSWORD`.

L'assistente (R11) è spento finché non si scrivono `EPM_AI_URL` e `EPM_AI_MODELLO`. L'URL è quello completo
dell'endpoint; `EPM_AI_PROTOCOLLO` è `chat` (le «chat completions» di un server compatibile, anche interno, come
`http://127.0.0.1:11434/v1/chat/completions`) o `messages` (l'API Messages di Anthropic,
`https://api.anthropic.com/v1/messages`, con `EPM_AI_CHIAVE` e un modello come `claude-opus-5-5`). Al modello vanno i
dati che l'utente che chiede può leggere: l'endpoint si sceglie col cliente, e si decide chi ha il permesso
`_assistente`. Nel registro (`/api/assistente/richieste`) restano chi, che cosa e quanto, non i testi. Se l'endpoint è
fuori dalla VM, il firewall deve lasciarlo raggiungere.

## 3. SELinux

Dove è in Enforcing (`getenforce`):

- `restorecon -R /opt/ordito` dopo aver copiato i file: un `cp` da `/tmp` porta l'etichetta sbagliata e dà 403 con
  permessi Unix perfetti;
- `setsebool -P httpd_can_network_connect 1` se nginx non inoltrava già a quella porta;
- `semanage port -a -t http_port_t -p tcp <porta>` solo se la porta è nuova.

## 4. La porta di Tomcat

Si prende solo se Tomcat serve quell'applicazione e basta:

```sh
systemctl disable --now tomcat
systemctl daemon-reload && systemctl enable --now ordito-epm
```

Se Tomcat ospita altre applicazioni, EPM prende una porta nuova (`PORTA` nell'ambiente e in `proxy_pass`). Se nginx
non c'era e Tomcat ascoltava sulla 80 o sulla 443: meglio mettere nginx davanti; altrimenti
`AmbientCapabilities=CAP_NET_BIND_SERVICE` nel servizio.

## 5. nginx

`nginx-epm.conf`: EPM su un nome suo, tutto a `127.0.0.1` (mai `localhost`, che può risolversi in `::1`). Il prefisso
dell'applicazione di prima (`/perform/` nell'esempio) rimanda alla radice: da cambiare col prefisso vero, o da
togliere. Poi `nginx -t && systemctl reload nginx`.

## 6. Il primo avvio

Al primo avvio su un database vuoto EPM crea l'amministratore `admin` con `ORDITO_ADMIN_PASSWORD` e carica il
pacchetto: moduli, ruoli, alberi, calendario, lingue ed ente. Dopo il primo accesso:

- si toglie `ORDITO_ADMIN_PASSWORD` da `/opt/ordito/epm.env` (la password resta quella del database);
- si cambia la password di admin dal profilo.

Da qui in avanti l'ente, le lingue e le fasi vivono nel database. A ogni avvio il pacchetto riallinea i moduli e gli
alberi, e aggiunge i ruoli che mancano: quelli che ci sono restano come li ha lasciati l'amministratore.

## 7. Le verifiche

1. `systemctl status ordito-epm` e `journalctl -u ordito-epm -n 50`: «in ascolto sulla …» e il pacchetto allineato.
2. `/opt/ordito/bin/ordito-epm salute` (legge `PORTA` dall'ambiente: `set -a; . /opt/ordito/epm.env; set +a` prima).
3. Dal browser, il nome di EPM: la pagina d'accesso; l'accesso con admin; il menu del pacchetto.
4. Il vecchio indirizzo di Tomcat: rimanda alla radice.

`make prova-vm` (in contenitori) e `make prova-vm-locale` (senza Docker) fanno questo giro su un database vuoto col
pacchetto del Comune d'esempio, più un piano intero scritto attraverso nginx e un riavvio del servizio.

## 8. L'aggiornamento

```sh
cp ordito-epm /opt/ordito/bin/ordito-epm.nuovo && mv /opt/ordito/bin/ordito-epm.nuovo /opt/ordito/bin/ordito-epm
systemctl restart ordito-epm
```

Le migrazioni del database partono da sole all'avvio; un pacchetto nuovo si copia in `/opt/ordito/pacchetto/` prima
del riavvio (un modulo di versione più alta si aggiorna, uno uguale non cambia niente). Prima di un aggiornamento, il
backup.

## 9. Il backup

```sh
pg_dump -Fc -d ordito_epm -f /var/backups/ordito_epm-$(date +%F).dump
tar czf /var/backups/ordito_epm-file-$(date +%F).tgz -C /opt/ordito/dati/epm file
```

Il ripristino: `pg_restore -c -d ordito_epm <dump>`, i file al loro posto, poi il riavvio. La cache delle varianti non
serve: si rifà.

## 10. Il rientro

`systemctl stop ordito-epm && systemctl start tomcat`: stessa porta, stessa configurazione di nginx (togliendo il
rimando del vecchio prefisso).
