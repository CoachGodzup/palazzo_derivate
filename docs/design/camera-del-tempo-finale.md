# La Camera del Tempo — proposta per lo scontro finale

Proposta del 2026-12-09, approvata e realizzata lo stesso giorno (ramo
`feat/camera-finale`). Riprende
l'idea discussa con l'utente: la sala corrotta in rossi, carmini e neri, una
clessidra gigante al centro, sei prove e sei fasi di colore fino ai lapislazzuli
e ai colori di una città araba.

## 1. Idea in una riga

La clessidra non conta il tempo che resta al ladro: misura il tempo che il ladro
**restituisce al palazzo**. Il Visir ha fermato il tempo e la sala è una brace
congelata. Ogni prova risolta fa ripartire una parte del palazzo e gli ridà un
colore.

## 2. La sala corrotta (stato iniziale)

- **Colori:** nero ossidiana, cremisi, carminio, rubino. Nessun grigio
  desaturato.
- **Architettura:** quella della torre, già usata in c7 (muro, colonne, dado,
  pavimento), più archi a ferro di cavallo e muqarnas.
- **Luce:** fenditure rosse nel muro e bracieri con fiamma rossa. **Tutto è
  immobile**, perché il Visir ha fermato il tempo e non c'è fuoco che danza:
  braci sospese a mezz'aria, sabbia nera e cremisi ferma a metà della caduta,
  fiamme congelate.
- **Finestre:** le tre finestre ad arco danno su un cielo rosso scuro e nero,
  immobile, al posto dell'attuale viola di `sky("fuori-dal-tempo")`.
- **Tono:** oppressivo e solenne, ma niente demoni né inferno letterale. È una
  sala del palazzo la cui magia è stata alterata.

## 3. La clessidra

È il centro della scena: alta 360 su un basamento, incorniciata da un **arco a
ferro di cavallo di bronzo annerito** che regge i sei sigilli e torna d'oro alla
fase 2. Viene da Sand Clock di sonild (CC0), incorporata come SVG. La sabbia è
nera e cremisi fino alla fase 3 e sta tutta
in basso: il tempo del Visir è finito. Il livello della sabbia cambia con un
taglio (`clip-path`), non schiacciandola, così la sagoma resta dentro il vetro.

## 3 bis. La sala (revisione del 2026-12-09)

La sala è disegnata in codice nei colori veri della **madrasa Tilya-Kori** di
Samarcanda: soffitto blu con stelle d'oro, cornice a muqarnas turchese e oro,
fascia a motivi geometrici (rombi d'oro, niente scrittura), parete di lapislazzuli con arabeschi d'oro, campate
con cornice d'oro alternate fra finestre a sesto acuto e nicchie con una stella d'oro,
zoccolo di marmo e **pavimento a scacchi in prospettiva** con un tappeto davanti
al mihrab.

In alto, sotto un soffitto a cassettoni, **due ordini di nicchie lobate** con
un albero d'oro, come il registro alto del mihrab di Cordova.

La clessidra è incastonata in un portale sul modello della **Puerta de San
Esteban** della Mezquita di Cordova: alfiz con fascia a motivi geometrici e rosoni,
arco a ferro di cavallo con conci alternati di mattone rosso e marmo scolpito,
lunetta di lapislazzuli dove sorge la grande ruota del Meccanismo del Tempo,
architrave scolpito e, al posto della porta, il vano della clessidra, alta
quanto basta a coprire la ruota. I sei sigilli sono incastonati negli stipiti,
tre per lato.

**Viraggio infernale.** I colori veri si vedono solo a sala risolta. Finché si
risolvono le derivate la sala è virata (`tm-corrupt`): una matrice di colore,
ricavata ai minimi quadrati dai colori della sala, manda il lapislazzuli in
arancio, il turchese e lo smeraldo in bruno e lascia l'oro all'oro. Sopra, una
velatura cremisi e nera (`tm-veil`) si dirada a ogni sigillo acceso, fin quasi
a sparire alla fase 6. Il viraggio è una copia
(`<use>`) dell'architettura stesa sull'originale: si dirada di fase in fase (da
1 a 0,7) e sparisce con l'onda finale, scoprendo i colori veri. (La prima
versione, una velatura cremisi e nera, rendeva la sala quasi illeggibile.)

**Fenditure.** Larghe e incandescenti, corrono lungo i giunti dell'architettura:
bordi dell'alfiz, giunti dei conci e intradosso, cornici delle campate, linee
della cornice e dell'iscrizione, fughe del pavimento. Gialle come neon, più
pallide dalla fase 2, spente dalla fase 4.

**Testi.** Benvenuto, pulsante d'ingresso («Affronta il Visir»), consegne delle
prove e messaggi della Camera sono riscritti in tono incalzante.

**Mobile.** Con più di quattro meccanismi, sotto gli 820 px i pulsanti diventano
un carosello a scatti, due alla volta, con le frecce (44 px) spente ai capi;
all'ingresso mostra il primo meccanismo ancora da riattivare
(`docs/design/frontend.md`).

**Il disco da deframmentare (easter egg).** Finché la sala è corrotta, sul
pavimento passa la deframmentazione di Windows 98: le piastrelle sono i blocchi
del disco, sparsi fra frammentati, contigui e liberi, e un cursore li legge uno
per uno, in ordine come righe di testo, e li lascia ottimizzati. Finito il
disco, ricomincia. I colori sono quelli della sala corrotta (carminio, brace,
nero, vinaccia), non quelli di Windows, e il disco sta sotto la velatura: si
vede appena. Si spegne con la liberazione, ed è nascosto con il movimento
ridotto.

### Fonti d'ispirazione

- **Madrasa Tilya-Kori**, Samarcanda (Registan, XVII secolo): muri di
  lapislazzuli e oro, cornice a muqarnas, fascia a motivi geometrici (rombi d'oro, niente scrittura), zoccolo
  di marmo. Dà i colori veri della sala liberata.
- **Mihrab della Mezquita di Cordova** (X secolo): il registro alto di nicchie
  lobate con l'albero d'oro, ripreso nei due ordini sotto il soffitto.
- **Puerta de San Esteban**, Mezquita di Cordova (IX secolo): alfiz, arco a
  ferro di cavallo con conci alternati di mattone e pietra scolpita, lunetta,
  architrave e porta fra due stipiti. È il portale della clessidra e, in
  arenaria, la porta della Corte delle Meridiane.
  [Foto di riferimento](https://commons.wikimedia.org/wiki/File:Puerta_de_San_Esteban,_Mosque-Cathedral_of_C%C3%B3rdoba.jpg).
- **Deframmentazione di Windows 98**, rivista su
  [defrag98.com](https://defrag98.com/): il pavimento corrotto.
- La conversazione con ChatGPT da cui è nata l'idea della sala infernale con
  la clessidra e le prove, e i due brani dell'utente su Suno (sezione 7).

## 4. Le sette prove

Sei sigilli negli stipiti del portale, in qualunque ordine, poi la clessidra (`exit: true`),
che si sblocca a sigilli accesi. La stanza segreta `c7-s1` resta com'è.

| #   | Meccanismo               | Funzione                  | Regole                                    | id    |
| --- | ------------------------ | ------------------------- | ----------------------------------------- | ----- |
| 1   | Sigillo dell'ingranaggio | x² e^(−x)                 | prodotto, catena                          | c7-r1 |
| 2   | Sigillo della sabbia     | ln(x² + 1) / x            | quoziente, catena                         | c7-r2 |
| 3   | Sigillo dell'orbita      | cos²(x³ − 2x)             | catena su più livelli                     | c7-r3 |
| 4   | Sigillo della fiamma     | e^(2x) · cos x            | prodotto, esponenziale, coseno            | c7-r5 |
| 5   | Sigillo dello specchio   | sin x / (1 + cos x)       | quoziente; si semplifica in 1/(1 + cos x) | c7-r6 |
| 6   | Sigillo dell'acqua       | x · √(x² + 1)             | prodotto, radice, catena                  | c7-r7 |
| 7   | La clessidra             | [(x² + 1)³ · sin 2x] / eˣ | tutte le regole                           | c7-r4 |

La fiamma era stata proposta come e^(sin 2x): è troppo simile alla stanza
segreta, e^(sin(x²)), e l'ha sostituita e^(2x) · cos x. Le derivate nuove sono
verificate con SymPy.

## 5. Le sei fasi di colore

`data-phase` sullo stage conta i sigilli accesi (0–6). La sala è disegnata nei
colori veri e la corruzione sta sopra, a livelli: il viraggio (`tm-corrupt`) che
si dirada a ogni fase, più gli elementi `tm-from-N` (compaiono
dalla fase N) e `tm-until-N` (spariscono dalla fase N), in `time.css`.

| Fase               | Cosa cambia                                                                                                                     |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| 0 · **Corruzione** | Velatura fitta, cielo rosso e fermo, crepe rosse nel muro, braci sospese, fiamme rosse immobili, sigilli carminio, sabbia nera. |
| 1 · **Crepa**      | Una vena di lapislazzuli si disegna nel pavimento; le braci ricominciano a cadere.                                              |
| 2 · **Ingranaggi** | L'arco torna d'oro, le ruote girano, le crepe passano all'ambra.                                                                |
| 3 · **Vetro**      | La sabbia si fa d'oro e scorre nel collo; maioliche turchesi sulla fascia bassa.                                                |
| 4 · **Fiamme**     | Bracieri azzurri e vivi; archi delle finestre bordati di lapislazzuli e oro, con rosette; le crepe si spengono.                 |
| 5 · **Cielo**      | Il cielo rosso si apre sulla notte stellata; le braci spariscono; rampicanti e fiori sui davanzali.                             |
| 6 · **Soglia**     | Resta solo l'alone rosso della clessidra, che pulsa: la clessidra si può affrontare.                                            |

## 6. La liberazione (dopo la clessidra)

Da quando la scena reagisce (alla chiusura della prova):

1. 0–0,8 s: la clessidra si illumina d'oro; la musica tesa sfuma nel silenzio.
2. 0,8–2 s: **la clessidra si capovolge**; a fine giro la sabbia è in alto.
3. 2 s: **l'onda di luce** azzurra e dorata attraversa la sala (con il lampo
   comune), entra il brano della vittoria, l'ultimo rosso sparisce e dalle
   finestre si vede la città all'alba.
4. 7 s: il finale nel libro di Sherazade, con lo stesso brano ripreso dal punto
   in cui era.

Con `prefers-reduced-motion` restano solo le dissolvenze.

## 7. Musica

- **Tensione:** `assets/audio/music/camera.mp3`, _The Shadow of the Caliph_
  (Suno, 2026-12-09), già nel gioco. `musicFor("camera", …)` la sceglie da
  sola come brano del capitolo.
- **Vittoria (epilogo):** `assets/audio/music/vittoria.mp3`, _The Triumph of
  Al-Zahra_ (Suno, 2026-12-09), già nella cartella ma non ancora collegato.
  Partirà al punto 6 del § 6 e accompagnerà la chiusa, con uno scambio di brano
  al completamento (`setTrack` esiste già; manca la dissolvenza incrociata).
  L'epilogo va esteso e raccontato meglio: se ne parlerà a parte.

## 7 bis. Le battute del Visir

Decise il 2026-12-09. Sono raccordi dichiarati in `tests/story.test.ts`. Il
Visir non viene sconfitto in scena: il suo destino resta aperto, come nella
fonte.

| Quando       | Battute                                                                                                                                       | Stato            |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| `progress:1` | VISIR «Una crepa non è una porta, ladruncolo.» · LADRO «Per un ladro, una crepa è già un ottimo inizio.»                                      | nel gioco        |
| `progress:2` | (fonte) «Ogni cosa obbedirà alla mia volontà!» · «Se esco vivo da qui…»                                                                       | nel gioco        |
| `progress:3` | VISIR «Fermati! Ogni granello che cade è un granello che mi rubi.» · LADRO «Rubare è il mio mestiere. Almeno stavolta è per una buona causa.» | nel gioco        |
| `progress:4` | VISIR «Il fuoco ardeva per me! Chi ti ha dato il permesso di cambiarne il colore?» · LADRO «Nessuno. È il bello del mio mestiere.»            | con le sei prove |
| `progress:5` | VISIR «Il cielo si muove... No! Il Tempo deve restare fermo!» · LADRO «Lo dici a un ladro? Io non sto fermo nemmeno quando dormo.»            | con le sei prove |
| `complete`   | VISIR «Il Tempo... mi sfugge!», prima del Custode                                                                                             | nel gioco        |

Le battute a `progress:4` e `progress:5` entrano quando la stanza avrà sei
prove: con le quattro di oggi, `progress:4` coinciderebbe con la fine.

## 8. Cosa è cambiato nel codice

- `main.ts`: `data-scene` e `data-phase` sullo stage; il finale lungo di una
  scena (`SceneDefinition.finale`: brano, attese); etichetta dell'uscita con il
  numero giusto di prove; in anteprima il pulsante «Salta (anteprima)» nella
  finestra della prova, che la risolve come al primo tentativo.
- `audio.ts`: `changeTrack` (cambio di brano con silenzio), `trackTime`,
  `musicFile`.
- `book.ts`, `prologue.ts`: il finale suona il brano della vittoria.
- `rooms/time.ts`, `rooms/time.css`: la scena nuova.
- `content/campaign.json`: sette prove, testi di benvenuto, battute del Visir.
- Test: `campaign.test.ts` (sette prove nella Camera), `story.test.ts` (raccordi).

## 9. Da decidere

1. L'epilogo: da estendere e raccontare meglio (rimandato).
2. Gli asset della vecchia Camera non più usati (lucchetto, anelli dell'orbita):
   tenerli o toglierli.

## Scelta del 2026-12-09: niente elementi rituali

Nella Camera del Tempo e nel bazar si evitano gli elementi legati al culto: né scrittura (neanche finta,
come il pseudo-cufico), né lampade appese nelle nicchie. Restano il repertorio architettonico
(arco a ferro di cavallo, muqarnas, nicchie lobate, colonne, zellige) e i motivi geometrici. Il portale del
bazar (`game/assets/bazaar/mihrab.svg`) segue la stessa regola; vedi `game/CREDITS.md`.
