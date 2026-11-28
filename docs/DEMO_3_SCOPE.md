# Demo-3 — Due stanze, quattro meccanismi ciascuna

## Esperienza

La demo-3 mette in pratica lo stile cartoon descritto in [`docs/design/style.md`](./design/style.md) (sezione 7) in due stanze illustrate, spente all'inizio, con quattro meccanismi da risvegliare ciascuna. Non sostituisce la vertical slice `demo-1` né la campagna `demo-2`; isola e dimostra il linguaggio visivo in scene compiute.

| Stanza                    | Indirizzo               | Tema         | Argomento                   |
| ------------------------- | ----------------------- | ------------ | --------------------------- |
| La Corte delle Meridiane  | `/demo-3/`              | fiaba solare | potenze, prodotto, radicali |
| La torre degli ingranaggi | `/demo-3/?stanza=torre` | officina     | regola del prodotto         |

Al completamento della corte il riepilogo propone di salire alla torre. La torre è raggiungibile anche dal taccuino delle regole e dall'indirizzo, senza blocchi: serve a rivedere le stanze una alla volta. Le altre stanze della campagna non sono ancora incluse.

URL previsto su GitHub Pages: `https://coachgodzup.github.io/palazzo_derivate/demo-3/`.

Flusso: benvenuto → osservazione → quattro meccanismi (in ordine libero) → completamento → la corte torna a colori.

## Stile grafico

I punti seguenti descrivono la corte; la torre usa la stessa cornice e le differenze indicate in `docs/design/style.md`, sezione 7.

- **Tema «fiaba solare»**, scelto dal campo `room.theme`; variabili in `demo-3/theme.css`.
- **Scena a tutto schermo** disegnata in SVG da `demo-3/scene.ts`: sbiadita finché la stanza non è risolta, con una disposizione dedicata agli schermi verticali.
- **Interfaccia da gioco**: punteggio con una stella per meccanismo, titolo su nastro, pulsanti `?` e ricomincia, quattro pulsanti dei meccanismi in basso, dialoghi su pergamena.
- **Un meccanismo risolto si accende nella scena**: il sole si sveglia, gli ingranaggi girano, la fontana zampilla, la porta si spalanca.
- **Completamento**: la corte torna a colori, un lampo di luce attraversa la scena, i pulsanti scivolano via e compare il **riepilogo di completamento** (punteggio `/ 400`), come descritto in `docs/design/gameplay.md`, «Completamento della stanza».
- **Asset**: interfaccia da UI Pack Adventure di Kenney (CC0) e font Fredoka (OFL), elencati in `demo-3/CREDITS.md`.

## Verifica mock

La demo è interamente statica: non chiama FastAPI e non usa SymPy.

- L'input usa MathLive e invia `getValue("ascii-math")` come nelle demo precedenti. Il dialogo enigma riusa il modello HTML della demo-1: funzione in un `<math-field>` in sola lettura, risposta libera nel secondo campo, tastiera delle derivate condivisa con la demo-2 e campi disattivati quando il meccanismo è risolto.
- `demo-3/verify.ts` è identico a quello della demo-2: normalizza la risposta, interpreta un sottoinsieme controllato di espressioni e confronta la risposta con la derivata attesa su punti campione.
- Sono accettate forme equivalenti non semplificate; il confronto non è una verifica simbolica robusta e va presentato come mock.
- Punteggio per meccanismo: 50 primo tentativo, 25 senza indizi, 15 senza errori, 10 entro il tempo indicativo (massimo 100 × 4 = 400).
- Progresso, punteggio, indizi e stato sono salvati in `localStorage` con la versione `demo-3.0`, separati per stanza (`palazzo-derivate:demo3` per la corte, `palazzo-derivate:demo3:torre` per la torre).
- Una sequenza di lettere senza spazi, come `2xsqrt(x)` prodotta da MathLive, è letta come prodotto di nomi noti.
- Indizi progressivi (massimo tre per meccanismo) e nessun blocco dovuto a errori o punteggio.

## Contenuti

- Sorgente unica dei contenuti: `demo-3/rooms.json`.
- Campi per stanza: `id`, `slug`, `name`, `theme`, `scene` (`court` | `tower`), `intro`, `outro`, `copy` (testi dell'interfaccia), `previous` / `next` facoltativi, `mechanisms`.
- Campi per meccanismo: `id`, `name`, `kind` (corte: `sigil` | `gear` | `fountain` | `gate`; torre: `pair` | `eccentric` | `root` | `great`), `icon`, `functionDisplay`, `functionSympy`, `functionLatex`, `derivativeSympy`, `prompt`, `rule`, `difficulty`, `targetSeconds`, `hints`.
- Torre: la prima coppia, la ruota eccentrica, la ruota e la radice, il grande meccanismo. Funzioni, derivate e indizi sono quelli del capitolo 2 di `demo-2/campaign.json`.
- Corte: il sigillo solare (`3x²−5x+4`), gli ingranaggi gemelli (`(3x²−2)(x+1)`), la fontana del tempo (`3√x+2x^(3/2)`), la porta delle meridiane (`2x⁵−4x⁻²+3`).
- I testi sono in italiano e vivono nel file dei contenuti perché questa demo è un prototipo separato dal catalogo i18n della demo-1.

## Build e pubblicazione

```bash
npm run build
```

Il comando esegue il type-check, il build della demo-1 in `dist/`, della demo-2 in `dist/demo-2/` e della demo-3 in `dist/demo-3/` tramite `vite.demo3.config.ts`. Il workflow `deploy-pages.yml` pubblica l'intera cartella `dist`, quindi la nuova pagina compare sotto `/demo-3/`.

In sviluppo: `npm run dev:demo3`, con pagina su `http://localhost:5175`. Per avviarla e aprirla subito nel browser: `make` (torre) oppure `make corte`; `make stop` la spegne.

## Fuori scope

Verifica SymPy reale, account e classi, dashboard docente, sessione di gioco con codice, statistiche online, audio procedurale, asset senza licenza CC0/OFL, temi diversi da «fiaba solare» e «officina», campagna completa e percorso applicativo I Segreti del Tempo.

## Revisione

I test automatici in `tests/e2e/demo-3.spec.ts` coprono, su desktop e portrait, errori e indizi, completamento in ordine libero, ripresa, reset e visibilità dei meccanismi; per la torre anche progressi separati, immagini caricate e passaggio dalla corte. Resta manuale il giudizio su disegno e animazioni.

1. Aprire la pagina su desktop e a 390×844 px.
2. Verificare che la scena sia sbiadita all'inizio, che i quattro meccanismi restino visibili tra HUD e pulsanti e che i pulsanti siano 2×2 su portrait.
3. Risolvere un meccanismo e verificare che, chiuso il dialogo, si accenda nella scena e compaia la sua stella.
4. Risolvere i quattro meccanismi e verificare che la corte torni a colori, la porta si apra, i pulsanti scivolino via e il lampo di luce sia evidente.
5. Verificare che, dopo il completamento, compaia il riepilogo a modale con punteggio, tentativi, indizi e tempo attivo, e che «Ammira la corte» lo chiuda e «Ricomincia la stanza» riporti la corte allo stato iniziale.
6. Provare una risposta corretta in forma non semplificata, una errata e una sintassi incompleta.
7. Verificare indizi progressivi, punteggio, ripresa dopo reload e reset.
8. Verificare che con `prefers-reduced-motion` le animazioni si riducano a cambi di stato, mentre il riepilogo di completamento resti leggibile.
9. Verificare che ogni file in `demo-3/assets/` sia elencato in `demo-3/CREDITS.md`.
