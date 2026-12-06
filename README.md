# Le Mille e Una Derivata

Un gioco educativo per imparare le derivate: un'escape room ambientata in un palazzo delle _Mille e una notte_, dove ogni derivata calcolata rimette in moto un meccanismo.

"Palazzo delle Derivate" è il nome di lavoro del repository; il titolo del gioco è _Le Mille e Una Derivata_.

**Gioca online:** https://coachgodzup.github.io/palazzo_derivate/

## Stato

- **Il gioco — in sviluppo.** Otto capitoli illustrati, un'ora del giorno ciascuno, nella cornice di Sherazade: prologo, passaggi fra i capitoli e finale. Codice in `game/`, contenuti in `content/campaign.json`.
- **Pannello docente — prossimo passo.** Requisiti in `docs/design/teacher-sessions.md`.
- **3D Godot — futuro sviluppo.** `demo-4/` è un prototipo congelato e non pubblicato. Vedi `docs/DEMO_4_SCOPE.md`.
- Le demo precedenti (demo-1 Phaser, demo-2 a schede, demo-3) sono archiviate nel tag git `archivio-demo-1-2-4`.

## Avviare il gioco

Servono [Node.js](https://nodejs.org/) 20 o più recente e [uv](https://docs.astral.sh/uv/) per il backend Python (uv scarica da solo Python 3.12).

```bash
make setup      # solo la prima volta: dipendenze Node, backend e browser dei test
make            # avvia gioco e backend e apre http://localhost:5173
make stop       # spegne tutto
```

`make` avvia due server:

- il gioco (Vite) su http://localhost:5173, che si ricarica a ogni modifica;
- il backend FastAPI su http://localhost:8000, che verifica le derivate con SymPy. La documentazione dell'API è su http://localhost:8000/docs.

Per provare il gioco come online, senza backend, usa `make statico`: le risposte si verificano con una verifica di prova locale, meno precisa.

Il prologo, la lezione della tangente e le pagine del quaderno compaiono solo la prima volta. Per rivederli apri il gioco in una finestra in incognito, oppure usa i pulsanti del taccuino.

`make help` elenca tutti i comandi.

## Verifiche

```bash
make test-veloce   # API, unitari e E2E smoke: da lanciare prima di ogni commit
make test          # tutto, con gli E2E su desktop e telefono (come la CI)
make lint          # Ruff, ESLint, Prettier e TypeScript
make format        # formatta il codice
```

La CI (`.github/workflows/ci.yml`) esegue lint, build e tutti i test a ogni push e pull request.

## Pubblicare online

Il gioco online è statico, su GitHub Pages: non c'è backend, quindi usa la verifica di prova.

**Ogni push su `main` pubblica il gioco**, grazie al workflow `.github/workflows/deploy-pages.yml`: costruisce `dist/` e lo carica su Pages in circa un minuto. Il flusso normale è quindi:

```bash
git checkout main
git merge <ramo>
make deploy        # test unitari, build, push, attesa del deploy e verifica delle pagine
make online        # apre il gioco pubblicato
```

`make deploy` parte solo da `main` e con tutte le modifiche già committate. Basterebbe anche un semplice `git push origin main`, ma `make deploy` controlla prima che la build passi e alla fine che le pagine rispondano.

Per vedere la build di produzione in locale prima di pubblicarla: `make anteprima` (http://localhost:4173).

Se serve ripubblicare senza nuovi commit, avvia il workflow a mano: `gh workflow run deploy-pages.yml`.

## Documentazione

- `AGENTS.md`: istruzioni operative, struttura, comandi e regole.
- `docs/GIOCO.md`: perimetro e criteri di revisione del gioco.
- `Il_Palazzo_delle_Derivate_GDD_v1.1.md`: game design document.
- `docs/design/`: decisioni di design per area (narrazione, stile, gameplay, frontend, backend, test, sessioni docente).
- `game/CREDITS.md`: autori e licenze di immagini, suoni e musica.
