# Demo-3 — Due stanze, quattro meccanismi ciascuna

## Esperienza

La demo-3 mette in pratica lo stile cartoon descritto in [`docs/design/style.md`](./design/style.md) (sezione 7) in due stanze illustrate, spente all'inizio, con quattro meccanismi da risvegliare ciascuna. Non sostituisce la vertical slice `demo-1` né la campagna `demo-2`; isola e dimostra il linguaggio visivo in scene compiute.

| Stanza                    | Indirizzo               | Tema         | Argomento                         |
| ------------------------- | ----------------------- | ------------ | --------------------------------- |
| La Corte delle Meridiane  | `/demo-3/`              | fiaba solare | tutorial: derivata e prime regole |
| La torre degli ingranaggi | `/demo-3/?stanza=torre` | officina     | regola del prodotto               |

Al completamento della corte il riepilogo propone di salire alla torre. La torre è raggiungibile anche dal taccuino delle regole e dall'indirizzo, senza blocchi: serve a rivedere le stanze una alla volta. Le altre stanze della campagna non sono ancora incluse.

URL previsto su GitHub Pages: `https://coachgodzup.github.io/palazzo_derivate/demo-3/`.

Flusso: benvenuto → osservazione → tre meccanismi in ordine libero → l'uscita si sblocca → completamento → la corte torna a colori.

## Differenze tra le due stanze

La corte è il tutorial (capitolo 0 del GDD), la torre è il capitolo 2. Il capitolo 1, il cortile delle fontane, non è ancora presente.

### Matematica

| Posizione | Corte: meccanismo, regola           | Complessità, tempo | Torre: meccanismo, regola               | Complessità, tempo |
| --------- | ----------------------------------- | ------------------ | --------------------------------------- | ------------------ |
| 1         | gnomone, potenza                    | 1, 60 s            | prima coppia, prodotto                  | 2, 150 s           |
| 2         | passo dell'ombra, pendenza costante | 1, 60 s            | ruota eccentrica, prodotto              | 2, 150 s           |
| 3         | sigillo, potenze e somme            | 2, 90 s            | ruota e radice, prodotto e radicali     | 3, 180 s           |
| 4         | porta, potenze e somme              | 2, 120 s           | grande meccanismo, prodotto di polinomi | 3, 210 s           |

La corte introduce la derivata con parabole, rette e polinomi di secondo grado; la torre insiste sulla regola del prodotto con difficoltà crescente. La somma dei tempi indicativi è 330 s per la corte e 690 s per la torre. La complessità è mostrata su una scala di tre rombi. In entrambe le stanze i primi tre meccanismi si risolvono in ordine libero; il quarto, d'uscita (porta delle meridiane e grande meccanismo), si sblocca dopo gli altri tre. Finché è bloccato il pulsante è disattivato e lo dice a parole; allo sblocco un avviso lo annuncia (`copy.exitUnlocked`).

### Scena e animazioni

| Aspetto                 | Corte                                                                 | Torre                                                           |
| ----------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------- |
| Costruzione             | SVG disegnato in `scene.ts`                                           | immagini pronte composte da `tower.ts`                          |
| Ambiente                | cortile all'aperto: cielo, cupole, mura, palme                        | interno: muro a mattoni, colonne, finestre, catene              |
| Icone dei pulsanti      | disegni a tratto, un solo colore                                      | sprite a colori, anche a meccanismo spento                      |
| Sfondo al completamento | torna a colori                                                        | torna a colori e si accendono le torce                          |
| Disposizione verticale  | porta e gnomone in alto, sigillo e passo dell'ombra in basso          | portale e leva con ruota in alto, coppia ed eccentrica in basso |
| Meccanismi accesi       | ombra sul quadrante, ombra a tacche, sole sveglio, porta sul giardino | ruote, contrappeso, leva, portale sul cielo                     |

Nella torre la ruota eccentrica gira senza la rotazione di avvio delle altre ruote.

### Interfaccia, navigazione e salvataggio

| Aspetto                       | Corte                                                      | Torre                                  |
| ----------------------------- | ---------------------------------------------------------- | -------------------------------------- |
| Testi della stanza            | `room.copy` della corte                                    | `room.copy` della torre                |
| Riepilogo di completamento    | «Sali alla torre» principale, «Ammira la corte» secondario | solo «Ammira la torre»                 |
| Link nel taccuino             | «Sali alla torre degli ingranaggi →»                       | «← Torna alla corte»                   |
| Chiave del progresso          | `palazzo-derivate:demo3`                                   | `palazzo-derivate:demo3:torre`         |
| Chiave di ingresso (sessione) | `palazzo-derivate:demo3-entered`                           | `palazzo-derivate:demo3-entered:torre` |

### Cosa è uguale

Struttura della pagina, flusso, uscita bloccata, verifica mock, punteggio (`/ 400`), tre indizi per meccanismo, tastiera, taccuino delle regole, lampo di luce, ritardo del riepilogo e variabili dell'interfaccia: il tema «officina» ridefinisce solo il colore di fondo `--theme-sky`.

### Limiti noti

- La torre annuncia la via «verso la sala del tesoro», stanza non ancora presente.
- Lo gnomone è un normale esercizio su `x²`: l'esplorazione interattiva del rapporto incrementale e della tangente (GDD, 0.1) non è ancora presente.
- Il campo `icon` di meccanismo è nei contenuti ma l'interfaccia non lo mostra: le icone vengono dalla scena.
- Il colore `theme-color` del browser, definito in `index.html`, resta quello della corte anche nella torre.

## Stile grafico

I punti seguenti descrivono la corte; la torre usa la stessa cornice, con le differenze elencate sopra e in `docs/design/style.md`, sezioni 3.1 e 7.

- **Tema «fiaba solare»**, scelto dal campo `room.theme`; variabili in `demo-3/theme.css`.
- **Scena a tutto schermo** disegnata in SVG da `demo-3/scene.ts`: sbiadita finché la stanza non è risolta, con una disposizione dedicata agli schermi verticali.
- **Interfaccia da gioco**: punteggio con una stella per meccanismo, titolo su nastro, pulsanti `?` e ricomincia, quattro pulsanti dei meccanismi in basso, dialoghi su pergamena.
- **Benvenuto compatto**, pensato per stare su uno smartphone senza scorrere: titolo, racconto di Sherazade, i tre passi (Scegli · Deriva · Risveglia) come etichette su una riga, la regola d'uscita della stanza (`copy.welcomeCopy`) e il pulsante d'ingresso. La nota sulla verifica mock è nel taccuino delle regole.
- **Un meccanismo risolto si accende nella scena**: l'ombra dello gnomone percorre il quadrante accelerando, quella sulla pietra graduata avanza di tratti uguali, il sole si sveglia, la porta si spalanca.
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
- Campi per stanza: `id`, `slug`, `name`, `theme`, `scene` (`court` | `tower`), `intro` e `outro` (racconto di Sherazade, mostrato nel benvenuto e nel riepilogo di completamento; regole dei testi in `docs/design/narrative.md`), `copy` (testi dell'interfaccia: `eyebrow`, `welcomeTitle`, `welcomeCopy` con la regola d'uscita della stanza, `enter`, `completeState`, `completionEyebrow`, `completionTitle`, `admire`, `resetToast`, `exitUnlocked`), `previous` / `next` facoltativi, `mechanisms`.
- Campi per meccanismo: `id`, `name`, `kind` (corte: `gnomon` | `step` | `sigil` | `gate`; torre: `pair` | `eccentric` | `root` | `great`), `icon`, `functionDisplay`, `functionSympy`, `functionLatex`, `derivativeSympy`, `prompt`, `rule`, `difficulty`, `targetSeconds`, `exit`, `hints`.
- Torre: la prima coppia, la ruota eccentrica, la ruota e la radice, il grande meccanismo. Funzioni, derivate e indizi sono quelli del capitolo 2 di `demo-2/campaign.json`.
- Corte: lo gnomone (`x²`), il passo dell'ombra (`4x+1`), il sigillo solare (`x²+2x`), la porta delle meridiane (`3x²−5x+4`). Funzioni, derivate e indizi sono quelli del capitolo 0 di `demo-2/campaign.json`. Gli identificativi (`c0-r1` … `c0-r4`) sono nuovi: i progressi salvati per la corte precedente vengono ignorati, quelli della torre restano.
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

I test automatici in `tests/e2e/demo-3.spec.ts` coprono, su desktop e portrait, errori e indizi, uscita bloccata fino al terzo meccanismo, completamento, ripresa, reset e visibilità dei meccanismi; per la torre anche progressi separati, immagini caricate e passaggio dalla corte. Resta manuale il giudizio su disegno e animazioni.

1. Aprire la pagina su desktop e a 390×844 px.
2. Verificare che la scena sia sbiadita all'inizio, che i quattro meccanismi restino visibili tra HUD e pulsanti e che i pulsanti siano 2×2 su portrait.
3. Risolvere un meccanismo e verificare che, chiuso il dialogo, si accenda nella scena e compaia la sua stella.
4. Risolvere i quattro meccanismi e verificare che la corte torni a colori, la porta si apra, i pulsanti scivolino via e il lampo di luce sia evidente.
5. Verificare che, dopo il completamento, compaia il riepilogo a modale con punteggio, tentativi, indizi e tempo attivo, e che «Ammira la corte» lo chiuda e «Ricomincia la stanza» riporti la corte allo stato iniziale.
6. Provare una risposta corretta in forma non semplificata, una errata e una sintassi incompleta.
7. Verificare indizi progressivi, punteggio, ripresa dopo reload e reset.
8. Verificare che con `prefers-reduced-motion` le animazioni si riducano a cambi di stato, mentre il riepilogo di completamento resti leggibile.
9. Verificare che ogni file in `demo-3/assets/` sia elencato in `demo-3/CREDITS.md`.
10. Ripetere i punti 1–8 sulla torre (`?stanza=torre`): le torce si accendono solo a stanza completata, il portale si apre sul cielo e il riepilogo non propone una stanza successiva.
