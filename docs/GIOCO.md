# Il gioco — Perimetro e criteri di revisione

Dal 30 novembre 2026 le demo separate sono riunite in un solo gioco. Lo stato precedente (demo-1 Phaser con verifica SymPy, demo-2 campagna a schede, demo-3 stanze cartoon, demo-4 3D) è conservato nel tag git `archivio-demo-1-2-4`. Il prototipo 3D resta in `demo-4/`, congelato e non pubblicato (`docs/DEMO_4_SCOPE.md`).

Il prodotto si divide in due parti:

| Parte            | Indirizzo   | Stato                                                        |
| ---------------- | ----------- | ------------------------------------------------------------ |
| Il gioco         | `/`         | in sviluppo, descritto qui                                   |
| Pannello docente | `/docente/` | da costruire, requisiti in `docs/design/teacher-sessions.md` |

URL pubblico: `https://coachgodzup.github.io/palazzo_derivate/`. I vecchi indirizzi `/demo-2/`, `/demo-3/` e `/demo-4/` rimandano al gioco.

## Esperienza

Otto capitoli, uno per ora del giorno, dall'alba alla Camera del Tempo (GDD, sezione 4). Ogni capitolo è una stanza con quattro meccanismi: i primi tre si risolvono in ordine libero, il quarto (`exit`) si sblocca dopo gli altri tre e chiude la stanza. Ogni capitolo si apre quando il precedente è completato.

Flusso di una stanza: benvenuto con il racconto di Sherazade → osservazione → tre meccanismi in ordine libero → l'uscita si sblocca → completamento con l'outro di Sherazade → pulsante verso il capitolo successivo.

| #   | Capitolo                                | Ora              | Scena              | Indirizzo              |
| --- | --------------------------------------- | ---------------- | ------------------ | ---------------------- |
| 0   | La Corte delle Meridiane                | Alba             | illustrata         | `?stanza=corte`        |
| 1   | Il cortile delle fontane                | Mattina          | illustrata         | `?stanza=fontane`      |
| 2   | La torre degli ingranaggi               | Mezzogiorno      | illustrata         | `?stanza=torre`        |
| 3   | La sala del tesoro dei quaranta ladroni | Primo pomeriggio | schermata semplice | `?stanza=tesoro`       |
| 4   | Il bazar degli alchimisti               | Tramonto         | schermata semplice | `?stanza=bazar`        |
| 5   | L'osservatorio celeste                  | Notte            | schermata semplice | `?stanza=osservatorio` |
| 6   | Il palazzo degli specchi                | Notte fonda      | schermata semplice | `?stanza=specchi`      |
| 7   | La Camera del Tempo                     | Fuori dal tempo  | schermata semplice | `?stanza=camera`       |

Navigazione:

- senza `?stanza=` il gioco riprende dal primo capitolo non completato;
- la **mappa del palazzo** (pulsante ⌂ nell'HUD) mostra gli otto capitoli: completati (★), corrente, aperti (link) e chiusi (🔒);
- con `?stanza=` si apre un capitolo anche se è chiuso: è una scorciatoia di revisione, finché il pannello docente non deciderà quali capitoli aprire;
- con `?anteprima` (modulo `game/preview.ts`) la scheda entra in modalità anteprima finché non si esce dalla barra o si apre `?anteprima=0`: una barra porta al capitolo precedente o successivo (anche con `[` e `]`), elenca tutti i capitoli, accende o spegne l'intera scena senza salvare progressi (anche con `L`), salta il benvenuto e apre ogni capitolo dalla mappa;
- il riepilogo di completamento propone il capitolo successivo (`copy.next`); l'ultimo capitolo non ne ha.

## Scene

- **Illustrate**: la corte (`scene.ts`, disegnata in codice) e la torre (`tower.ts`, composta da immagini pronte). Spente all'inizio, si accendono meccanismo per meccanismo e tornano a colori al completamento.
- **Schermata semplice** (`plain.ts`) per i capitoli senza stanza disegnata: cielo del colore dell'ora, pavimento di Kenney e un medaglione per meccanismo con il suo simbolo (campo `icon`). Un medaglione risolto si accende con un alone dorato. Quando una stanza viene disegnata, il capitolo cambia `scene` e i `kind` dei meccanismi; il resto del gioco non cambia.
- **Temi** (`theme.css`, campo `theme`): «fiaba-solare» (alba, mattina), «officina» (mezzogiorno, pomeriggio), «tramonto», «notte» (notte, notte fonda, Camera del Tempo). Tramonto e notte cambiano solo il cielo.
- Le nuove stanze si illustrano una alla volta con asset pronti (Kenney 2D) e SVG disegnati solo se indispensabili (`docs/design/style.md`, sezione 7).

## Interfaccia

- HUD: punteggio con una stella per meccanismo, titolo su nastro, pulsanti mappa, regole (taccuino) e ricomincia.
- **Benvenuto compatto**, pensato per uno smartphone senza scorrere: titolo, racconto di Sherazade, i tre passi (Scegli · Deriva · Risveglia) su una riga, la regola d'uscita della stanza (`copy.welcomeCopy`) e il pulsante d'ingresso.
- Dialogo dell'enigma con MathLive: funzione in un `<math-field>` in sola lettura, risposta libera, tastierino matematico o tastiera del dispositivo con scorciatoie, a scelta del giocatore (`keyboard.ts`), tre indizi progressivi.
- Riepilogo di completamento: outro di Sherazade, punteggio `/ 400`, tentativi, indizi, tempo attivo; pulsante verso il capitolo successivo, «Ammira…» e «Ricomincia la stanza».
- Il taccuino delle regole dice quale verifica è attiva e contiene le scelte dei suoni.
- **Suoni** (`audio.ts`, `docs/design/audio.md`): effetti di Kenney per enigma, indizi, errori, riattivazione e completamento; ambiente che passa da «spento» ad «acceso» quando la stanza si riaccende; musica per capitolo se c'è il file in `assets/audio/music/`. Il pulsante ♪ dell'HUD spegne tutto; nel taccuino musica, ambiente ed effetti si scelgono separatamente.

## Verifica delle risposte

- Il client invia `getValue("ascii-math")` di MathLive.
- **Con il backend** (`npm run dev`): il gioco controlla `/api/health` all'avvio e invia ogni risposta a `POST /api/puzzles/{id}/verify`. Solo SymPy deriva e confronta (`docs/design/backend.md`). Il feedback specifico sull'errore (fg)′ = f′g′ vale per i meccanismi la cui regola nomina il prodotto.
- **Senza backend** (online su GitHub Pages, o se il server non risponde): verifica di prova locale (`verify.ts`) su punti campione. Accetta forme equivalenti, ma non è una verifica simbolica robusta.
- `<html data-verify="sympy|locale">` indica la modalità attiva (usato dai test).
- Al suo avvio il backend carica `content/campaign.json` e controlla con SymPy che ogni `derivativeSympy` sia la derivata di `functionSympy`: un errore nei contenuti ferma l'avvio.

## Punteggio e salvataggio

- Per meccanismo: 50 primo tentativo, 25 senza indizi, 15 senza errori, 10 entro il tempo indicativo (massimo 400 per stanza). Nessun blocco dovuto a punteggio, errori o indizi.
- Progresso per capitolo in `localStorage`, chiave `palazzo-derivate:gioco:<slug>`, con la versione dei contenuti (`gioco-1`): cambiando versione i progressi ripartono. I progressi delle vecchie demo non vengono ripresi.
- Ingresso nella stanza in `sessionStorage` (`palazzo-derivate:gioco-entered:<slug>`), per non riproporre il benvenuto a ogni ricarica.

## Contenuti

Sorgente unica: `content/campaign.json`, letta dal gioco e dal backend.

- Campagna: `version`, `title`, `rooms` (gli otto capitoli in ordine).
- Capitolo: `id`, `number`, `slug`, `name`, `hour`, `theme`, `scene` (`court` | `tower` | `plain`), `intro`, `outro` (racconto di Sherazade, regole in `docs/design/narrative.md`), `copy` (testi dell'interfaccia: `eyebrow`, `welcomeTitle`, `welcomeCopy`, `enter`, `completeState`, `completionEyebrow`, `completionTitle`, `admire`, `resetToast`, `exitUnlocked`, `next` facoltativo), `mechanisms`.
- Meccanismo: `id`, `name`, `kind` (corte: `gnomon` | `step` | `sigil` | `gate`; torre: `pair` | `eccentric` | `root` | `great`; schermata semplice: `m1` … `m4`; segreti: `secret`), `icon`, `functionDisplay`, `functionSympy`, `functionLatex`, `derivativeSympy`, `prompt`, `rule`, `difficulty`, `targetSeconds`, `hints`, `exit` e `secret` facoltativi.
- I meccanismi segreti sono nei contenuti e il backend li sa verificare, ma il gioco non li mostra: li attiverà il pannello docente.
- Il file contiene le derivate attese: nella versione statica servono alla verifica di prova. Il backend non le espone in nessuna risposta.

## Build e pubblicazione

```bash
npm run dev      # gioco su http://localhost:5173 e backend su :8000
npm run build    # type-check e build statica in dist/
make             # avvia gioco e backend e apre il browser; make statico, make stop
```

Il workflow `deploy-pages.yml` pubblica `dist/` su GitHub Pages a ogni push su `main`; `scripts/deploy-online.sh` fa test, build, commit, push e verifica le pagine. Godot non fa più parte della pubblicazione.

## Fuori scope per ora

Pannello docente e sessioni (prossimo passo), backend ospitato online, meccanismi segreti, illustrazione dei sei capitoli in schermata semplice, pagine del quaderno cliccabili, clessidra nell'HUD, voce di Sherazade negli indizi, account e classi, versione 3D.

## Revisione

I test E2E (`tests/e2e/game.spec.ts`, desktop e portrait) girano con il backend e coprono: errori, sintassi e indizi; completamento di corte e torre; ripresa e reset; visibilità dei meccanismi e immagini caricate; tastiera; verifica SymPy con feedback sul prodotto; passaggio dalla corte alle fontane e ripresa dal primo capitolo non completato; schermata semplice; mappa con capitoli chiusi. I test unitari controllano contenuti, verifica di prova, tastiera e redirect delle vecchie demo; quelli del backend (`server/tests/`) la verifica simbolica su tutta la campagna.

Restano manuali il giudizio su disegno e animazioni e il controllo della build statica (verifica di prova attiva, `data-verify="locale"`).
