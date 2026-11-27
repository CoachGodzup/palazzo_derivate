# Piano di revisione stilistica

Stato: **Implementato in demo-3** (28 novembre 2026). Il testo che segue è il piano approvato; in fase di realizzazione è cambiato questo:

- la scena è generata da `demo-3/scene.ts`, a livelli SVG, invece che scritta in `index.html`;
- `data-theme` è sull'elemento `html`, perché deve valere anche per i dialoghi;
- `demo-3/style.css` non importa più `client/styles.css`;
- il pack Kenney copre solo l'interfaccia: illustrazione e icone sono originali;
- sigillo (sole che si sveglia) e fontana (a due vasche) sono stati ridisegnati su scelta fra tre proposte.

## Contesto

Il progetto (`palazzo_derivate/`) va rivisto dal punto di vista stilistico, su due piani:

1. **Testi della documentazione**: refusi, terminologia incoerente, documenti in contrasto fra loro. L'utente vuole che le correzioni vengano applicate.
2. **Grafica della versione web**: oggi la scena è un line-art vettoriale blu notte e oro, disegnato con primitive (SVG inline in `demo-3/index.html`, `this.add.graphics()` in `client/game/CourtyardScene.ts`). Risulta anonima e "non sembra un gioco". L'interfaccia intorno (pannello laterale, card, serif elegante) sembra una landing page.

Decisioni dell'utente:

- si ridisegna **demo-3**;
- la grafica si costruisce con **pack CC0 e ritocchi**;
- lo stile cartoon **dipende dalla stanza**, con **"fiaba solare"** come default;
- anche l'**interfaccia** diventa **da gioco**.

---

## Parte 1 — Correzione dei testi (applicata ai file)

Correzioni redazionali, senza cambiare le decisioni di progetto. Le parti di `style.md` sulla palette e sulla scena si riscrivono nella Parte 2, quindi qui si correggono solo le sezioni che restano.

**Refusi e grammatica**

- `docs/design/style.md`: "dall stato" (r.152), "lo meccanismo" (144), "Tutti gli animazioni" (172), "un sprite sheet" (134), "colora" → "si colora di" (135), "traslata" → "trasla" (151), articoli mancanti nell'elenco §3.3, "responsive down a" (89).
- `docs/design/gameplay.md:65` e GDD §8.3: l'etichetta "Esponente non diminuito" contraddice il messaggio. Diventa "Fattore esponente dimenticato" e la riga duplicata "Coefficiente dimenticato" si unifica con questa.
- `docs/DEMO_2_SCOPE.md:9`: "Cesura narrativa" → "Struttura narrativa".
- `docs/design/teacher-sessions.md:5`: "(stessa cartella)" → `docs/`.
- `docs/design/frontend.md:48`: i residui Catppuccin (`mantle`, `surface0`, `crust`, "tasto premuto blu") si sostituiscono con i token reali.
- `docs/design/style.md` §3: i token inesistenti `--color-accent/muted/success/error` si sostituiscono con i token reali.

**Coerenza terminologica (tutti i `.md` di progetto)**

- Nomi delle demo uniformati a `demo-N` (oggi convivono "demo 02", "Demo-03", "demo 1", …).
- Titoli in italiano e senza ridondanze: "Level Design — Design" → "Level design", "Graphic Style — Design" → "Stile grafico", "Feedback system v0.2" → "Sistema di feedback v0.2".
- Legenda di stato unica nei design doc (Proposta / In corso / Implementato in demo-N / Congelato / Futuro). Va allineata anche `gameplay.md`, dove lo stato "proposta" convive con sezioni implementate e con una checklist vuota.
- Nomi dei meccanismi con maiuscole coerenti ("Sigillo solare" ovunque); in `style.md` un piccolo glossario di nomi e `kind` per demo-1, demo-3 e demo-4.
- README: tagline in italiano, una riga sul rapporto fra "Palazzo delle Derivate" (nome del repository) e "Le Mille e Una Derivata" (titolo), link a demo e documenti.

**Struttura**

- `transcript_architecture_requirements.md`: è una chat incollata, senza titoli e con molte righe vuote. Va riformattato come documento di decisioni (titoli, tabelle "Scelta / Stato / Motivazione"), **con lo stesso contenuto**. Il nome del file resta invariato perché AGENTS.md lo cita.
- `DEMO_SCOPE.md`: la sezione finale sulla demo-2 si riduce a un link a `DEMO_2_SCOPE.md`.
- Flusso di completamento (lampo → riepilogo): la fonte resta `gameplay.md`; `style.md` §2.2/§3.3 e `DEMO_3_SCOPE.md` rimandano a quella.
- Formattazione: `npx prettier --write` sui `.md` toccati (tabelle del GDD comprese).

Fuori scope: `.opencode/**`, `demo-4/**` (congelato), contenuti matematici.

---

## Parte 2 — Restyling cartoon di demo-3

### 2.1 Direzione visiva

- **Fiaba solare** (default): cortile arabo-moresco di giorno, cielo turchese chiaro, sabbia, terracotta, maiolica blu, ottone caldo; **contorni scuri spessi** (3–4 px, `#3a2418`), colori pieni con un'ombra a blocchi, forme arrotondate ed esagerate, animazioni elastiche (squash/stretch, `cubic-bezier` con rimbalzo).
- **Stile per stanza**: un nuovo campo `theme` in `demo-3/rooms.json` (`"fiaba-solare"` default; previsti `"notte-magica"` e `"officina"` per stanze future). Il campo si applica come `data-theme` su `#app` e seleziona un set di variabili CSS, più eventualmente asset di sfondo diversi. In demo-3 si implementa solo `fiaba-solare`, con la struttura già pronta per gli altri temi.
- **Stato "spento" → "vivo"**: la scena desaturata resta (è la meccanica visiva del completamento), ma diventa "sbiadita e polverosa" invece di grigia: `saturate(.25) sepia(.3)`, poi i colori pieni a stanza risolta.

### 2.2 Asset CC0

1. **Ricerca e selezione** (prima di scrivere codice): Kenney.nl, sempre CC0, per l'interfaccia (UI Pack / Fantasy UI Borders: pulsanti, cornici, pergamene, icone) ed eventuali props; OpenGameArt filtrato per CC0 per elementi orientali (cupole, archi, lanterne, fontane).
2. **Prevedo pochi asset arabeggianti CC0 cartoon.** Il fallback è disegnare in SVG gli elementi d'architettura (archi a ferro di cavallo, cupola, zellige) **nello stesso stile cartoon**: contorno spesso, colori pieni. Gli asset scaricati, ritoccati di colore, coprono UI, props e meccanismi dove esistono.
3. Prima dell'integrazione mostro all'utente una **moodboard con gli asset scelti**, pubblicata come pagina privata, per l'approvazione.
4. Gli asset vanno in `demo-3/assets/` (PNG/WebP ottimizzati, oppure SVG), con `demo-3/CREDITS.md` (fonte, autore, licenza, URL) sul modello di `demo-4/CREDITS.md`.

### 2.3 Scena (`demo-3/index.html`, `demo-3/style.css`)

- Si sostituisce l'SVG inline (cielo notturno, stelle, sigillo/porta/fontana in line-art) con una scena a livelli: cielo → architettura (archi, cupola, mura con zellige) → porta delle meridiane → fontana centrale → meccanismi in primo piano.
- **Restano le classi e gli hook usati da `demo-3/main.ts`** (`.scene`, `.scene-sigil`, `.scene-gate`, `.sigil-glow`, gli stati `data-solved`, `.scene-flash`, il completamento), così la logica di gioco non cambia. Prima di sostituire si controllano tutti i selettori usati in `main.ts` e `style.css`.
- Animazioni per meccanismo cartoon: il sigillo fa un rimbalzo e poi si illumina, gli ingranaggi girano con un piccolo overshoot, la fontana fa uno spruzzo a goccioloni, la porta si spalanca con un rimbalzo. Il completamento conserva il lampo e il riepilogo.
- `prefers-reduced-motion`: invariato (cambi di stato istantanei).

### 2.4 Interfaccia da gioco

- **HUD sopra la scena** al posto del pannello laterale da landing page: punteggio in un cartiglio/medaglione, contatore "0/4 meccanismi" a icone, pulsanti tondi `?` e `↻` stile bottone di gioco (Kenney UI).
- **Meccanismi**: le card rettangolari diventano grandi bottoni-cartiglio sotto i meccanismi, con l'icona del meccanismo e lo stato "spento/acceso" ben visibile.
- **Dialogo enigma** come pergamena (cornice illustrata, fondo carta), con MathLive dentro. Il campo risposta resta ad alto contrasto: testo scuro su carta chiara, selezione leggibile, tastiera virtuale ritematizzata.
- **Tipografia**: un font display giocoso e leggibile (es. "Baloo 2" o "Fredoka", OFL, incluso localmente in `demo-3/assets/fonts/`) per titoli e bottoni; corpo del testo sans leggibile. Si abbandona il serif Georgia.
- **Benvenuto e riepilogo** con lo stesso linguaggio (pergamena, medaglia per il punteggio).
- Vincoli invariati: target ≥ 44 px, focus visibile, il colore mai unico veicolo, layout portrait 390×844 (meccanismi 2×2), contrasto AA del testo. I contrasti della nuova palette si verificano con lo stesso calcolo WCAG già usato.

### 2.5 Tema e file toccati

- `demo-3/theme.css`: i token Retro 82 diventano token per tema (`--theme-sky`, `--theme-sand`, `--theme-ink` per i contorni, `--theme-accent`, `--theme-success`, `--theme-danger`, …) sotto `[data-theme="fiaba-solare"]`. Gli alias storici restano per i componenti condivisi. `demo-2/theme.css` **non si tocca**.
- `demo-3/style.css`: layout HUD, cartigli, pergamena, animazioni cartoon.
- `demo-3/main.ts`: solo l'aggiunta di `data-theme` dal campo `theme` e, se servono, i markup di HUD e cartigli generati in `deviceCard()`/`renderPanel()`. Nessun cambiamento a verifica, punteggio e persistenza.
- `demo-3/rooms.json`: campo `theme`; testo `intro` adattato da "sotto un cielo di notte" al giorno.
- `index.html` `theme-color` aggiornato.

### 2.6 Documentazione

- `docs/design/style.md`: nuova sezione "Stile cartoon per stanza" (direzione, temi, regole su contorni e colori, uso degli asset CC0). Retro 82 resta documentato come tema di demo-2.
- `docs/DEMO_3_SCOPE.md`: aggiornare stile grafico, asset esterni (oggi "fuori scope") e i passi di revisione.
- `AGENTS.md`: la regola "scene procedurali, nessun asset esterno" diventa "asset esterni ammessi solo se CC0/OFL con licenza verificata e registrata in `CREDITS.md`", con il riferimento a `demo-3/assets/`.

---

## Ordine di esecuzione

1. Parte 1, correzione dei testi (indipendente).
2. Ricerca degli asset CC0 → moodboard → **approvazione dell'utente**.
3. Tema, scena, interfaccia di demo-3.
4. Aggiornamento dei documenti della Parte 2.

## Verifica

- `npm run format:check`, `npm run lint`, `npm run build` (compila anche demo-3), `npm run test:unit` (`tests/static-keyboard.test.ts` deve restare verde).
- `npm run dev:demo3` → `http://localhost:5175`: screenshot con Playwright a 1440×900 e 390×844, nello stato iniziale, con un meccanismo risolto e a stanza completata, da confrontare con `artifacts/demo3-desktop.png`.
- Percorso manuale: risposta corretta non semplificata, risposta errata (shake), sintassi incompleta, indizi, reload con stato ripristinato, reset, `prefers-reduced-motion` (emulato in Playwright).
- Contrasti WCAG della nuova palette: ≥ 4,5:1 per il testo, ≥ 3:1 per i contorni dei componenti.
- `demo-3/CREDITS.md` deve elencare ogni file presente in `demo-3/assets/`.
