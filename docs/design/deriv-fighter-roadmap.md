# Deriv Fighter — roadmap (9 dicembre 2026)

Nasce dalla valutazione dei suggerimenti di gameplay di ChatGPT. Principio guida: il nucleo resta **risolvi → combo → vinci**. Niente mana, statistiche, equipaggiamento né mosse da scegliere; le novità agiscono su presentazione, progressione e feedback, mai sull'interazione di risoluzione.

## Cosa esiste già (non rifare)

- **Combo e moltiplicatore**: `comboMultipliers` [1, 1.25, 1.5, 1.75, 2] in `fighter/config.ts`, `battle.ts` righe ~185-200.
- **Punteggio per difficoltà**: `exercise.basePoints` per esercizio, già nel punteggio.
- **Statistiche di partita**: `player.stats` (`correct`, `maxCombo`, …) e schermata `results`.
- **Salvataggio locale**: solo audio/musica in `localStorage` (`sound.ts`).
- **Layout stretto**: un solo `@media (max-width: 900px)` in `style.css`; nessuna interfaccia pensata per il telefono.
- **Roster** (aggiornato il 9 dicembre 2026, non ancora committato): 24 matematici di tutto il mondo con ritratto e bio (`fighter/characters.ts`, `fighter/assets/portraits/`), selezione a griglia 6×4 con due cursori. Nessun potere: `ability`, `favoredFamilies` e `passiveBonus` sono opzionali e senza `ability` la barra speciale non compare. Prossimo passo già deciso dall'utente: stance statica e pose guadagna punto, perdi punto, vinci, perdi.

Vincoli già decisi: demo con solo monomi, sen, cos, eˣ; non riaccendere prodotti, quozienti, ln, boss senza richiesta; `tan` fuori; attacchi in pausa.

## Fase 1 — Interfaccia mobile verticale (impatto molto alto)

1. Rilevare "telefono" (viewport stretto + `pointer: coarse`) e mostrare una **modalità solitaria**: un solo giocatore, CPU attiva ma invisibile.
2. Layout: timer, punteggio, combo, derivata da risolvere ben leggibile, campo di risposta ampio, tastierino matematico. Via ritratto dello sfidante, VS, pannello CPU.
3. Il tastierino riusa `PAD_ROWS` di `shared/keyboard.ts`; verificare le dimensioni dei tasti a 360 px di larghezza e che la tastiera del sistema non copra il campo (`inputmode="none"` o equivalente).
4. Modalità a due giocatori nascosta su telefono, disponibile su desktop e tablet.
5. Esito finale con il confronto contro la CPU (punteggio suo e vincitore), visto che durante la partita non si vede.
6. Test: `tests/fighter.test.ts` per la logica (CPU invisibile non cambia il motore) e prove Playwright con viewport 360×740 e 390×844.

Uscita: partita completa giocabile su telefono senza zoom né scorrimento orizzontale.

## Fase 2 — Combo che si vedono (impatto molto alto, costo basso)

Il moltiplicatore c'è già: manca il **feedback**.

1. Indicatore "COMBO ×N" ben visibile, con animazione a ogni incremento (rispetta `prefers-reduced-motion`).
2. Soglie 3 / 5 / 8: effetto visivo e sonoro crescente (leggero, speciale, super). Solo presentazione: nessuna logica nuova né scelte per il giocatore.
3. Rivedere la tabella dei moltiplicatori: oggi si ferma a ×2 da combo 5; valutare se aggiungere uno scalino per 8+ senza premiare solo la velocità.
4. Suoni nuovi solo da fonti ammesse (Kenney CC0 o equivalenti, vedi `CREDITS.md`).

## Fase 3 — Punteggio calibrato (impatto alto)

1. Controllare `basePoints` degli esercizi nel mazzo demo (`scripts/fighter_content.py`): oggi la differenza tra, per esempio, `x⁵` e `−6 cos x` deve riflettere la difficoltà reale.
2. Ricalibrare solo sui tipi presenti nella demo. Se si riaccendono prodotti e quozienti, ricalibrare di nuovo.
3. Test su `basePoints` per famiglia e livello.

## Fase 4 — Riepilogo di fine partita e record personale (impatto alto, valore didattico)

1. Nei risultati: derivate risolte, percentuale di correttezza, combo migliore, punteggio, tempo medio di risposta (serve registrare il tempo per risposta nel motore).
2. Indicatore per tipologia (potenze, sen/cos, eˣ): corrette sul totale.
3. Record personale e storico breve in `localStorage` (chiave nello stesso stile di `deriv-fighter-muto`), con versione dello schema.
4. Il recap della derivata completa della catena (già segnato come "prossimo passo naturale" in `deriv-fighter.md`) si fa qui.

## Fase 5 — Pose dei personaggi e sblocchi (dopo le fasi 1-4)

- **Pose** (già deciso): stance statica, guadagna punto, perdi punto, vinci, perdi. Decidere se bastano i ritratti con effetti CSS o servono illustrazioni; i ritratti sono foto/dipinti d'epoca, quindi probabilmente animazioni di cornice e filtro, non pose del corpo.
- **Sblocchi**: con 24 personaggi hanno senso. Parte un piccolo gruppo di base; il resto si sblocca per vittorie (nuovi matematici), combo (cornici, effetti) e maestria (titoli), tutto in `localStorage`, senza backend.
- **Museo**: la scheda (anni, luogo, bio) esiste già nella selezione. Basta una schermata che mostra solo i personaggi sbloccati o incontrati; la curiosità per personaggio va scritta.
- Da verificare prima di pubblicare: scheda di Angela Tabiri e identificazione del ritratto di Ipazia (note nel design doc).

## Rimandato / scartato

- Attacchi speciali con logica propria, sfide casuali durante la partita, colpo finale: rischiano di interrompere la risoluzione. Se ne riparla dopo la Fase 5.
- Affinità matematiche e poteri: il roster è senza poteri per decisione del 9 dicembre; richiederebbero anche i tipi di esercizio ora spenti.

## Regole per ogni fase

- Versione: ramo dedicato; mergiare = salto di minor (0.x.0).
- Prima di unire: `npm run i18n:gate`, test (`vitest`, Playwright), `build:fighter`.
- Aggiornare `docs/design/deriv-fighter.md` con ciò che la fase decide.
- Una fase alla volta; verificare in partita prima della successiva.
- Il lavoro sul roster è nel working tree e non ancora committato: chiuderlo (test, `i18n:gate`) prima di aprire il ramo della fase 1.
