# Avvio rapido del gioco.
# `make` avvia gioco e backend SymPy e apre il browser; `make statico` avvia solo
# il gioco, con la verifica di prova come online; `make stop` spegne tutto.

.DEFAULT_GOAL := gioco
.PHONY: gioco statico stop deps

gioco: deps
	@(sleep 4 && open "http://localhost:5173/") &
	npm run dev

statico: deps
	npx vite --host 127.0.0.1 --open

# Le parentesi quadre evitano che pkill trovi la shell che lo sta eseguendo.
stop:
	@pkill -f '[v]ite' && echo "Gioco spento." || echo "Nessun server del gioco acceso."
	@pkill -f '[u]vicorn app.main' && echo "Backend spento." || true

deps:
	@test -d node_modules || npm install
