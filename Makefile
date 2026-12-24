# Le Mille e Una Derivata: i comandi di tutti i giorni.
#
#   make            avvia gioco e backend e apre il browser
#   make help       elenca tutti i comandi
#
# Ogni comando ha un commento `##` sulla stessa riga: `make help` li legge da lì.

.DEFAULT_GOAL := gioco
.PHONY: help setup gioco statico fighter stop test test-veloce copertura lint format build anteprima deploy online

URL_LOCALE := http://localhost:5173/
URL_ONLINE := https://coachgodzup.github.io/palazzo_derivate/
UV         := UV_PROJECT_ENVIRONMENT=.venv uv

# `open` su macOS, `xdg-open` su Linux.
APRI := $(shell command -v open || command -v xdg-open)

help: ## Elenca i comandi
	@echo "Uso: make <comando>"
	@echo
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | \
		awk -F ':.*## ' '{ printf "  \033[36m%-12s\033[0m %s\n", $$1, $$2 }'

# --- Prima installazione ------------------------------------------------------

setup: ## Installa tutto: Node, backend Python e browser dei test
	npm install
	$(UV) sync --project server
	npx playwright install chromium

# --- Giocare in locale ---------------------------------------------------------

gioco: node_modules .venv ## Avvia gioco e backend SymPy e apre il browser (default)
	@(sleep 4 && $(APRI) "$(URL_LOCALE)") &
	npm run dev

statico: node_modules ## Avvia solo il gioco, senza backend, come online
	npx vite --open

fighter: node_modules ## Avvia la demo di Derivator (picchiaduro delle derivate)
	npm run fighter -- --open

# Le parentesi quadre evitano che pkill trovi la shell che lo sta eseguendo.
stop: ## Spegne gioco e backend
	@pkill -f '[v]ite' && echo "Gioco spento." || echo "Nessun server del gioco acceso."
	@pkill -f '[u]vicorn app.main' && echo "Backend spento." || true

# --- Verifiche -------------------------------------------------------------------

test: node_modules .venv ## Tutti i test: API, unitari, E2E desktop e telefono
	npm test

test-veloce: node_modules .venv ## Test API, unitari e E2E smoke (circa un minuto)
	npm run test:local

copertura: node_modules .venv ## Copertura dei test unitari e API (report HTML in coverage/)
	npm run test:coverage

lint: node_modules .venv ## Ruff, ESLint, Prettier e TypeScript
	npm run lint

format: node_modules ## Formatta il codice con Prettier
	npm run format

# --- Build e pubblicazione -------------------------------------------------------

build: node_modules ## Costruisce il gioco statico in dist/
	npm run build

anteprima: build ## Serve dist/ come sarà online, su http://localhost:4173
	npx vite preview --open

deploy: ## Pubblica main su GitHub Pages (serve un albero pulito)
	@test "$$(git branch --show-current)" = main || \
		{ echo "Il deploy parte solo da main: fai prima il merge."; exit 1; }
	@test -z "$$(git status --porcelain)" || \
		{ echo "Ci sono modifiche non committate: committale o mettile da parte."; exit 1; }
	scripts/deploy-online.sh

online: ## Apre il gioco pubblicato
	@$(APRI) "$(URL_ONLINE)"

# --- Dipendenze -------------------------------------------------------------------

node_modules: package-lock.json
	npm install
	@touch node_modules

.venv: server/uv.lock
	$(UV) sync --project server
	@touch .venv
