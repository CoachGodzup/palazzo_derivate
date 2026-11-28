# Avvio rapido della demo-3 (La Corte delle Meridiane e La torre degli ingranaggi).
# `make` o `make torre` apre la torre, `make corte` la corte, `make stop` spegne.

# Ascolta solo su questo computer: se la porta 5175 è occupata, Vite se ne
# accorge, ne sceglie un'altra e apre quella giusta.
VITE = npx vite --config vite.demo3.config.ts --host 127.0.0.1

.DEFAULT_GOAL := torre
.PHONY: torre corte stop deps

torre corte: deps
	$(VITE) --open "/?stanza=$@"

# Le parentesi quadre evitano che pkill trovi la shell che lo sta eseguendo.
stop:
	@pkill -f 'vite[.]demo3[.]config' && echo "Demo-3 spenta." || echo "Nessun server della demo-3 acceso."

deps:
	@test -d node_modules || npm install
