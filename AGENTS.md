# Le Mille e Una Derivata — Istruzioni per agenti

## Obiettivo

Escape room didattica per studenti della scuola superiore. La matematica deve produrre conseguenze visibili nel mondo di gioco: non trasformare la stanza in un eserciziario con una cornice fantasy.

Dal 30 novembre 2026 c'è **un solo gioco** (`game/`, pubblicato a `/`): nove capitoli dai contenuti di `content/campaign.json`, verifica SymPy quando gira il backend, verifica di prova altrimenti. Il prossimo passo, importante, è il **pannello docente** (`/docente/`, requisiti in `docs/design/teacher-sessions.md`). Non ampliare il perimetro con account, classi o altro senza richiesta esplicita.

## Stato dei percorsi

- **2D — in sviluppo.** Il gioco in `game/` (TypeScript + MathLive, senza framework) con il backend FastAPI/SymPy in `server/`. Qui si concentra il lavoro corrente.
- **Pannello docente — da costruire.** Richiederà un backend ospitato online: GitHub Pages pubblica solo file statici.
- **Archivio.** Demo-1 (Phaser), demo-2 (campagna a schede) e la vecchia pubblicazione separata delle demo sono nel tag git `archivio-demo-1-2-4`.

## Fonti e precedenza

1. `docs/GIOCO.md`: perimetro operativo, navigazione, verifica, salvataggio e criteri di revisione del gioco.
2. `docs/design/`: decisioni di design per area.
3. `docs/design/fonti/scelte-tecnologiche.md`: vincoli tecnici decisi (MathLive, FastAPI, SymPy, mobile portrait, contenuti configurabili). Phaser non è più usato.
4. `docs/GDD.md`: design aggiornato.

La versione 1.1 del GDD, riferimento storico, è nel tag git `archivio-demo-1-2-4`.

Se modifichi architettura, struttura, comandi, workflow o perimetro descritti qui o in `docs/GIOCO.md`, aggiorna contestualmente la documentazione.

## Struttura

- `shared/`: ciò che usano sia il gioco sia Derivator: `i18n.ts` (lingue italiano e inglese, `?lang=`), `verify.ts` (verifica di prova), `keyboard.ts` (tastierino matematico e scorciatoie per la tastiera di sistema), `dom.ts` (accesso al DOM che fallisce subito se manca un elemento), `storage.ts` (`localStorage` che non fallisce mai).
- `game/`: il gioco. Le dipendenze vanno in una sola direzione, `game` → `fighter` → `shared`.
  - `main.ts`: solo l'avvio, monta i moduli nell'ordine giusto. `game.ts`: la partita aperta nella pagina (campagna, sala, progressi, scena), passata a tutti gli altri.
  - `campaign/`: tipi dei contenuti, sequenza dei capitoli (`campaign.ts`) e percorso fra le sale (`navigation.ts`, funzioni pure).
  - `progress/`: progressi di una sala (`room-progress.ts`), controllo dei dati salvati e punteggio (`progress.ts`), dove si salvano (`store.ts`, interfaccia `ProgressStore`), iscrizioni trovate, giri e reset.
  - `network/client.ts`: client dell'API REST, l'unico punto che usa la rete. `verification/verifier.ts`: SymPy se il server c'è, altrimenti la verifica di prova.
  - `ui/`: un modulo per parte della pagina (enigma, pulsanti dei meccanismi, barra, mappa, taccuino, benvenuto, riepilogo, …).
  - `flow/`: cosa succede dopo (`room.ts` dentro la sala, `passage.ts` da una sala all'altra, `travel.ts` cambio di pagina e ripartenza).
  - `campaign/`, `progress/`, `network/` e `verification/` non dipendono dall'interfaccia: lo impone ESLint.
  - `scene/`: motore delle scene a livelli (`scene.ts`), i tre piani della scena: cielo, sala ferma, animazioni (`planes.ts`), l'orologio unico di ciò che si ridisegna (`ticker.ts`), mattoni SVG comuni (`svg.ts`), stile del palco (`stage.css`) ed effetti WebGL (`effects/`: acqua, vapore, sabbia, torce).
  - `rooms/`: le sale illustrate, una per capitolo (`court.ts`, `tower.ts`, …), registrate in `index.ts`, `plain.ts` per i capitoli senza stanza disegnata e `parts/` per i pezzi comuni (cielo, portale, pavimento, fiamme, bilance). Stile in `docs/design/style.md`, sezione 9.
  - `story/`: prologo, arrivo, dialoghi, battute delle sale (`lines.ts`), libro di Sherazade, avanti e indietro (`turning.ts`) e lezione sulla tangente.
  - `duel/`: il duello del bazar. `duel.ts` racconta (sfida e chiusa), `arena.ts` fa scorrere il tempo e parla col motore, `board.ts` e `verdict.ts` disegnano il campo e l'esito, `record.ts` salva l'esito migliore. `audio/`: scelta dei brani (`tracks.ts`), motore (`engine.ts`) e suoni della sala (`room-audio.ts`).
  - `config/`: rilascio demo (`demo.ts`) e impostazioni di sessione del docente (`session.ts`).
  - `preview/`: modalità anteprima `?anteprima`. `styles/`: temi per ora del giorno e fogli comuni (pagina, pulsanti, dialoghi); ogni parte della pagina ha il suo foglio accanto al modulo (`ui/hud.ts` e `ui/hud.css`), con le regole responsive in fondo. `index.css` elenca tutti i CSS nell'ordine in cui valgono, i moduli non li importano.
  - `assets/` (licenze in `game/CREDITS.md`) e `public/` (redirect dei vecchi indirizzi delle demo).
- `content/campaign.json`: sorgente unica dei contenuti, letta dal gioco e dal backend (capitoli, testi, meccanismi, funzioni, derivate attese, indizi).
- `content/locales/it.json` ed `en.json`: cataloghi di lingua con le stesse chiavi (interfaccia, racconto di Sherazade, feedback del backend); `content/locales/campaign/en.json` traduce i testi di `campaign.json` per id. Modulo `shared/i18n.ts`; decisioni in `docs/design/frontend.md`, sezione «Lingue». Ogni nuova scritta va in entrambe le lingue.
- `server/app/`: API FastAPI (`/api/health`, `POST /api/puzzles/{id}/verify`), caricamento e controllo della campagna (`content.py`), motore simbolico (`symbolic.py`).
- `server/tests/`: test API e matematici.
- `tests/`: test unitari (contenuti, percorso, progressi, client API, verifica di prova, tastiera) ed end-to-end Playwright (`tests/e2e/`: `game.spec.ts` per la partita, `keyboard.spec.ts` per la risposta, `story.spec.ts` per il racconto, `music.spec.ts` per i brani, `performance.spec.ts` per il lavoro chiesto dalle Fontane).
- `docs/`: `GIOCO.md`, `GDD.md` (game design document) e `docs/design/` con le decisioni di design (`frontend.md` per input e tastiera, `gameplay.md` per il feedback, `narrative.md` per storia, personaggi e regole dei testi narrativi, `campaign.md` per ordine delle sale, ore ed esercizi di ogni capitolo, `fonti/` per i documenti di partenza (canovaccio narrativo, scelte tecnologiche, requisiti del docente), `style.md` per palette, stile cartoon, sfondi e meccanismi, `backend.md` per parser, verifica simbolica ed equivalenza delle risposte, `audio.md` per musica ed effetti sonori del gioco, `testing.md` per la strategia locale/CI, `refactoring.md` per il refactoring della v0.13.0 e le scelte tecniche, `teacher-sessions.md` per accesso docente e sessioni di gioco, `deriv-fighter.md` per la demo del picchiaduro, `duello-del-bazar.md` per il bonus stage col motore del Fighter dopo il Bazar, `rendering.md` per il ciclo di disegno della sala).
- `fighter/`: **Derivator**, demo separata di un picchiaduro delle derivate (non pubblicata con il gioco, `make fighter`, build in `dist-fighter/`). Riusa `shared/verify.ts` e `shared/keyboard.ts`; i suoi esercizi stanno in `content/fighter.json`, generato con SymPy da `scripts/fighter_content.py`. Decisioni in `docs/design/deriv-fighter.md`.
- `.github/workflows/ci.yml`: suite completa (lint, build, API, unit, E2E desktop + portrait) su push e pull request; `deploy-pages.yml` pubblica `dist/` su GitHub Pages.
- `Makefile`: `make` avvia gioco e backend e apre il browser, `make statico` solo il gioco con la verifica di prova, `make stop` spegne; `make help` elenca gli altri (setup, test, lint, build, anteprima, deploy).
- `eslint.config.js` e `.githooks/pre-commit`: regole di lint e controllo dei file prima di ogni commit (attivato da `npm install`); scelte in `docs/design/testing.md`, sezione «Qualità del codice».
- `scripts/release.sh`: rilascio di una versione in due passi, `bump` (versione nei quattro file, commit `chore(release)`) sul ramo della pull request e `publish` (attesa della CI, merge in `main`, deploy di Pages, verifica delle pagine, tag annotato e GitHub Release). In Claude Code lo usa la skill `.claude/skills/release/`.
- `scripts/deploy-online.sh`: pubblica su GitHub Pages partendo da `main` (test, build, commit, push, attesa del workflow e verifica di `/` e di un vecchio indirizzo).
- `.opencode/skills/`: workflow specialistici OpenCode (`palazzo-demo` per gameplay e verifica, `deploy-online` per pubblicare su GitHub Pages).
- `.opencode/agent/`: subagenti specialistici:
  - `code-review.md`: code review (sola lettura, esegue lint e test);
  - `security.md`: revisione di sicurezza (sola lettura);
  - `css.md`: stile e responsive del gioco;
  - `frontend.md`: TypeScript/MathLive e test client;
  - `backend.md`: FastAPI/SymPy, parser con whitelist e test pytest;
  - `database.md`: guardiano del perimetro senza DB; supporto a un futuro Supabase di test;
  - `release.md`: release manager — verifica completa, deploy su GitHub Pages, tag semver e GitHub Release con controllo finale delle URL online.

Per Claude Code: `.claude/agents/asset-scout.md` (modello Opus) cerca e verifica gli asset CC0 di una sala e consegna un brief; `.claude/agents/room-builder.md` (modello Sonnet) costruisce la sala in `game/rooms/` da quel brief, con verifica visiva desktop e verticale.

MCP in `opencode.json`: `playwright` e `chrome-devtools` per il browser, `context7` per le documentazioni, `github` per repository e avvisi di sicurezza, `release` per creare release GitHub (usa il token di `gh`). Il server `supabase` è predisposto in sola lettura ma disabilitato finché non esiste un progetto di test (`project_ref`).

MathLive rimane un elemento HTML nel `dialog`. Ogni meccanismo della scena ha il suo pulsante HTML, così il gioco si usa anche da tastiera e touch.

## Avvio e verifica

Prerequisiti: Node 20.20+, Python 3.12 e `uv`.

```bash
npm install
UV_PROJECT_ENVIRONMENT=.venv uv sync --project server
npm run dev
```

Aprire `http://localhost:5173` (oppure `make`); API su `http://localhost:8000`, documentazione OpenAPI su `/docs`. Per provare il gioco come online, senza backend: `make statico`.

```bash
npm run build
npm run lint
npm run format:check
npm run test:api
npm run test:unit
npm run test:coverage   # copertura API + unit, report HTML in coverage/
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
npm run test:local      # API + unit + E2E smoke desktop
npm run test:e2e        # suite E2E completa, desktop + portrait
scripts/deploy-online.sh -m "feat: descrizione"  # pubblica su GitHub Pages
```

In locale si usa `npm run test:local` (API e unit completi, E2E smoke desktop); la suite E2E completa gira in CI su ogni push e pull request. Dettagli in `docs/design/testing.md`.

I test E2E avviano automaticamente i servizi se non sono già attivi. Non usare risposte preconfezionate nel client per farli passare: devono verificare il backend SymPy reale.

## Regole matematiche e di sicurezza

- La risposta resta libera; niente scelta multipla né selezione preventiva della regola.
- Il client invia MathLive `getValue("ascii-math")`; il LaTeX serve solo alla visualizzazione.
- Solo SymPy deriva la funzione originale e valuta l'equivalenza simbolica. Non confrontare stringhe e non usare soltanto campionamenti numerici.
- Usare esclusivamente il parser con whitelist in `server/app/symbolic.py`; nessun `eval`, namespace implicito o esecuzione di codice utente.
- Conservare i limiti di lunghezza, complessità ed esponenti. Errori sintattici, espressioni non supportate e risposte errate devono avere stati distinti.
- Non inventare diagnosi didattiche: il feedback specifico è ammesso solo per errori riconosciuti in modo affidabile.
- Il backend non espone `functionSympy` o `derivativeSympy` in nessuna risposta. Nella versione statica le derivate attese stanno in `content/campaign.json` perché servono alla verifica di prova: è un limite noto, da superare quando il backend sarà online.
- Al suo avvio il backend controlla con SymPy ogni derivata dichiarata nella campagna: non aggirare questo controllo.

## Progressione e accessibilità

- Nessun game over e nessun blocco dovuto a punteggio o aiuti.
- I capitoli si aprono in sequenza; dentro una stanza i meccanismi sono in ordine libero e l'ultimo (campo `exit`) si sblocca dopo gli altri: quattro per stanza, sette nella Camera del Tempo (sei sigilli e la clessidra).
- Gli indizi sono progressivi, facoltativi e registrati localmente; il punteggio non è una misura diretta dell'apprendimento.
- Persistenza in `localStorage` con versione contenuto; nessun dato personale.
- Target touch di almeno 44 px, focus visibile, messaggi testuali oltre al colore, dialoghi con focus nativo e supporto `prefers-reduced-motion`.
- Layout desktop e smartphone verticale sono entrambi criteri di accettazione.
- La corte è disegnata in codice; dalla torre in poi le stanze usano asset pronti e disegnano solo se indispensabile (`docs/design/style.md`, sezione 7). I capitoli non ancora illustrati usano la schermata semplice. Sono ammessi asset esterni con licenza CC0, OFL, CC-BY, CC-BY-SA o GPL (dal 7 dicembre 2026; a qualità pari CC0) verificata e registrata in `game/CREDITS.md` con autore e attribuzione, controllandone la resa responsive.

## Documentazione del design

Ogni modifica di design va registrata nel design document dell'area interessata, in `docs/design/` (`frontend.md`, `gameplay.md`, `backend.md`, ...). Se il documento non esiste, crealo e aggiungilo alla sezione `docs/` di questo file. Non lasciare decisioni di design solo nel codice o nei messaggi di commit.

## Language

From 24 December 2026 the project is written in English. This section is in English on purpose; the rest of this file will follow when it is rewritten.

- **GitHub:** commit messages, branch names, pull request titles and descriptions, issues, review comments, release notes and tags.
- **Code:** identifiers (variables, functions, types, files, folders, CSS classes, test names), comments and log or error messages meant for developers.
- **Documentation:** new files and new sections in `docs/`, `README`, this file and the agent definitions in `.claude/` and `.opencode/`.
- **Existing Italian:** do not translate or rename it all at once. Translate a document or rename identifiers when you rewrite that part anyway, and never mix the two languages in one new name. Public URL parameters (`?stanza=`, `?anteprima`, `?lang=`) stay as they are, because old links must keep working.
- **Unchanged:** what the player reads stays in Italian and English through the catalogs (`content/locales/`, `content/campaign.json`), with Italian as the source. Talking with the user stays in Italian.

## Stile delle modifiche

TypeScript strict e Python tipizzato, moduli piccoli, dipendenze minime, copiare lo stile esistente. Non duplicare i dati degli enigmi nel client. Evitare framework UI e database finché non richiesti.

Dopo una modifica al gameplay verificare almeno: forma espansa, forma equivalente non semplificata, risposta errata, sintassi non valida, indizio registrato, ripresa dopo reload, apertura dell'uscita e passaggio al capitolo successivo, sia con il backend sia con la verifica di prova. Eseguire build e test pertinenti prima della consegna.
