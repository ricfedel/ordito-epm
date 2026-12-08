# Ordito EPM. Le librerie di Ordito stanno nel repository accanto (../AI/NUCLEO/ordito): il suo Makefile resta il
# riferimento per le prove della base e del motore dei dati.
CARGO ?= cargo
# La compilazione fuori dal disco esterno, come in Ordito.
export CARGO_TARGET_DIR ?= $(HOME)/.cache/ordito-epm/target
export DATABASE_URL ?= postgres://epm:epm@127.0.0.1:5440/epm
APP := app/programmazione

.PHONY: db test contratto gen check avvia app build nucleo build-app tidy prove-esempi binario-linux binario-arm prova-binario-linux prova-vm prova-vm-locale

db:
	docker compose up -d postgres

tidy:
	find . -name '._*' -not -path './node_modules/*' -not -path '*/node_modules/*' -delete

# Clippy senza avvisi e tutte le prove (quelle col database vogliono `make db`).
test: tidy
	$(CARGO) clippy -q --workspace --all-targets -- -D warnings
	$(CARGO) test --workspace

# R4: i giri end-to-end dei due pacchetti d'esempio, ciascuno su un database vuoto (server sulla 8118).
prove-esempi: tidy
	$(CARGO) build -q -p ordito-epm
	esempi/strumenti/prova.sh comune-esempio
	esempi/strumenti/prova.sh azienda-esempio

contratto: tidy
	$(CARGO) run -q -p ordito-epm -- contratto > crates/epm/openapi.json.nuovo && mv crates/epm/openapi.json.nuovo crates/epm/openapi.json

gen: contratto
	cd $(APP) && npm run gen

check:
	cd $(APP) && npm run check

# Il server sulla 8110, con l'amministratore del primo avvio in ORDITO_ADMIN_PASSWORD; l'app sulla 4220.
avvia:
	PORTA=8110 ORDITO_FILE_DIR=dati/file ORDITO_CACHE_DIR=dati/cache $(CARGO) run -p ordito-epm

app:
	cd $(APP) && npm run dev

# Il binario con l'interfaccia dentro.
build: build-app
	$(CARGO) build --release -p ordito-epm

# R5, il deploy su VM (docs/deploy-vm.md). Il binario statico musl con l'app dentro, compilato in un contenitore Alpine;
# Ordito arriva come secondo contesto, dal suo posto accanto al repository.
ORDITO_DIR ?= ../AI/NUCLEO/ordito
DIST_LINUX ?= $(HOME)/.cache/ordito-epm-linux
DIST_LINUX_ARM ?= $(HOME)/.cache/ordito-epm-linux-arm64

# L'app legge nucleo dal suo dist/ (link simbolico, ignorato da git): si ricompila prima, o mancano i simboli nuovi.
NUCLEO_DIR ?= ../AI/NUCLEO/nucleo

nucleo:
	cd $(NUCLEO_DIR) && npm run build

build-app: nucleo
	cd $(APP) && npm run build

binario-linux: tidy build-app
	docker buildx build -f strumenti/vm/Dockerfile.binario --build-context ordito=$(ORDITO_DIR) --platform linux/amd64 --output type=local,dest=$(DIST_LINUX) .
	@ls -lh $(DIST_LINUX)

binario-arm: tidy build-app
	docker buildx build -f strumenti/vm/Dockerfile.binario --build-context ordito=$(ORDITO_DIR) --platform linux/arm64 --output type=local,dest=$(DIST_LINUX_ARM) .
	@ls -lh $(DIST_LINUX_ARM)

# Il binario parte su una Debian e su una Rocky Linux 9 pulite, senza librerie aggiunte.
prova-binario-linux: binario-linux
	for img in debian:trixie-slim rockylinux:9; do \
	  docker run --rm --platform linux/amd64 -v $(DIST_LINUX):/b:ro $$img /b/ordito-epm contratto > /dev/null && echo "$$img: il binario parte" || exit 1; \
	done

# Il giro del runbook in contenitori: nginx, il binario col pacchetto del Comune, Postgres; giro end-to-end e riavvio.
prova-vm:
	DIST_LINUX=$(DIST_LINUX) strumenti/vm/prova-vm.sh

# Lo stesso giro senza Docker, su una macchina Linux con nginx e Postgres (DATABASE_URL), col binario release.
prova-vm-locale: build-app
	$(CARGO) build --release -q -p ordito-epm
	strumenti/vm/prova-vm-locale.sh
