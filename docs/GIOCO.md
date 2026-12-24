# Il gioco — Perimetro e criteri di revisione

Dal 30 novembre 2026 le demo separate sono riunite in un solo gioco. Lo stato precedente (demo-1 Phaser con verifica SymPy, demo-2 campagna a schede, demo-3 stanze cartoon) è conservato nel tag git `archivio-demo-1-2-4`.

Il prodotto si divide in due parti:

| Parte            | Indirizzo   | Stato                                                        |
| ---------------- | ----------- | ------------------------------------------------------------ |
| Il gioco         | `/`         | in sviluppo, descritto qui                                   |
| Pannello docente | `/docente/` | da costruire, requisiti in `docs/design/teacher-sessions.md` |

URL pubblico: `https://coachgodzup.github.io/palazzo_derivate/`. I vecchi indirizzi `/demo-2/` e `/demo-3/` rimandano al gioco.

## Esperienza

Nove capitoli, uno per ora del giorno, dall'alba alla Camera del Tempo (GDD, sezione 4). Ogni capitolo è una stanza con quattro meccanismi: i primi tre si risolvono in ordine libero, il quarto (`exit`) si sblocca dopo gli altri tre e chiude la stanza. Fa eccezione la Camera del Tempo, lo scontro finale, con sette prove: sei sigilli in ordine libero e la clessidra (`docs/design/camera-del-tempo-finale.md`). Ogni capitolo si apre quando il precedente è completato.

**Rilascio demo (18 dicembre 2026).** Con `DEMO_ENDS_AFTER_DUEL` in `game/config/demo.ts` la partita finisce dopo il duello col Visir nella loggia: mappa e taccuino contano solo i capitoli fino alla Galleria degli Specchi (dal 19 dicembre 2026; prima fino agli Ingranaggi); comunque vada il duello (dal 19 dicembre 2026 la sala del tesoro non fa più parte della demo) l'ultima tavola di Sherazade («La storia proseguirà alla prossima derivata») offre di ricominciare dalla prima pagina. Le sale successive restano raggiungibili solo con `?stanza=`. La versione completa precedente è il tag `pre-demo` (v0.11.0).

Flusso di una stanza: benvenuto con il racconto di Sherazade, la battuta del Custode (del Visir nella Camera) → osservazione, con la pagina strappata del quaderno da trovare nella scena → tre meccanismi in ordine libero → l'uscita si sblocca → dialogo della sala completata → riepilogo → passaggio: una tavola di Dulac con la frase della Voce del Palazzo e l'outro di Sherazade, che porta al capitolo successivo (nella Camera il finale in tre tavole). Ordine, ore ed esercizi (riordinati per temi il 10 dicembre 2026, sezione 0): `docs/design/campaign.md`; storia e voci: `docs/design/narrative.md`.

| #   | Capitolo                     | Ora              | Scena                   | Indirizzo              |
| --- | ---------------------------- | ---------------- | ----------------------- | ---------------------- |
| 0   | La Corte delle Meridiane     | Alba             | illustrata              | `?stanza=corte`        |
| 1   | Il cortile delle fontane     | Mattina          | illustrata              | `?stanza=fontane`      |
| 2   | La Cucina delle Spezie       | Tarda mattina    | illustrata (`kitchen`)  | `?stanza=cucina`       |
| 3   | Il bazar degli alchimisti    | Mezzogiorno      | illustrata              | `?stanza=bazar`        |
| 4   | La torre degli ingranaggi    | Primo pomeriggio | illustrata              | `?stanza=torre`        |
| 5   | La galleria degli specchi    | Tramonto         | illustrata, al tramonto | `?stanza=specchi`      |
| 6   | L'Hammam delle Soglie        | Notte            | illustrata (`hammam`)   | `?stanza=hammam`       |
| 7   | L'osservatorio celeste       | Notte fonda      | illustrata              | `?stanza=osservatorio` |
| 8   | La Camera del Tempo          | Fuori dal tempo  | illustrata              | `?stanza=camera`       |
| —   | La sala dei quaranta ladroni | Stanza bonus     | illustrata              | `?stanza=tesoro`       |
| —   | La Madrasa delle Geometrie   | Stanza bonus     | illustrata              | `?stanza=madrasa`      |

La sala del tesoro è una **stanza segreta** (`"secret": true`): fuori dalla sequenza, dalla mappa e dallo sblocco dei capitoli, raggiungibile solo dall'indirizzo e dall'anteprima finché il pannello docente non deciderà come aprirla.

Navigazione:

- senza `?stanza=` il gioco riprende dal primo capitolo non completato (le stanze segrete non contano);
- la **mappa del palazzo** (pulsante ⌂ nell'HUD) mostra i nove capitoli: completati (★), corrente, aperti (link) e chiusi (🔒); le stanze segrete non compaiono;
- il prologo di Sherazade (tavole di Dulac e musica, `game/story/prologue.ts` sul libro di `game/story/book.ts`) si apre da solo alla prima entrata nella corte, poi con `?prologo` o con «Rivedi il prologo» nel taccuino; ha «Salta» e «Musica sì/no», e la scelta della musica è la stessa del taccuino. Lo stesso libro mostra i passaggi fra i capitoli e il finale;
- il gioco è in **italiano e inglese** (`shared/i18n.ts`, `docs/design/frontend.md`, sezione «Lingue»): `?lang=en` o `?lang=it`, oppure il selettore IT/EN nel benvenuto e nel taccuino; la scelta resta salvata e senza scelta vale la lingua del browser, altrimenti l'italiano;
- con `?stanza=` si apre un capitolo anche se è chiuso: è una scorciatoia di revisione, finché il pannello docente non deciderà quali capitoli aprire;
- con `?anteprima` nell'indirizzo (modulo `game/preview/preview.ts`) il gioco è in modalità anteprima, e solo finché il parametro c'è: la barra e i passaggi fra capitoli lo conservano, la ✕ della barra lo toglie. Senza il parametro non compare nessuno strumento di debug (barra, pulsante **Duello**, striscia nell'arena). Con il parametro, una barra porta al capitolo precedente o successivo (anche con `[` e `]`), elenca tutti i capitoli, accende o spegne l'intera scena senza salvare progressi (anche con `L`), salta il benvenuto e apre ogni capitolo dalla mappa; il pulsante **✓ Completa** risolve davvero tutti i meccanismi della stanza e fa partire il finale (provvisorio, da togliere nella versione finale: ha preso il posto del salto ⏭);
- il riepilogo di completamento propone il capitolo successivo (`copy.next`); l'ultimo capitolo e le stanze segrete non ne hanno.

## Scene

- **Illustrate**: la corte (`game/rooms/court.ts`, disegnata in codice), la torre (`game/rooms/tower.ts`) e le sale in `game/rooms/`, composte da immagini pronte. Spente all'inizio, si accendono meccanismo per meccanismo e tornano a colori al completamento.
- **Schermata semplice** (`game/rooms/plain.ts`) per i capitoli senza stanza disegnata (oggi nessuno: resta per i capitoli futuri): cielo del colore dell'ora, pavimento di Kenney e un medaglione per meccanismo con il suo simbolo (campo `icon`). Un medaglione risolto si accende con un alone dorato. Quando una stanza viene disegnata, il capitolo cambia `scene` e i `kind` dei meccanismi; il resto del gioco non cambia.
- **Temi** (`game/styles/theme.css`, campo `theme`): «fiaba-solare» (alba, mattina), «officina» (mezzogiorno, pomeriggio), «tramonto», «notte» (notte, notte fonda, Camera del Tempo). Tramonto e notte cambiano solo il cielo.
- Le nuove stanze si illustrano una alla volta con asset pronti (Kenney 2D) e SVG disegnati solo se indispensabili (`docs/design/style.md`, sezione 7).

## Interfaccia

- HUD: punteggio con una stella per meccanismo, titolo su nastro, pulsanti mappa, regole (taccuino), suoni, ricomincia la stanza e ricomincia dall'inizio (⟲: cancella tutta la memoria locale del gioco e torna alla corte, con conferma).
- **Benvenuto compatto**, pensato per uno smartphone senza scorrere: titolo, racconto di Sherazade, fumetto del Custode o del Visir, i tre passi (Scegli · Deriva · Risveglia) su una riga e il pulsante d’ingresso; passi e nota «nessun game over» solo nella prima sala.
- **Battute in scena**: le battute legate a un meccanismo (`lines` con `when: "solved:<id>"`, oggi solo dopo lo gnomone) compaiono in un fumetto proprio in basso, separato dagli avvisi di gioco.
- Dialogo dell'enigma con MathLive: funzione in un `<math-field>` in sola lettura, risposta libera, tastierino matematico o tastiera del dispositivo con scorciatoie, a scelta del giocatore (`shared/keyboard.ts`), tre indizi progressivi.
- **Lezione della tangente** (`game/story/tangent.ts`): la prima volta che si apre lo gnomone il Custode mostra il grafico di x² con P, un secondo punto Q e la secante; un cursore avvicina Q a P (h da 1 a 0,001) e si legge il rapporto incrementale; P si sposta su x = 1, 2, 3 e il taccuino annota la pendenza trovata («circa 2», «circa 4», «circa 6»). Non scrive né la regola né il risultato. «Ho capito» apre l'enigma; si rivede dal taccuino. Campo `lesson: "tangente"` del meccanismo.
- **Quaderno dell'apprendista**: in ogni capitolo con `page` un foglio a righe nella scena (`#page-object`) che brilla finché non lo si apre; nella corte compare solo a sala completata (`pageAt: "complete"`). A sala completata la pagina si mostra barrata con la correzione (`pageFix`). Le pagine trovate si salvano in `localStorage` (`palazzo-derivate:quaderno`) e si rileggono nel taccuino, con il conto.
- Riepilogo di completamento (prima del passaggio): pagina del quaderno barrata e corretta, punteggio `/ 400` (o `/ 700` nella Camera), tentativi, indizi, tempo attivo; «Prosegui» apre la tavola del passaggio, «Ammira la stanza» chiude il riepilogo e mostra la CTA in fondo alla stanza, che apre a sua volta la tavola e poi porta al capitolo successivo (la CTA quindi non compare dietro ai dialoghi né salta il racconto), «Ricomincia la stanza» resta disponibile. In una sala completata la CTA c'è sempre, anche se il riepilogo si chiude con Esc, si ricarica la pagina o si torna dalla mappa; dove il capitolo successivo non ha un nome da mostrare (dopo la sala del duello) dice solo «Prosegui».
- Passaggio (dopo il riepilogo): tavola di Dulac a tutto schermo con la frase della Voce in oro e l'outro di Sherazade, «Prosegui» e «Salta»; «Prosegui» porta al capitolo successivo e «Salta» lo raggiunge subito. Nella Camera il finale (il Visir, la Voce che si rivela, l'alba).
- Il taccuino delle regole dice quale verifica è attiva e contiene le scelte dei suoni.
- **Suoni** (`game/audio/`, `docs/design/audio.md`): effetti di Kenney per enigma, indizi, errori, riattivazione e completamento; ambiente che passa da «spento» ad «acceso» quando la stanza si riaccende; musica per capitolo se c'è il file in `game/assets/audio/music/`. Il pulsante ♪ dell'HUD spegne tutto; nel taccuino musica, ambiente ed effetti si scelgono separatamente.

## Verifica delle risposte

- Il client invia `getValue("ascii-math")` di MathLive.
- **Con il backend** (`npm run dev`): il gioco controlla `/api/health` all'avvio e invia ogni risposta a `POST /api/puzzles/{id}/verify`. Solo SymPy deriva e confronta (`docs/design/backend.md`). Il feedback specifico sull'errore (fg)′ = f′g′ vale per i meccanismi la cui regola nomina il prodotto.
- **Senza backend** (online su GitHub Pages, o se il server non risponde): verifica di prova locale (`shared/verify.ts`) su punti campione. Accetta forme equivalenti, ma non è una verifica simbolica robusta.
- `<html data-verify="sympy|locale">` indica la modalità attiva (usato dai test).
- Al suo avvio il backend carica `content/campaign.json` e controlla con SymPy che ogni `derivativeSympy` sia la derivata di `functionSympy`: un errore nei contenuti ferma l'avvio.

## Punteggio e salvataggio

- Per meccanismo: 50 primo tentativo, 25 senza indizi, 15 senza errori, 10 entro il tempo indicativo (massimo 400 per stanza). Nessun blocco dovuto a punteggio, errori o indizi.
- Progresso per capitolo in `localStorage`, chiave `palazzo-derivate:gioco:<slug>`, con la versione dei contenuti (`gioco-3` dal 10 dicembre 2026, con la cucina e il riordino per temi): cambiando versione i progressi ripartono. I progressi delle vecchie demo non vengono ripresi.
- **Giri terminati**: quando la Camera del Tempo viene completata si incrementa `palazzo-derivate:giri` (`{ completati, ultimo }`, data ISO), una volta per giro. Sull'ultima tavola del finale «Ricomincia dalla prima pagina» cancella i progressi (`palazzo-derivate:gioco*`, iscrizioni del taccuino, prologo e tangente già visti) e torna alla corte con il prologo; lingua, audio, anteprima e giri terminati restano. «Chiudi il libro» lascia invece il giocatore nella Camera.
- Ingresso nella stanza in `sessionStorage` (`palazzo-derivate:gioco-entered:<slug>`), per non riproporre il benvenuto a ogni ricarica.
- «Ricomincia dall'inizio» (`#restart-button` nell'HUD) cancella tutto il `localStorage` e il `sessionStorage` del sito dopo conferma, poi ricarica la pagina senza query: progressi, taccuino, duello, prologo, tangente, lingua, audio, tastiera e sessione docente tornano allo stato iniziale.

## Contenuti

Sorgente unica: `content/campaign.json`, letta dal gioco e dal backend.

- Campagna: `version`, `title`, `rooms` (i nove capitoli in ordine).
- Capitolo: `id`, `number`, `slug`, `name`, `hour`, `theme`, `scene` (`court` | `tower` | `fountains` | `bazaar` | `hammam` | `mirrors` | `observatory` | `time` | `treasure` | `plain`), `secret` facoltativo (stanza segreta), `intro`, `outro` (racconto di Sherazade), `page` (pagina falsa del quaderno), `pageFix` (la correzione) e `pageAt` facoltativo, `lines` (battute: `who` = `custode` | `visir` | `voce`, `when` = `welcome` | `complete` | `solved:<id>`, `text`; regole in `docs/design/narrative.md`), `copy` (testi dell'interfaccia: `eyebrow`, `welcomeTitle`, `enter`, `completeState`, `completionEyebrow`, `completionTitle`, `admire`, `resetToast`, `exitUnlocked`, `next` facoltativo), `mechanisms`.
- Meccanismo: `id`, `name`, `kind` (corte: `gnomon` | `step` | `sigil` | `gate`; torre: `pair` | `eccentric` | `root` | `great`; schermata semplice: `m1` … `m4`; segreti: `secret`), `icon`, `functionDisplay`, `functionSympy`, `functionLatex`, `derivativeSympy`, `prompt`, `rule`, `difficulty`, `targetSeconds`, `hints`, `exit`, `secret` e `lesson` facoltativi.
- I meccanismi segreti sono nei contenuti e il backend li sa verificare, ma il gioco non li mostra: li attiverà il pannello docente.
- Il file contiene le derivate attese: nella versione statica servono alla verifica di prova. Il backend non le espone in nessuna risposta.

## Build e pubblicazione

```bash
npm run dev      # gioco su http://localhost:5173 e backend su :8000
npm run build    # type-check e build statica in dist/
make             # avvia gioco e backend e apre il browser; make help per gli altri comandi
```

Il workflow `deploy-pages.yml` pubblica `dist/` su GitHub Pages a ogni push su `main`; `make deploy` (da `main`, albero pulito) lancia `scripts/deploy-online.sh`: test, build, push, attesa del workflow e verifica delle pagine.

## Fuori scope per ora

Pannello docente e sessioni (prossimo passo), backend ospitato online, meccanismi segreti, clessidra nell'HUD, account e classi.

## Revisione

I test E2E (`tests/e2e/game.spec.ts`, desktop e portrait) girano con il backend e coprono: errori, sintassi e indizi; completamento di corte e torre; ripresa e reset; visibilità dei meccanismi e immagini caricate; tastiera; verifica SymPy con feedback sul prodotto (nel bazar); passaggio dalla corte alle fontane e ripresa dal primo capitolo non completato; reset totale con cancellazione della memoria locale; fumetto del Custode nelle fontane; pagina del quaderno nella scena, nel taccuino e corretta nel riepilogo della corte; sala illustrata delle campane e stanza segreta del tesoro; mappa con capitoli chiusi; prologo alla prima visita della corte e dal taccuino; lezione della tangente prima del primo gnomone e dal taccuino; tavola del passaggio con la frase della Voce. I test unitari controllano contenuti (anche la progressione di `campaign.md`), verifica di prova, tastiera e redirect delle vecchie demo; quelli del backend (`server/tests/`) la verifica simbolica su tutta la campagna.

Restano manuali il giudizio su disegno e animazioni e il controllo della build statica (verifica di prova attiva, `data-verify="locale"`).
