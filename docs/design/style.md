# Stile grafico

> **Nota del 30 novembre 2026.** Le demo sono state riunite nel gioco (`game/`, perimetro in `docs/GIOCO.md`), che continua la demo-3. Demo-1 e demo-2 sono archiviate nel tag git `archivio-demo-1-2-4`: i riferimenti a loro qui sotto descrivono quell'archivio. Dove il testo parla di demo-3, `demo-3/rooms.json` o `demo-3/…`, oggi valgono il gioco, `content/campaign.json` e `game/…`.

Documento delle decisioni di stile grafico. Le regole di perimetro restano in `docs/GIOCO.md`; questo file descrive le palette colori, gli sfondi e le animazioni visive del gioco.

Stato: **implementato in demo-1, demo-2 e demo-3**, con due linguaggi visivi. La demo-1 (scena Phaser e `client/styles.css`) e la demo-2 (`demo-2/theme.css`) usano la palette Retro 82; la demo-3 usa lo stile cartoon per stanza descritto nella sezione 7.

Legenda degli stati usata nei design doc: **Proposta** (da decidere o da implementare), **In corso**, **Implementato in demo-N**, **Congelato**, **Futuro**.

## 1. Colori — Palette Retro 82 (demo-1 e demo-2)

La palette colori principale è tratta da **Retro 82 di Omarchy** (https://omarchy.gallery/themes/retro-82), adattata per l'escape room didattica.

### 1.1 Palette ufficiale Retro 82

| Nome                 | Colore Esadecimale | Note                                            |
| -------------------- | ------------------ | ----------------------------------------------- |
| `background`         | `#05182e`          | Sfondo scuro principale                         |
| `foreground`         | `#f6dcac`          | Testo principale (contrasto 13.4:1)             |
| `accent`             | `#faa968`          | Arancione brillante — usato per elementi attivi |
| `muted`              | `#2a6b78`          | Grigio-azzurro — elementi secondari             |
| `red`                | `#f85525`          | Rosso — errori o attenzione                     |
| `orange`             | `#faa968`          | Arancione — stesso dell'accent                  |
| `yellow`             | `#e97b3c`          | Arancio bruciato — richiami, evidenziazioni     |
| `green`              | `#028391`          | Verde petrolio — successo, stato attivo         |
| `cyan`               | `#8cbfb8`          | Turchese — accenti acqua/fluidità               |
| `blue`               | `#3f8f8a`          | Verde acqua — meccanismi, elementi              |
| `magenta`            | `#3f8f8a`          | Duplicato di `blue` nella palette originale     |
| `brown`              | `#743d1e`          | Marrone — elementi legno/ottone                 |
| `darker background`  | `#020c17`          | Sfondo più scuro (overlay, profondità)          |
| `dark background`    | `#031222`          | Sfondo secondario                               |
| `lighter background` | `#0a2540`          | Sfondo chiaro (transizioni)                     |

### 1.2 Mappatura applicazione gioco

I token CSS sono definiti in `client/styles.css` e in `demo-2/theme.css`. Il file di tema è autosufficiente e importabile da una pagina che usi MathLive o i componenti condivisi di `client/styles.css`.

```css
:root {
  --r82-bg: #05182e; /* sfondo principale */
  --r82-bg-darker: #020c17; /* input, profondità */
  --r82-bg-dark: #031222; /* pannelli laterali */
  --r82-bg-light: #0a2540; /* superfici sollevate, tasti */
  --r82-fg: #f6dcac; /* testo leggibile */
  --r82-accent: #faa968; /* bottoni, focus, elementi attivi */
  --r82-muted: #2a6b78; /* bordi e disabilitati */
  --r82-red: #f85525; /* risposta errata */
  --r82-orange: #faa968; /* sinonimo dell'accento */
  --r82-yellow: #e97b3c; /* attenzione, fine gradiente */
  --r82-green: #028391; /* risposta corretta, bordi e fondi */
  --r82-cyan: #8cbfb8; /* testo di successo e secondario */
  --r82-blue: #3f8f8a; /* meccanismi, profondità */
  --r82-brown: #743d1e; /* legno e ottone */
  --r82-selection: #134e5a; /* selezione del testo */
}
```

I nomi storici del progetto restano disponibili come alias, così i componenti condivisi non vanno riscritti:

| Alias           | Token Retro 82              |
| --------------- | --------------------------- |
| `--night`       | `--r82-bg`                  |
| `--panel`       | `--r82-bg-dark`             |
| `--panel-light` | `--r82-bg-light`            |
| `--gold`        | `--r82-accent`              |
| `--gold-pale`   | `--r82-fg`                  |
| `--muted`       | `--r82-muted`               |
| `--teal`        | `--r82-cyan`                |
| `--line`        | `rgba(250, 169, 104, 0.22)` |

La palette sostituisce la precedente Catppuccin Mocha usata nella demo-2.

### 1.3 Selezione, tastiera e focus

La palette non basta: testo e superfici interattive devono restare leggibili.

- **Selezione del testo**: fondo `#134e5a` con testo `#f6dcac`, sia nell'HTML sia nel campo MathLive. Il valore predefinito di MathLive era quasi bianco con testo chiaro e rendeva il testo evidenziato illeggibile.
- **Tastiera virtuale MathLive**: fondo `--r82-bg-dark`, tasti `--r82-bg-light`, bordo `--r82-muted`, testo `--r82-fg`. Il tasto premuto usa l'arancione `--r82-accent` con testo `--r82-bg-darker`.
- **Focus**: anello giallo-crema `--r82-fg` sui pulsanti e bordo arancione sul contenitore di risposta; il campo MathLive non disegna un secondo riquadro bianco.
- **Stati semantici**: bordo verde `#028391` e testo ciano `#8cbfb8` per il successo; rosso `#f85525` per l'errore. Il colore è sempre accompagnato da testo o icona.

La celebrazione di una stanza risolta usa la stessa palette: runa e alone arancioni, punteggio su fondo verde/ciano; i dettagli di interazione sono in `docs/design/gameplay.md`.

## 2. Sfondi delle stanze

Stato: **implementato in demo-3** con una scena SVG illustrata. Nella demo-2 ogni stanza è una card dell'interfaccia e non ha uno sfondo dedicato.

Ogni stanza dispone di uno **sfondo spento** che funge da contesto visivo e che torna a colori e si anima al completamento di tutti gli enigmi della stanza.

### 2.1 Specifiche tecniche

- **Formato**: SVG generato in codice (demo-3, corte: `scene.ts`), immagini pronte posizionate in livelli SVG (demo-3, torre: `tower.ts`) oppure immagine PNG/WebP con licenza verificata, adattabile da schermi larghi fino a 360 px in verticale.
- **Stato spento**: la demo-3 applica a sfondo e meccanismi `saturate(0.25) sepia(0.3)` (scena sbiadita e polverosa); la demo-1 applica al canvas Phaser `saturate()` progressiva (0,12 → 1). Testo e pulsanti restano fuori dal filtro.
- **Inquadratura**: l'area di gioco deve restare sempre visibile. La demo-3 calcola il `viewBox` in modo che i meccanismi stiano tra l'HUD e i pulsanti, con una disposizione dedicata agli schermi verticali.
- **Caricamento**: gli sfondi potranno essere definiti in `content/demo.json` per ogni stanza nel campo `backgroundImage`. Oggi la demo-3 compone ogni scena nel proprio modulo (`scene.ts`, `tower.ts`) e non legge ancora quel campo.

### 2.2 Comportamento animato al completamento

Quando l'ultimo enigma della stanza è stato risolto (cioè quando tutti i meccanismi sono stati attivati), lo sfondo passa da statico ad animato. L'animazione è definita in CSS o in Phaser e può essere una di queste tipologie, a scelta del livello:

| Tipo          | Descrizione                                                                    |
| ------------- | ------------------------------------------------------------------------------ |
| **Fountain**  | Una fontana "spenta" fa fluire l'acqua; particelle luminose seguono il flusso. |
| **Clock**     | L'ago di un orologio ricomincia a girare in senso orario.                      |
| **Gears**     | Ingranaggi che erano fermi riprendono a ruotare lentamente.                    |
| **Particles** | Piccole particelle luminose emergono dal centro dello schermo e si dissolvono. |

Oltre all'animazione dello sfondo, il completamento è segnalato da un **lampo di luce** e da un **riepilogo di completamento**; tempi e contenuti sono descritti in `gameplay.md`, sezione «Completamento della stanza», che è la fonte di riferimento.

L'animazione deve rispettare `prefers-reduced-motion`: in caso di attivazione delle preferenze di sistema, l'animazione si riduce a un cambio di stato statico (es. la fontana diventa "attiva" senza flusso animato, l'orologio salta all'ora corretta). Il lampo di luce e il riepilogo restano presenti perché il completamento è comunicato anche senza movimento.

## 3. Meccanismi e pulsanti

Stato: **implementato in demo-3**. La demo-2 continua a usare le card delle stanze.

Ogni stanza ha **quattro meccanismi**, ciascuno composto da:

1. **Meccanismo nella scena** — un disegno con due aspetti, spento e acceso, in un livello SVG proprio (`.layer[data-kind]`).
2. **Pulsante** — apre l'esercizio; nella demo-3 i quattro pulsanti sono in basso (2×2 sotto gli 820 px di larghezza), con icona, nome e stato scritto («spento» / «★ acceso»).

I pulsanti hanno un target minimo di 44×44 px. La scena è decorativa (`aria-hidden`): ogni azione passa dai pulsanti.

### 3.1 Stati del meccanismo

Corte delle Meridiane:

| Meccanismo            | Spento                               | Acceso                                              |
| --------------------- | ------------------------------------ | --------------------------------------------------- |
| Lo gnomone            | quadrante con un'ombra tenue e ferma | l'ombra percorre il quadrante, sempre più in fretta |
| Il passo dell'ombra   | ombra corta ai piedi dell'obelisco   | l'ombra avanza di una tacca alla volta              |
| Sigillo solare        | il sole dorme («z z»)                | si sveglia, sorride e ruota i raggi                 |
| Porta delle meridiane | ante chiuse                          | le ante si spalancano sul giardino                  |

Torre degli ingranaggi:

| Meccanismo           | Spento                                                        | Acceso                                                                                                             |
| -------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| La prima coppia      | ruota grande e piccola ferme sui loro montanti                | si gira la manovella; la piccola gira al contrario, più svelta (periodi come i diametri), e lo mostra il contagiri |
| La ruota eccentrica  | camma ferma, maglio giù fra le guide                          | la camma gira attorno al perno fuori centro e il maglio la segue, su e giù                                         |
| La ruota e la radice | argano fermo, secchio a terra, fune tesa                      | l'argano gira, la fune si avvolge e il secchio sale verso il piano di sopra, poi torna                             |
| Il grande meccanismo | quadrante sopra il portale con le lancette ferme, ante chiuse | le lancette corrono in senso orario, le ruote ai lati girano, le ante si aprono sulla scala                        |

La risposta errata fa tremare il campo di inserimento (300–400 ms) e mostra sempre un messaggio.

### 3.2 Completamento della stanza

La reazione di ogni meccanismo parte quando il dialogo dell'enigma si chiude, così il giocatore la vede. Con l'ultimo meccanismo anche lo sfondo torna a colori, un **lampo di luce** (`.scene-flash`) attraversa la scena, i pulsanti scivolano verso il basso e compare il **riepilogo di completamento** (dettagli in `gameplay.md`).

## 4. Meccanismi della Corte delle Meridiane

Stato: **implementato in demo-1 e demo-3**, con meccanismi diversi.

La demo-1 ha tre meccanismi in ordine obbligato (**sigillo → ingranaggi → fontana**) e la porta come esito finale. La demo-3 segue il tutorial del GDD (capitolo 0): ingranaggi e fontana appartengono ora alla torre e al cortile delle fontane, e nella corte li sostituiscono lo gnomone e il passo dell'ombra. In demo-3 il quarto meccanismo di ogni stanza è l'uscita e si sblocca dopo gli altri tre, risolvibili in ordine libero.

| Meccanismo                           | demo-1 (`mechanism`) | demo-3 (`kind`) |
| ------------------------------------ | -------------------- | --------------- |
| Lo gnomone                           | —                    | `gnomon`        |
| Il passo dell'ombra                  | —                    | `step`          |
| Sigillo solare (`#faa968` in demo-1) | `seal`               | `sigil`         |
| Ingranaggi gemelli (`#3f8f8a`)       | `gears`              | —               |
| Fontana del tempo (`#028391`)        | `fountain`           | —               |
| Porta delle meridiane                | esito finale         | `gate`          |

Quando tutti i meccanismi della stanza sono risolti, la corte torna a colori e la porta finale si apre.

## 5. Accessibilità e movimento ridotto

- Tutte le animazioni devono rispettare la query `prefers-reduced-motion: reduce`. Se attiva:
  - Le particelle e il `pulse` dei pulsanti sono disabilitati.
  - Gli shake degli errori diventano un cambio istantaneo di posizione (nessun movimento).
  - Le animazioni di completamento (pulsanti che scivolano via, sfondo, porta) diventano cambi di stato immediati.
- Contrasti su `--r82-bg` (`#05182e`), calcolati secondo WCAG 2.1:

  | Token          | Colore    | Contrasto | Uso ammesso                         |
  | -------------- | --------- | --------: | ----------------------------------- |
  | `--r82-fg`     | `#f6dcac` |    13,4:1 | testo                               |
  | `--r82-accent` | `#faa968` |     9,3:1 | testo e componenti                  |
  | `--r82-cyan`   | `#8cbfb8` |     8,7:1 | testo e componenti                  |
  | `--r82-yellow` | `#e97b3c` |     6,3:1 | testo e componenti                  |
  | `--r82-red`    | `#f85525` |     5,4:1 | testo e componenti                  |
  | `--r82-green`  | `#028391` |     4,0:1 | bordi e testo grande, non il corpo  |
  | `--r82-muted`  | `#2a6b78` |     3,0:1 | solo bordi e decorazioni, non testo |

  `--text-muted` oggi punta a `--r82-muted` e quindi non raggiunge AA per il testo: va corretto nei temi Retro 82.

- Contrasti del tema «fiaba solare» (demo-3):

  | Coppia                              | Contrasto |
  | ----------------------------------- | --------: |
  | inchiostro su pergamena             |    13,0:1 |
  | inchiostro tenue su pergamena       |     7,1:1 |
  | accento su pergamena                |     6,2:1 |
  | crema su pulsante principale        |     5,2:1 |
  | crema su nastro                     |     4,7:1 |
  | inchiostro su pulsante spento       |     6,5:1 |
  | verde di successo sul proprio fondo |     6,2:1 |
  | rosso di errore sul proprio fondo   |     6,1:1 |

- Target touch minimo 44×44 px per tutti i bottoni meccanismo.
- Il testo è sempre presente come rinforzo: il colore da solo non comunica lo stato (per esempio, il rosso dell'errore è affiancato da un messaggio).

### 5.1 Consumo su telefono

Dal 21 dicembre 2026, dopo segnalazioni di iPhone caldi e batteria scarica. Un'animazione CSS su un elemento dentro una scena SVG non va alla GPU: ogni fotogramma ridisegna tutto il livello, a piena densità di schermo. Quindi:

- **Sala ferma sotto una finestra.** Con l'enigma, la mappa, il taccuino o un'altra `.modal` aperta, come sotto il libro e il duello, le animazioni della sala vanno in pausa e gli shader non disegnano (`game/scene/scene.css`, `COVERS` in `game/scene/effects/surface.ts`). La sala scurita resta visibile, ferma; riparte alla chiusura, anche dopo una risposta giusta.
- **Ferme le parti che non si vedono.** `when-on`/`when-off` nello stato opposto, `only-landscape`/`only-portrait` nell'altra inquadratura, le fasi `tm-from-N`/`tm-until-N` della Camera del Tempo e le riserve del vapore quando c'è lo shader: animazioni in pausa (`game/scene.css`). Una nuova classe che nasconde una parte animata va aggiunta a quell'elenco.
- **Shader a 30 disegni al secondo su ogni schermo**, telefoni compresi (dal 26 dicembre 2026; prima 15 sugli schermi touch). A 30 un disegno ogni due fotogrammi resta allineato ai 60 Hz; le superfici con un ritmo proprio più basso (vasche, vapore a 15) lo tengono.
- **Lo shader calcola solo la parte che si vede** (`visiblePart` in `game/scene/effects/surface.ts`). Sul telefono in verticale la scena è più larga dello schermo: di una superficie a metà fuori si disegna e si copia solo il riquadro visibile, con un margine, grazie allo _scissor_ di WebGL. Restano intere le superfici ferme, i giri registrati e quelle capovolte o ruotate.
- **Poche superfici, grandi solo dove c'è acqua** (dal 22 dicembre 2026). Ogni superficie costa un disegno e una copia a ogni passo, anche se è piccolissima: un canvas resta sopra i 17 000 pixel (`MIN_PIXELS`), così un filo largo 5 pixel ne calcola il triplo. Regole:
  - **Un solo Voronoi per un insieme d'acqua.** Le acequie della Corte, il canale madre e le canalette, sono una sola superficie sul suolo: lo shader salta i pixel fuori dalle canalette (`lanes`) e fa scorrere il madre di traverso (`band`). Prima erano dieci superfici e il suolo calcolava il Voronoi anche sotto il pavimento nascosto dal ritaglio.
  - **Uno strato per superficie.** Niente secondo Voronoi sovrapposto in trasparenza (la vasca del portale delle Fontane ne aveva uno al 16%).
  - **I fili d'acqua sottili non usano lo shader.** Fino a una decina di unità di larghezza (le canne, i getti delle bocche, il getto dell'Hammam) sono SVG: acqua piatta e strisce chiare che scendono a scatti di 15 al secondo (`waterThread` in `game/scene/effects/water.ts`, `.water-thread` in `game/scene/scene.css`). Larghi pochi pixel, il Voronoi non si vedeva.
  - **Schizzi e canalette sottili in SVG** (dal 24 dicembre 2026). Nelle Fontane gli zampilli piccoli (bocche, canne, base del velo, noria, gocciolio dei secchi) sono solo una schiuma ferma in SVG (`foam` in `game/rooms/fountains.ts`): dal 24 dicembre 2026 niente gocce, che costavano elementi senza che si notassero; lo shader resta per lo zampillo del portale e i calici. La canaletta davanti, alta 16 unità, è acqua piatta con i riflessi che corrono; la lama della noria è un filo (`waterThread`). I canvas visibili delle Fontane accese passano da 38 a 13.
  - **Meno animazioni dove non si vedono.** Un solo anello per zampillo invece di due; i pesci nuotano e si voltano, ma la coda non sbatte.
- **Il ciclo degli shader non chiede fotogrammi fra un disegno e l'altro** (dal 24 dicembre 2026). Dopo ogni passo aspetta 1/FPS con un timer e solo allora chiede un fotogramma; dal 24 dicembre 2026 lo fa l'orologio unico della scena (`game/scene/ticker.ts`, vedi `rendering.md`). Ogni fotogramma chiesto dalla pagina costringe il browser a rifare stili, disegno e livelli di tutte le animazioni CSS della sala, che altrimenti girano da sole sul compositore: chiederlo a ogni refresh per disegnare 15 volte al secondo raddoppiava il lavoro del thread principale nelle Fontane (da 176 a 90 ms/s sul telefono simulato).
- **Come si misura.** Il Chromium di Playwright disegna WebGL in software (SwiftShader) sulla CPU: lì gli shader sembrano lentissimi e le sale crollano a 10 fotogrammi al secondo, ma su un telefono vero non è così. Per misurare si lancia con `--use-angle=metal` (GPU vera) e si contano i pixel calcolati al secondo (area dello scissor per disegni) e i disegni al secondo: sono il lavoro della GPU, cioè calore e batteria, che la CPU non mostra. Al 22 dicembre 2026, su schermo da telefono: Corte 13 → 6,7 Mpx/s (e di quelli solo le canalette, circa il 5%, calcolano il Voronoi) con 45 → 15 disegni al secondo; Hammam 12,8 → 7; Fontane 180 → 135 disegni al secondo.
- **Tre piani, non uno per animazione** (`game/scene/planes.ts`). Al montaggio la scena si divide in tre livelli della GPU: il **cielo** dietro (i gruppi `data-plane="sky"`: il cielo comune di `sky()`, le palme delle Fontane, la vista dalle finestre della Cucina), la **sala ferma** e le **animazioni** davanti. Nella sala ferma resta tutto ciò che si disegna prima del primo elemento che si muove (un'animazione CSS infinita, letta dai fogli di stile, o una superficie degli shader); da lì in poi tutto va nel piano animato, anche ciò che è fermo, così l'ordine di pittura e la profondità non cambiano. Quando qualcosa si muove si ridipinge il suo riquadro nel piano animato, senza muri, pavimenti e motivi sotto. Tanti livelli piccoli, uno per parte animata, sono stati scartati: ognuno occupa memoria della GPU, e su iPhone la memoria finita chiude la scheda.
- **Come disegnare una sala nuova:** prima il fondo fermo, poi ciò che si muove. Un elemento animato presto nel disegno trascina nel piano animato tutto ciò che segue: se sta dietro le pareti (paesaggio, cielo) va in `skyPlane()`; se è un dettaglio piccolo che non vale il costo, `data-plane="still"` lo lascia nella sala ferma. Il cielo va disegnato per primo: nulla di fermo deve stare sotto di lui.

## 6. Applicazione nelle demo

| Demo   | Ambito                                  | Implementazione                                                  |
| ------ | --------------------------------------- | ---------------------------------------------------------------- |
| demo-1 | Vertical slice, scena Phaser            | `client/styles.css` + scena Phaser con saturazione progressiva   |
| demo-2 | Campagna a 8 capitoli, interfaccia HTML | `demo-2/theme.css`: palette, selezione, tastiera, card, feedback |
| demo-3 | Due stanze da quattro meccanismi        | `demo-3/theme.css`, `scene.ts`, `tower.ts`, asset CC0/OFL        |

## 7. Stile cartoon per stanza (demo-3)

Stato: **implementato in demo-3** per i temi «fiaba solare» (corte) e «officina» (torre). Rispetto a «fiaba solare», «officina» cambia il colore del cielo; cornici, pulsanti, font e gli altri colori dell'interfaccia restano comuni.

- **Un tema per stanza**: il campo `theme` di ogni stanza in `demo-3/rooms.json` diventa l'attributo `data-theme` dell'elemento `html` e seleziona le variabili di `demo-3/theme.css`. Esistono «fiaba solare» e «officina»; «notte magica» è prevista per stanze future.
- **Fiaba solare** (default): cortile arabo-moresco di giorno, cielo turchese, sabbia, terracotta, maiolica blu e ottone.
- **Disegno**: contorni scuri spessi (`#3a2418`), colori pieni, forme tonde ed esagerate, animazioni elastiche.
- **Interfaccia da gioco**: scena a tutto schermo, punteggio con stelle, titolo su nastro, pulsanti illustrati e dialoghi su pergamena.
- **Tipografia** (dall'8 dicembre 2026, al posto di Fredoka; font locali in `game/assets/fonts`, variabili in `game/styles/theme.css`):
  - `--theme-font`, **Atkinson Hyperlegible Next**: bottoni, etichette, consegne e tutta l'interfaccia;
  - `--theme-title-font`, **IM FELL English**: titoli (nastro della stanza, titoli dei pannelli, copertina del libro), solo in peso 400, senza grassetto;
  - `--theme-story-font`, **IM FELL DW Pica**: racconto di Sherazade e battute dei personaggi;
  - `--theme-math-font`, **KaTeX** (gli stessi font del campo di risposta di MathLive): formule scritte fuori dal campo, come i prefissi `f(x) =` e `f′(x) =`, i tasti degli operatori e il rapporto incrementale della tangente. Lettere in corsivo matematico, cifre e segni in tondo; dopo una `f` corsiva seguita da parentesi va lo spazio di correzione (`.math-f`), e l'apice ′ va in esponente (`.math-prime`).
- **Colori**: quelli dell'interfaccia stanno in `theme.css`; quelli dell'illustrazione in `scene.ts` (corte) o negli sprite (torre).
- **Immagini prima del disegno**: dalla seconda stanza in poi scene e meccanismi compongono asset pronti; si disegna in SVG solo se non esiste un asset adatto. L'SVG resta il contenitore che posiziona le immagini nei livelli.
- **Oggetti**: sprite 2D di Kenney (New Platformer Pack), con contorno scuro riportato al colore `#3a2418`.
- **Portale comune**: tutte le sale illustrate usano lo stesso portale in stile Alhambra (`assets/portale/`, disegnato in SVG: sebka, alfiz, arco a lobi, colonnine binate, zoccolo di alicatado, ante intagliate a stelle), con la stessa misura e lo stesso vano della porta; la corte ha il suo portale a ferro di cavallo e archi alla maniera della Mezquita di Cordova (conci alternati rossi e bianchi).
- **Aranci e acequie della corte**: gli aranci della corte usano l'albero dello stemma di Vespolate disegnato da Matteo Garza (`assets/meridiane/arancio-vespolate.svg`, CC BY 4.0), ritagliato sopra le radici, con le arance ingrandite e ricolorato con la palette della scena (ogni albero sta in una piccola aiuola ellittica, scala dalla prospettiva del pavimento, posizioni elencate in `scene.ts`; i cipressi sono stati tolti): la chioma piena e irregolare sostituisce le forme tonde disegnate in codice, che sembravano troppo generiche. Le canalette del pavimento non sono più strisce indipendenti appoggiate l'una sull'altra: si innestano sul bordo inferiore di un unico canale madre che corre lungo il portico, con i contorni che si fermano alla giunzione. La scena resta disegnata in codice tranne l'albero.
- **Scenario**: sono ammesse viste frontali dei modelli architettonici CC0 di 3dassets.dev (muro, maiolica, finestre, colonne, portale), con colori scaldati e contorno scuro.
- **Officina** (torre degli ingranaggi): l'interno di un campanile, stanza di servizio del palazzo. Muro a mattoni in penombra che si scurisce verso l'alto; un castello di travi di legno spesse (montanti e traverse del solaio di sopra); bifore ad arco aperte sul cielo del pomeriggio (una all'estrema sinistra e una all'estrema destra dell'inquadratura, altre oltre i montanti per gli schermi larghi); il movimento dell'orologio in ombra sul muro (ruote scure legate da assi) e, ai lati, il pendolo e i contrappesi sulle catene, perché anche le finestre larghe del pc non restino vuote. Il pavimento è un'unica superficie continua di cotto a traliccio moresco (Openclipart), senza gradini, bordi o fasce; i tre meccanismi a terra poggiano ciascuno sul proprio basamento di legno (carpenteria disegnata in codice: montanti con piede e capitello, saette, fasce e chiavarde di ferro) e li lega un albero di trasmissione steso a terra con una cinghia fino al perno di ciascuno (nel maglio, a una puleggia sull'asse della camma): sono parti della stessa macchina. Sul muro, solo ruote in penombra (le Kenney restano sui meccanismi) di sagome diverse (razze, disco a finestre, anello, pignone, scappamento, rocchetto a lanterna, caviglie), a coppie ingranate con versi opposti e durate in proporzione ai diametri. Il secondo meccanismo ha il maglio come telaio rovesciato: la traversa sta poco sopra la camma e il peso, a riposo, sta sul basamento di legno: sosta a terra per circa un terzo di giro, poi la camma lo solleva e lo lascia ricadere sul basamento. Le strutture di legno dei meccanismi sono travi squadrate spesse, disegnate in codice. L'albero segue l'inquadratura grazie all'attributo `data-layout` che `frameScene` mette sul contenitore della scena. Al centro il portale con il quadrante dell'orologio controluce. Lo sfondo resta scuro e poco saturo perché i quattro meccanismi, chiari e colorati, si stacchino anche spenti; ognuno ha una sagoma diversa (ruote su montanti, maglio con camma, argano con secchio, orologio) e ogni pezzo che gira ruota attorno al proprio perno. Niente stelline di completamento: a stanza completata le torce si accendono, il movimento in ombra gira piano e il pendolo oscilla.
- **Cortile** (fontane): un cortile all'aperto sotto il cielo del mattino, ispirato all'Alhambra di Granada (patio dei Leoni): archi a tutto sesto rialzati con l'intradosso a lobi su colonnine binate, stucco traforato a rombi (sebka) sopra gli archi, gronda di coppi; dietro gli archi la galleria in ombra del patio, con soffitto di legno a cassettoni, stucco, zoccolo di alicatado, le porte buie delle sale e qualche lampada d'ottone (niente paesaggio, ma dal 9 dicembre 2026 qualche palma spunta da dietro il tetto del portico per rompere la linea piatta: solo le chiome, con il ciuffo di datteri, che dondolano appena; i tronchi restano nascosti dalla gronda; né cipressi né Sierra Nevada). Il portico sul fondo sta in ombra fresca (più scuro, freddo e poco saturo, come l'officina); davanti il cortile è in pieno sole, con lastricato di pietra chiara a lastre grandi (giunti sottili) e una fascia di zellige, né le maioliche del bazar né il cotto della torre; fontanelle a calice di marmo (come quelle del patio) e giare d'acqua ai lati riempiono i bordi degli schermi larghi (dal 21 dicembre 2026 ai lati di un desktop comune restano solo le giare: le fontanelle cominciano oltre, sugli schermi più larghi del 16:9). Le vasche sono marmo disegnato in codice; una canaletta incassata nel pavimento fa da «albero di trasmissione» (come nella torre) e il suo tratto cambia posto con l'inquadratura (`data-layout`). I quattro meccanismi, chiari e colorati, si staccano dal portico anche da spenti; da spenti l'acqua è bloccata (vetro azzurro opaco), non assente. Contorni `#3a2418` dello stesso spessore (circa 4 a schermo) e ombre di contatto; niente stelline di completamento.
- **Tastiera**: dal 30 novembre 2026 è un tastierino del gioco uguale in tutti i temi, con tasti a fumetto (bordo `--theme-ink`, fondo spesso, raggio 12 px) e colori per gruppo; dettagli in `docs/design/frontend.md`, sezione «Tastiera matematica». La vecchia tastiera della torre su MathLive non esiste più.
- **Asset**: solo CC0 o OFL verificati, in `demo-3/assets/`, ognuno registrato in `demo-3/CREDITS.md`.

## 8. Risorse e riferimenti

- Palette originale: https://omarchy.gallery/themes/retro-82
- Token CSS: `demo-2/theme.css`, `demo-3/theme.css`; palette Retro 82 anche in `client/styles.css`
- Asset e licenze di demo-3: `demo-3/CREDITS.md`
- Feedback e celebrazione: `docs/design/gameplay.md`
- Interfaccia e MathLive: `docs/design/frontend.md`
- Perimetro demo-2: il tag `archivio-demo-1-2-4`
- Perimetro demo-3: `docs/GIOCO.md`
- GDD direzione artistica: `docs/GDD.md`, sezione 3 Direzione artistica e audio

### 8.1 Ispirazioni

Le opere a cui ci siamo ispirati, anche quando non ne usiamo le immagini.

| Opera                                                                                                                   | Che cosa ne prendiamo                                                                      | Diritti                                                                                                                                                                                                                                         |
| ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Kay Nielsen, tavole per le _Mille e una notte_ (dipinte 1918–1922 per un'edizione mai uscita, pubblicate solo nel 1977) | Solo ispirazione: atmosfera notturna, ornato, figure allungate. Nessuna immagine nel gioco | Nielsen è morto nel 1957: nell'UE libero dal 1° gennaio 2028. Negli Stati Uniti, dove è ospitato il sito, la prima pubblicazione nel 1977 lo rende probabilmente protetto ancora a lungo. Prima di usarne le immagini serve una verifica legale |
| Edmund Dulac, _Stories from the Arabian Nights_ (1907)                                                                  | Le tavole del libro di Sherazade (prologo, passaggi, finale)                               | Dulac è morto nel 1953: libero nell'UE dal 2024 e negli Stati Uniti (pubblicato prima del 1931)                                                                                                                                                 |
| al-Jazari, _Libro della conoscenza dei congegni meccanici ingegnosi_ (1315)                                             | L'orologio dell'elefante, modello del Meccanismo del Tempo                                 | Pubblico dominio                                                                                                                                                                                                                                |
| Alhambra di Granada e Mezquita di Cordova                                                                               | Archi, stucchi e cortili delle sale (sezione 7)                                            | Architettura, solo come riferimento: le scene sono disegnate da noi                                                                                                                                                                             |
| Caratteri tipografici di John Fell (Oxford, fine Seicento), rifatti da Igino Marini come IM FELL                        | Il sapore da libro stampato antico di titoli e racconto (sezione 7, «Tipografia»)          | Font con licenza OFL, vedi `game/CREDITS.md`                                                                                                                                                                                                    |

## 9. Le sale del palazzo (capitoli 1, 3–7)

Stato: **in corso**. Ogni capitolo ha un modulo in `game/rooms/` (`fountains.ts`, `bazaar.ts`, `mirrors.ts`, `hammam.ts`, `observatory.ts`, `time.ts`, `treasure.ts`) registrato in `game/rooms/index.ts`; finché una sala non è illustrata il modulo usa la schermata semplice con i tipi di meccanismo definitivi.

### 9.1 L'idea: una notte che passa dalle finestre

Tutte le stanze sono sale dello stesso palazzo, viste di fronte come la torre. Cambia ciò che si vede **fuori**: dietro archi, finestre e cupole c'è il cielo dell'ora del capitolo, e capitolo dopo capitolo il giocatore vede passare il giorno e poi la mille-e-unesima notte di Sherazade, fino al cielo «fuori dal tempo» della Camera.

| Capitolo        | Ora              | Cielo fuori dalle aperture                                                                     |
| --------------- | ---------------- | ---------------------------------------------------------------------------------------------- |
| 0 Corte         | Alba             | lilla, rosa e oro, sole arancio basso; a corte completata sale il sole giallo con i raggi      |
| 1 Fontane       | Mattina          | turchese chiaro, nuvole bianche sopra la gronda del patio                                      |
| 2 Bazar         | Mezzogiorno      | sala coperta: niente cielo, luce piena dall'alto                                               |
| 3 Torre         | Primo pomeriggio | scenario della torre                                                                           |
| 4 Specchi       | Tramonto         | sala al chiuso: il cielo si vede solo dal rosone sopra il portale (arancio → rosa, sole basso) |
| 5 Campane       | Notte            | blu notte, luna e stelle, il vento nelle tende                                                 |
| 6 Osservatorio  | Notte fonda      | indaco quasi nero, luna, stelle e pianeti                                                      |
| 7 Camera        | Fuori dal tempo  | viola cosmico con stelle ferme; a stanza completata spunta l'alba                              |
| Tesoro, segreta | Stanza segreta   | sottoterra: solo uno spiraglio caldo in alto, luce dorata                                      |

Il cielo è il modulo comune `game/rooms/parts/sky.ts` (`sky(hour)`), così le ore restano coerenti fra le sale.

> **Aggiornata il 6 dicembre 2026** al nuovo ordine delle sale (`campaign.md`): gli specchi sono al tramonto (`sky("tramonto")`), l'hammam sotterraneo (notte, senza cielo), l'osservatorio a notte fonda.

### 9.2 Composizione della scena

- **Tre piani**: cielo (dietro), sala (muro, colonne, archi, pavimento), meccanismi (davanti, sul pavimento). Cielo e sala stanno in `background()`, ogni meccanismo nel proprio livello.
- **Coordinate condivise** con la torre: pavimento a `FLOOR = 522`, fasce di sfondo da `x = -1300` a `2600` per coprire gli schermi larghi, ripetizioni verso l'alto per quelli verticali. Inquadratura `focus` come la torre (orizzontale `150, 70, 980, 590`; verticale `370, 60, 540, 760`). La corte parte più in alto (`y = -40`) perché il portale e i minareti, in proporzione aurea con gli archi, svettano sul muro.
- **Uscita al centro** (`x = 640`, origine in alto, come `great` e `gate`), gli altri tre meccanismi davanti, a sinistra, in centro-basso e a destra; in verticale si stringono sotto l'uscita a scala 0,7.
- **Stato spento**: lo dà il filtro comune `--theme-faded`; il disegno spento deve comunque raccontare cosa è fermo (acqua assente, forziere chiuso, astri immobili). **Acceso**: ciò che la derivata misura si mette in moto (acqua che scorre, monete che salgono, fumo, orbite che girano), con l'ingresso elastico `.bounce` e le scintille `when-on`.
- **Stanza completata**: oltre al lampo comune, la sala ha un dettaglio che si accende solo a stanza completa (come le torce della torre), di solito nel cielo.

### 9.3 Asset

- **Solo asset pronti**: pack 2D di Kenney (CC0), più le viste frontali dello scenario CC0 già usate dalla torre (`game/assets/tower/arch/`). Un SVG disegnato a mano è ammesso solo per raccordi (un rettangolo di cielo, un'ombra, un riflesso) o se nessun pack ha l'oggetto, e va dichiarato nei crediti.
- **Pack usati** (scaricati da OpenGameArt, autore Kenney, licenza CC0 verificata): New Platformer Pack, Background Elements Redux, Platformer Art Deluxe, Particle Pack, Planets, Space Shooter Redux, Fish Pack, Pirate Pack, Game Icons.
- **Ritocchi uniformi**: contorno degli sprite al colore `#3a2418` (come la torre), colori scaldati verso la palette della sala; nessuno sprite in pixel art o con contorno grigio freddo.
- **File**: ogni sala ha `game/assets/<sala>/` e la propria sezione in `game/CREDITS.md` (file, originale, ritocco). Animazioni e regole proprie della sala stanno in `game/rooms/<sala>.css`, importato dal modulo, e rispettano `prefers-reduced-motion`.

### 9.4 Meccanismi delle sale

| Sala         | Tipi (`kind`)                                 | Spento → acceso (proposta, da confermare nella sala)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------ | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fontane      | `dry`, `channels`, `well`, `grand`            | sala illustrata, mattina all'aperto: il portico in ombra fresca sul fondo, il cortile al sole con lastricato di pietra chiara e fascia di zellige, fontanelle a calice e giare ai lati. Un solo impianto d'acqua: una canaletta incassata nel pavimento corre davanti ai meccanismi e sfocia nella vasca del portale, ognuno ne riempie il proprio tratto (ordine libero). Da spenti l'acqua è **bloccata** (vetro azzurro opaco, gocce sospese), non assente: salsabil: lastra di marmo a onde col velo fermo a metà → il velo scende e riempie la vasca; condotte: tre tubi d'ottone dal collettore con tre grandi volantini rossi, gocce sospese sotto le bocche → i volantini girano e l'acqua scorre nei tubi e cade nella canaletta; noria con un secchio rovesciato e l'acqua in aria → gira lenta e i secchi versano nell'acquedotto; vasca a specchio solida e opaca davanti al portale (ci si cammina sopra) → si scioglie, scorre, riflette il cielo e le ante si aprono. Niente stelline: a stanza completa il sole del cielo si accende, i pesci tornano nella vasca e la canaletta luccica                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Cucina       | `pot`, `balance`, `mortar`, `oven`            | cucina da palazzo di tarda mattina (cielo `sky("mattina")` dalle finestre ad arco acuto con grata, da cui si vedono cupolette e camini; muro d'intonaco chiaro con zoccolo di maiolica, pavimento a scacchi crema e terracotta, nicchia ad arco acuto con le trecce d'aglio come nella tavola di Dulac, mensole con giare e melograni, pentoloni di rame appesi). Una quantità che si divide fra più commensali: fornello tondo con la pentola, fiamma e zuppa ferme e ciotole vuote → fiamma che guizza, zuppa che bolle con il vapore e ciotole che si riempiono, ognuna con meno zuppa della precedente (1/x); bilancia a giogo su un piedistallo di legno, bloccata storta → oscilla e si equilibra, il sale cade a pizzichi e la farina si divide in porzioni; mortaio su un ceppo, pestello fermo e grani interi → pesta con una nuvoletta di spezie a ogni colpo; grande forno a cupola visto di fronte, al centro (l'uscita), bocca buia e pani pallidi sulla pala → fuoco nella bocca, pani che si dorano uno dopo l'altro e il camino che fuma. A sala completata i camini delle cupolette fumano. Fiamme a goccia in codice, senza shader                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Tesoro       | `chest`, `scale`, `casket`, `sesame`          | pavimento di lastre d'arenaria con tappeti e mucchi di monete fermi (niente sabbia a onde, niente scintille né monete o gemme volanti). Forziere chiuso → coperchio aperto sull'oro; bilancia sbilanciata 5 contro 1 → oscilla e si ferma in equilibrio 3 contro 3, con l'ago sul segno; scrigno col segno di radice e lucchetto → il lucchetto cade e il coperchio si apre sulle gemme; roccia chiusa → si apre sulla scala. A sala completata il pavimento si scalda alla luce delle torce e della porta                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Bazar        | `flask`, `still`, `essence`, `compound`       | sala illustrata, a mezzogiorno e al coperto (tende, un'arcata di archi a tutto sesto fra le colonne e i lati del portale, appena sotto le tende, una parete di scaffali con giare, calderoni e libri, pavimento di maioliche moresche con battiscopa, non la sabbia della torre, solo uno spiraglio di luce dall'alto; il portale è nello sfondo e si apre a stanza completa); quattro strumenti su quattro tavoli da lavoro, da sinistra a destra nell'ordine d'uso (in verticale due file), con proporzioni misurate sulla porta e contorni tutti dello stesso spessore a schermo (circa 4): calderone sul tavolo tenuto da due fermi di legno e i due sacchi di polvere (i due fattori) a terra davanti alle gambe, liquido spento e fermo → miscela viola che ribolle; alambicco di rame (caldaia, cappello, tubo) con braciere freddo → fuoco e gocce nel recipiente; bilancino con numeratore e denominatore sui piatti, giogo storto e fermo → giogo che oscilla e piatti che salgono e scendono; mortaio del composto proibito (bocca ellittica come i calderoni, fondo in ombra) sull'ultimo tavolo a destra (l'uscita), pestello fermo → pestello che macina e fiamme verde, viola e dorata, poi le ante del portale si aprono sulla prima ruota dentata; a stanza completa le giare si illuminano e il raggio si scalda                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Osservatorio | `astrolabe`, `armillary`, `globe`, `quadrant` | loggia persiana di notte (indaco, turchese, ottone, lanterne calde), cupole oltre il parapetto, linea del meridiano sul pavimento; rete ferma → oscilla sempre più; sfera armillare ferma → gira veloce poi rallenta; globo buio → le costellazioni dondolano e brillano; quadrante basso (a destra del portale) → mira la stella polare e il portale si apre. In verticale il quadrante sta a sinistra del portale, non specchiato: la stella polare compare nell'arco a sinistra, sulla linea di mira, perché con la posizione orizzontale restava fuori dall'inquadratura. Fonte: `fonti/osservatorio-2026-12-08-direzione-artistica.md`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Specchi      | `facets`, `shattered`, `twin`, `echoes`       | salone persiano a specchi al chiuso (tessere, nicchie ad arco acuto, lanterne, marmo lucido); spento gli specchi di fondo sono storti e deformati, da completato si raddrizzano a cascata e il pavimento li riflette. Nelle nicchie c'è un solo sole, arancione (prima a destra del portale), basso sull'orizzonte, e un unico ventaglio di raggi (pochi, mai orizzontali) che continua da una finestra all'altra; i soli riflessi di paravento, ovale e dittico sono solo dischi, senza raggi (19 dicembre 2026). Tre fasci dal rosone convergono sul sigillo del portale, uno per meccanismo acceso: paravento a cinque ante di legno e ottone (chiuso e buio → si apre, il sole di anta in anta); specchio ovale fra montanti torniti (incrinato, schegge a terra → intero, si inclina verso il raggio); dittico di specchi tondi su un tavolino da toeletta (chiuso → si apre, i due riflessi oscillano insieme); cornici lisce d'ottone, scelte dall'utente il 20 dicembre 2026; luccichii solo nelle finestre; eco → corridoio infinito di cornici e ante sul blu notte                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Campane      | `curtain`, `bell`, `carillon`, `greatbell`    | di notte: tenda gonfia e immobile → ondeggia nel vento; campana ferma a metà oscillazione → oscilla; carillon fermo → gira e suona; grande campana muta → oscilla e risuona quando suonano le altre                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Madrasa      | `mosaic`, `starwheel`, `portals`, `harmonic`  | cortile aperto di pieno giorno (cielo `sky("mattina")`; muro basso di mattoni con fascia a girih, due minareti bassi e larghi, con un lato in ombra (gradiente laterale, come sui pilastri del pishtaq), pishtaq con arco acuto e muqarnas che incornicia la cupola; maioliche turchesi e verde acqua, niente cobalto). Tutto di fronte, senza scintille, nessuna ombra a rosone. Disposizione: la cupola (l'uscita) resta al centro, dietro, sul dais, e poggia a terra con una scalinata frontale di cinque gradini (alzate a maiolica turchese, ombra di contatto alla base) larga quanto il portale e lasciata libera; i due portali a sinistra su un basamento di mattoni, l'astrolabio (scala 0,72) e il pannello del mosaico a destra, in primo piano, senza sovrapposizioni; in verticale portali e astrolabio in una fila, il mosaico sotto al centro, con la scalinata sempre visibile. Ogni oggetto ha un basamento e un'ombra netta. Due portali ad arco acuto speculari, bui → si illuminano insieme (arcoseno + arcocoseno); astrolabio da parete in una nicchia, disco e indice fermi storti → il disco a stelle gira e l'indice segna un angolo sotto i 90° (arcotangente); mosaico a 3×3 tessere con tre buchi e le tessere a terra → tornano al loro posto e una retta dal centro si alza sempre più ripida (tangente); cupola costolonata turchese su tamburo con muqarnas e campanelli, opaca e muta → spicchi che si accendono a turno, campanelli che oscillano, onde sonore. A sala completata una stella a otto punte sospesa ruota piano e il pavimento si copre, da bordo a bordo (anche a sinistra e oltre il viewBox), di pannelli girih in prospettiva, con le tessere di «Girih tiles4» di Cronholm144 (CC BY-SA 3.0) a ondate dal centro. Asset quasi tutti in codice da moduli ripetuti (reticolo, tessera, rosone), CC0 tranne il pannello girih del pavimento (CC BY-SA 3.0), meno di 50 KB |
| Camera       | `firstgear`, `hourglass`, `orbit`, `final`    | ingranaggio fermo → gira; clessidra vuota → sabbia che scende; orbita spezzata → si chiude; sigillo → il tempo riparte e spunta l'alba                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

Le fiamme del braciere e del mortaio del bazar sono **a goccia disegnate in codice**
(`flame` in `bazaar.ts`), come i bracieri della Camera del Tempo: contorno
d'inchiostro `#3a2418`, cuore chiaro e un lieve guizzo in CSS. Niente shader del fuoco.
