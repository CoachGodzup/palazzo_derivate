# Correzioni del 15-12: nomi, duello spostato, sala degli Ingranaggi, Galleria degli Specchi

## Context

Correzioni d'autore dopo la v0.8.2. Servono per il primo rilascio. Quella demo finirà nella Galleria degli Specchi (c5). È solo una nota: per ora non si cambia niente.

- I nomi del prologo «Temp Deri» e «Grande Visir Primit» devono suonare più arabi.
- Il duello col Visir (la loggia) si sposta di una stanza: viene dopo la Sala degli Ingranaggi (c4) invece che dopo il Bazar (c3), e deve contenere le nuove goniometriche.
- In c4 si parte dal prodotto x sin x. Due esercizi diventano una tangente e una goniometrica fratta.
- In c5 lo specchio infranto diventa f(x) = ln x + x·⁴√x. Un altro esercizio diventa un quoziente con esponenziali e logaritmi.

Si lavora nel worktree `.claude/worktrees/release-0.8.2` (ramo `main` a 35f2302), su un nuovo ramo `fix/correzioni-12-15`.
Attenzione: il checkout principale è su `feat/duello-ui` e ha modifiche non committate a `game/duel/duel.ts` e `duel.css`. Per questo lo spostamento del duello cambia `duel.ts` il meno possibile (solo la tavola di sfondo).

## Todo list

### 1. Nomi del prologo (decisi)

- Il costruttore «Temp Deri» diventa **Al-Derivazmi**.
- «Grande Visir Primit» diventa **Grande Visir Ibn Primit**.
- Il ladro si chiama **Ibn al-Dariwa**. Il nome compare una volta sola, nella quarta tavola del prologo: «Ma una notte un giovane ladro, Ibn al-Dariwa, stava correndo sui tetti…». Da lì in poi resta sempre «il ladro».
- File da toccare: `content/locales/it.json:249,253,257` e le stesse righe di `en.json`. `campaign.json` non contiene i nomi.
- Aggiornare la memoria `revisione-dialoghi-0-5.md`, che riporta i vecchi nomi.

### 2. Duello: dalla loggia dopo c3 alla loggia dopo c4

- `fighter/themes.ts`: `DUEL_AFTER = "c4"`. I temi visti includono così le goniometriche.
- `game/main.ts`: commenti e etichette «dopo il Bazar» diventano «dopo la Sala degli Ingranaggi» (righe 188–195, 905–925, 1477–1495). La logica è già guidata da `DUEL_AFTER`.
- `game/duel/duel.ts:30,157`: lo sfondo passa dalla tavola del bazar a quella degli Ingranaggi (`assets/tavole/…`, da verificare).
- Battute legate all'esito (`"duel": "vinto"/"perso"`): oggi sono in c5 `progress:2` e restano dopo il duello. Ricontrollare le battute di c3 e c4 che annunciano la sfida e la chiusa del duello (`duel.closing…` nei locali).
- Epilogo (`main.ts:783`, bottino/mani vuote): nessun cambio logico, solo i testi che dicono «bazar».
- Test: `tests/duel.test.ts`, `tests/story.test.ts:122`, `tests/fighter.test.ts`, `server/tests/test_api.py` (temi del docente).
- Documenti: `docs/design/duello-del-bazar.md`, `teacher-sessions.md`, `campaign.md` §0. Il nome «duello del bazar» resta come nome del progetto, ma va annotata la nuova posizione.

### 3. Nuove funzioni nel duello

- Il duello pesca gli esercizi `demo: true` di `content/fighter.json`, generati da `scripts/fighter_content.py` (`is_demo`). Oggi le goniometriche sono solo c·sin x e c·cos x.
- Aggiungere a `scripts/fighter_content.py` esercizi di tangente (c·tan x) e goniometriche fratte brevi (sin x/cos x, 1/cos x, cos x/sin x …). Dargli un flag nuovo, `duel: true`, distinto da `demo`, così il Deriv Fighter su /fighter/ non cambia.
- Far filtrare a `fighter/themes.ts` e `fighter/duel.ts` gli esercizi `demo || duel`. Rigenerare `fighter.json`.
- Verifica simbolica con `shared/verify.ts`: le risposte equivalenti (1/cos²x = 1 + tan²x = sec²x) devono passare.

### 4. Sala degli Ingranaggi (c4) in `content/campaign.json`

- I quattro meccanismi restano: nomi, `kind`, posizioni in `game/rooms/tower.ts`, uscita. Cambiano solo le formule, e con loro prompt, regola, difficoltà e 3 suggerimenti adattati alla metafora di ogni meccanismo.
- c4-r1 «La prima coppia»: **x sin x**, che oggi è il terzo esercizio, così la sala comincia da lì.
- c4-r2 «La ruota eccentrica»: **x³ − 4 tan x**, derivata 3x² − 4/cos²x. Introduce la tangente.
- c4-r3 «La ruota e la leva»: riceve **3 sin x + 2 cos x**, l'ex primo esercizio. Non lo tolgo perché l'utente ha chiesto di cambiarne solo due.
- c4-r4 «Il grande meccanismo» (uscita): **sin x / (1 + cos x)**, derivata 1/(1 + cos x). Fratta da semplificare con sin² + cos² = 1.
- Il segreto c4-s1 (sin x/cos x) resta: è il dietro le quinte del perché (tan x)′ = 1/cos²x.
- Correggere `welcomeCopy` e `page` se citano esercizi tolti.
- Traduzioni in `en.json`, poi `npm run i18n:gate`.

### 5. Galleria degli Specchi (c5)

- c5-r2 «Lo specchio infranto»: `ln(x) + x*x^(1/4)`, LaTeX `\ln(x)+x\sqrt[4]{x}`, derivata `1/x + 5/4*x^(1/4)`. Nuovi prompt, regola («Logaritmi e radicali») e suggerimenti (x·⁴√x = x^{5/4}).
- c5-r3 «Il riflesso doppio» diventa **eˣ / ln x**, derivata (eˣ ln x − eˣ/x)/ln²x. Prompt: due specchi, uno sopra l'altro.
- Aggiornare `welcomeCopy` e il riepilogo docente, e tradurre in EN.

### 5b. Deriv Fighter si chiama «Derivator»

- Si rinominano i nomi visibili: titolo e testi di `fighter/index.html` e `fighter/lang.ts` (IT/EN), `fighter/CREDITS.md`, README e AGENTS, i documenti in `docs/design/` e i commenti.
- Restano come sono il percorso `/fighter/`, la cartella `fighter/`, i nomi dei file e gli identificatori nel codice, così link e deploy non si rompono. Il percorso si cambia solo se l'utente lo chiede.
- Controllare `.github/workflows/deploy-pages.yml` e `Makefile`: solo etichette o messaggi.

### 6. Chiusura

- `npm test`, `npm run i18n:gate`, lint e typecheck. Provare con Playwright c4 → loggia → c5 (`?anteprima`).
- Aggiornare il documento di revisione (`Revisione derivate e dialoghi`) se serve.
- Versione: patch +1 (v0.8.3), oppure minor se si unisce un ramo (memoria versioni-patch).
- Salvare in memoria la decisione: la demo del primo rilascio finisce in c5.

## Verifica

- `npx vitest run` (story, duel, fighter) e `pytest server/tests`.
- `npm run i18n:gate`.
- Nel browser con `?anteprima`: completare c4 porta alla loggia. Il duello propone tan e goniometriche fratte. Finito il duello si entra in c5 e le battute «vinto/perso» sono coerenti.
- Ogni nuovo esercizio va controllato con sympy: la derivata data dev'essere uguale a diff(f).

## Stato (15-12, sera)

- Fatti: 1 (nomi), 2 (duello dopo c4, nel codice e nei testi), 3 (esercizi `duel`), 4 (c4), 5 (c5), 5b (Derivator nei testi visibili e nei commenti).
- Verificati: vitest 113/113, pytest verde, tsc, eslint, prettier, ruff, i18n:gate. La loggia si apre sulla Sala degli Ingranaggi.
- Da fare:
  - `docs/design/duello-del-bazar.md`, `teacher-sessions.md` e `campaign.md` §0. Il primo è modificato e non committato su `feat/duello-ui`: aggiornarlo dopo aver unito quel ramo.
  - Giocare il duello fino in fondo nel browser.
  - Versione e commit.
