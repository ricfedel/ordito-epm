# Ordito EPM. Le librerie di Ordito stanno nel repository accanto (../AI/NUCLEO/ordito): il suo Makefile resta il
# riferimento per le prove della base e del motore dei dati.
CARGO ?= cargo
# La compilazione fuori dal disco esterno, come in Ordito.
export CARGO_TARGET_DIR ?= $(HOME)/.cache/ordito-epm/target
export DATABASE_URL ?= postgres://epm:epm@127.0.0.1:5440/epm
APP := app/programmazione

.PHONY: db test contratto gen check avvia app build tidy prove-esempi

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
build:
	cd $(APP) && npm run build
	$(CARGO) build --release -p ordito-epm
