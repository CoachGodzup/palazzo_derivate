# Il duello del bazar

Stato: **deciso l'11 dicembre 2026, in corso** (ramo `feat/duello-bazar`).
Un piccolo bonus stage col motore di Deriv Fighter (`deriv-fighter.md`) dentro
la campagna del Palazzo (`campaign.md`).

## Aggiornamento del 19 dicembre 2026

Queste decisioni prevalgono sul resto del documento:

- **Dopo la Galleria degli Specchi** (`DUEL_AFTER = "c5"`; era dopo il Bazar, poi
  dal 15 dicembre dopo gli Ingranaggi). La demo comprende quindi sei capitoli.
- **Quarantacinque secondi** di base: trenta erano pochi su mobile. La tirata del
  Visir è un totale spalmato sulla durata (`vizierTotal`), quindi servono le
  stesse risposte di prima (quattro di fila o cinque sparse) con più tempo.
- **Esponenziali e logaritmi nel mazzo**, molto semplici: solo `k·eˣ` e `k·ln x`,
  mai funzioni composte.
- **La demo finisce col duello, comunque vada:** anche col sigillo vinto si va
  all'ultima tavola di Sherazade. La sala del tesoro si apre solo nella campagna
  completa.
- L'eco negli Specchi parla solo se si rigioca la sala dopo il duello.
- L'esito sta in `palazzo-derivate:gioco-duello:c5`: la chiave porta la sala, così
  chi aveva giocato il duello nella posizione vecchia lo ritrova in quella nuova.

## Decisioni dell'utente

- **Uno solo**, a metà campagna: dopo il Bazar (`c3`, quarta sala ufficiale),
  nel passaggio verso la Torre. Niente secondo duello prima della Camera.
- **Trenta secondi**, ladro contro Visir. Il Visir lo guida il computer.
- **Non bloccante:** qualunque esito, la campagna prosegue.
- **Riavviabile:** subito dalla schermata dell'esito, e dal taccuino fino
  all'ingresso nella Camera del Tempo. Conta il risultato migliore.
- **Skippabile:** in ogni momento, con una conferma. **Saltare vale come
  sconfitta**, recuperabile dal taccuino.
- **Oggetto conteso: il sigillo del Visir**, la chiave della sua stanza del
  tesoro.
- **Esito sul finale:**
  - vittoria → il ladro scappa col bottino, graduato come già deciso;
  - sconfitta → il ladro scappa a mani vuote (serve una tavola in più).
- **Roster:** solo monomi semplici, con al più un parametro numerico. Niente
  `c·√x`.

## Storia

Non è uno scontro fisico, come chiede il documento del ladro (§11): è una
gara di calcolo. Il duello riprende due spunti del documento: l'apertura di
Sherazade (il ladro «cercò una borsa d'oro») e il Bazar, dove il ladro «cerca
un modo per trovare un vantaggio o un tesoro». Battute approvate l'11 dicembre
2026 (catalogo, chiave `duel.lines`; l'utente le ha volute più realistiche):

- **Preparazione, nel Bazar** (benvenuto): il Custode avverte che il Visir
  passa di lì e porta alla cintura il sigillo del suo tesoro.
- **Intro:** il Visir rivuole il bottino; il ladro propone lo scambio, una gara
  di derivate (la borsa contro la libertà); il Visir accetta per arroganza,
  sicuro di vincere. Pulsante «Inizia la gara».
- **Vittoria:** il Visir, che si crede sfortunato, non si accorge che il ladro
  gli ha sfilato il sigillo.
- **Sconfitta** (e duello saltato): il Visir si tiene la borsa, gongolante; il
  ladro riparte a mani vuote.
- **Eco negli Specchi** (`progress:2`, campo `duel` delle battute in
  `campaign.json`): con la vittoria il Visir cerca il suo sigillo, con la
  sconfitta si vanta della borsa. Senza duello giocato non parlano.
- **Finale:** l'alba col bottino («le tasche piene d'oro») solo se il ladro ha
  il sigillo; altrimenti l'alba a mani vuote. Entrambe riprendono la «borsa
  d'oro» dell'apertura, quindi non servono frasi nuove. Oggi la stanza del
  tesoro non decide più l'alba: il bottino graduato sulle stanze extra resta
  da fare.
- Nel finale «Non ci fu nessun duello, mio Sultano» è diventato «nessuna
  battaglia», per non contraddire il duello del bazar.
- **Musica:** intro e chiusa hanno il tema del racconto (_Suspended time_,
  come i passaggi); solo l'arena ha il brano del duello.

Le battute nuove delle sale sono raccordi dichiarati in `tests/story.test.ts`.

## La scena: la loggia del Visir

Non una sala (niente meccanismi, numero di capitolo, mappa né sblocco del
docente; le sale restano ferme, decisione del 10 dicembre), ma un
**interludio** fra il Bazar e la Torre: una scena a tutto schermo nel registro
dei dialoghi del racconto, con la tavola del bazar di Dulac velata sullo
sfondo, le figure intere del Visir e del ladro ai lati (si illumina chi è in
vantaggio) e la pergamena dell'arena in mezzo. Su schermi stretti restano solo
i ritratti nella barra della borsa.

**Una tappa a sé, `?stanza=loggia` (11 dicembre 2026).** Il duello non si apre
più in coda al passaggio del Bazar: il Bazar si chiude come le altre sale
(dialogo, riepilogo, tavola) e, se il duello è acceso e non ancora giocato,
porta alla loggia; la loggia apre il duello e, finita la chiusa, va alla
Torre. Dietro l'arena c'è la scena del Bazar. Senza `?stanza=` il gioco
riprende dalla loggia se il Bazar è fatto e il duello no; col duello spento
la loggia si attraversa. In anteprima la loggia è nella tendina dopo il Bazar
e «Completa» la lascia verso la Torre senza scrivere un esito.

**Il sigillo apre subito il tesoro (18 dicembre 2026).** Se il ladro ha vinto
il sigillo, uscendo dalla loggia si va dritti alla sala dei quaranta ladroni
(`?stanza=tesoro`), la porta che il sigillo apre; finito il tesoro si prosegue
col capitolo dopo il duello. A mani vuote (sconfitta, salto o duello spento)
si prosegue subito. Senza `?stanza=` il gioco riprende dal tesoro finché il
sigillo è vinto e il tesoro ancora chiuso. Nella demo (`game/config/demo.ts`) dopo
duello e tesoro non c'è un capitolo successivo: chiude l'ultima tavola di
Sherazade, «La storia proseguirà alla prossima derivata».

## Meccanica

- Al centro dello schermo c'è la **borsa contesa** su una barra.
  - Ogni termine derivato bene la tira verso il ladro, di più con la combo.
  - Il Visir la tira indietro a ritmo costante.
  - Errori e termini passati non la fanno scivolare: costano solo tempo.
- Si vince se allo scadere la borsa sta dalla parte del ladro, o se tocca il
  bordo prima.
- **Taratura (11 dicembre 2026, meno punitiva della prima):** con il bonus
  «normale» bastano quattro risposte giuste di fila o cinque sparse; tre di
  fila o quattro sparse non bastano. Il docente sceglie bonus (facile, normale,
  difficile) e durata (20, 30, 45 s) per sessione: `teacher-sessions.md`,
  sezione «Duello del bazar». Valori in `DUEL_LEVELS` (`fighter/duel.ts`). Avevo provato anche una scala
  a gradini (vince chi arriva a N risposte giuste): l'utente ha preferito
  tenere la borsa che scivola, con più spinta alle risposte giuste.
- **Tastiera:** lo stesso tastierino simbolico delle sale (`shared/keyboard.ts`),
  con la stessa scelta fra «Matematica» e «Sistema».
- Come nel Fighter:
  - i termini già derivati si vedono in fila sopra la risposta;
  - chi sbaglia o passa vede la soluzione in rosso che sfuma.
- Schermate: intro, conto alla rovescia, duello, vittoria o sconfitta, chiusa.
  Finché si gioca c'è «Salta il duello».

## L'interfaccia dell'arena (12 dicembre 2026)

Dal brief dello scout, approvato dall'utente con il sacchetto attuale
ingrandito. Colori della piastrella del bazar: terracotta per il Visir,
turchese per il ladro, oro solo per i filetti.

- **Il campo conquistato.** La barra ha le due metà appena tinte e una fascia
  piena dal centro alla borsa, nel colore di chi conduce (`--pos` da 0 a 1,
  impostata in `render`). Una fune di canapa in CSS passa sotto i medaglioni
  d'oro; due punte d'ottone segnano il centro, le estremità tratteggiate sono le
  zone di vittoria, una tacca ogni quarto. La borsa (74 px) si inclina verso chi
  tira e dà uno strattone a ogni risposta giusta. Sotto, «◂ tira il Visir /
  tira il ladro ▸».
- **La tavoletta della derivata.** Cornice miniata in CSS (doppio filetto d'oro,
  fascia terracotta), quattro angoli girih (`assets/ui/corner_girih.svg`,
  Openclipart 205664, CC0) e il cartiglio (toranj) disegnato in codice con
  «Deriva». Dentro: il termine grande, il conto alla rovescia, la catena dei
  termini fatti, la combo in alto a destra e il riscontro come bollino sul bordo
  basso.
- **La risposta.** Campo con `f′(x) =` come prefisso e «Verifica» sulla stessa
  riga; sotto, i tasti rapidi (in «Sistema»), lo switch «∑ Matematica / Aa
  Sistema» e «Passa»; in «Matematica» il tastierino in un vassoio con filetto
  d'oro. Il set dei tasti è quello di `keyboard.ts`; lo stile più fine vale solo
  dentro `.duel`.
- **L'esito** è una seconda tavoletta al posto della risposta, con la barra
  ferma sopra, il tempo in grigio e senza «Salta». Vinto: fascia turchese,
  ritratto del ladro, borsa e sigillo in ceralacca (`assets/ui/wax_seal.webp`,
  OpenGameArt, CC0, con la stella d'oro a otto punte disegnata in codice). Perso: fascia terracotta,
  ritratto del Visir, posto vuoto del sigillo e quante risposte giuste
  mancavano. Tre tessere (giuste, miglior serie, tempo per vincere o tempo
  scaduto) con «nuovo» sui record battuti (`meglio` nel record salvato, che non
  cambia il finale) e una riga sul tentativo.
- **Pulsanti dell'esito:** vinto → «Continua» e «Gioca ancora»; perso con una
  vittoria già salvata → «Continua» (il sigillo resta) e «Riprova»; perso senza
  vittorie → «Riprova» e «Prosegui a mani vuote». Il focus va sempre sul
  principale.
- **Telefono (≤ 520 px).** La carta sta in alto e si compatta: testata su una
  riga, barra da 48 px senza nomi né tacche, tavoletta senza angoli. Con il
  tastierino aperto tutto sta in 390×844 senza scorrere. In «Sistema» restano i
  quattro tasti rapidi accanto allo switch ridotto alle icone; quando la
  tastiera del telefono è aperta (`visualViewport`) la tavoletta scende al
  minimo. I pulsanti dell'esito si impilano, il principale sopra.

## Esercizi: temi visti ∩ temi del docente

Ogni esercizio di `content/fighter.json` ha un `theme`, calcolato da
`scripts/fighter_content.py` con i nomi del pannello docente: `monomi`,
`polinomi`, `radicali`, `potenze-negative`, `prodotto`, `quoziente`,
`goniometriche`, `goniometriche-avanzate`, `esponenziali`, `logaritmi`,
`catena`.

`fighter/themes.ts` contiene:

- `CHAPTER_THEMES`: i temi introdotti da ogni sala ufficiale;
- `themesSeen(capitolo)`: i temi visti fino a quel capitolo;
- `duelThemes(visti, docente)`: i temi visti, sbloccati dal docente e con
  esercizi nel roster. Se il risultato è vuoto, ripiega sui monomi.

Il risultato va in `MODE.themes` (`fighter/config.ts`): mazzo ed esercizi
escono solo da quei temi.

Dopo il Bazar escono **monomi `c·xⁿ` e `c/x`**. I polinomi si formano da soli,
perché i termini si sommano nel campo di risposta. Prodotto, quoziente e
radicali non hanno esercizi nel roster. Logaritmi, esponenziali e goniometriche
arrivano dopo il duello, quindi nel duello non escono mai.

## Pannello docente

- Controlli e formato in `teacher-sessions.md`, sezione «Duello del bazar»;
  il gioco li legge da `game/config/session.ts`.
- Un interruttore per sessione accende o spegne il duello. **Duello spento =
  finale standard, a mani vuote** (11 dicembre 2026; prima avevo proposto il
  finale col bottino), e niente eco negli Specchi.
- I temi sbloccati dal docente restringono gli esercizi, come sopra.
- Nei risultati: esito (vinto, perso, saltato), tentativi, risposte giuste ed
  errori per tema.

## Debug (anteprima)

Con `?anteprima` la barra dell'anteprima ha il pulsante **Duello**, che apre un
pannello di debug (`game/duel/duel-debug.ts`):

- esito salvato, sigillo nel finale (col bottino o a mani vuote) e taratura in
  uso;
- le impostazioni di sessione come le scriverà il pannello docente (duello
  acceso, bonus, durata) e «Sessione predefinita»;
- **↺ Azzera esito**: cancella `palazzo-derivate:gioco-duello`, così dopo il
  Bazar il Visir sfida di nuovo il ladro;
- «Forza vittoria», «Forza sconfitta», «Forza salto», per provare il finale;
- «Apri il duello».

«✓ Completa» in una sala già completa (anche da una partita precedente)
rilancia il passaggio: dialogo, riepilogo, tavola e capitolo successivo. Nel
Bazar azzera anche l'esito del duello, così il passaggio porta alla loggia.

Nell'arena, sempre in anteprima, una striscia «Debug» fuori dalla carta (in
basso a sinistra, sul telefono in basso a destra; parte chiusa) mostra borsa, combo,
taratura, esercizio e derivata attesa, con i pulsanti «✓ Giusta»,
«✗ Sbagliata» e «⏱ Fine tempo».

Tutto il debug compare solo con `?anteprima` nell'indirizzo: non resta acceso
nella scheda, e senza il parametro l'arena non ha la striscia.

## Musica

«Arabian Epic music» di Copyright Free Music, CC BY 3.0, da Wikimedia Commons
(https://commons.wikimedia.org/wiki/File:Arabian_Epic_music.opus). La si taglia
a circa 35 secondi in loop e la si converte in mp3, con il credito in
`game/CREDITS.md`. Vittoria e sconfitta hanno effetti brevi: `vittoria.mp3`
resta al finale vero.

## Struttura del codice

Il motore (`fighter/duel.ts`) non sa niente della pagina; tutto il resto sta in
`game/duel/`, un compito per file (23 dicembre 2026):

| File                              | Compito                                                            |
| --------------------------------- | ------------------------------------------------------------------ |
| `duel.ts`                         | il racconto: sfida, arena, chiusa secondo l'esito                  |
| `arena.ts`                        | il tentativo: tempo, risposte, fine, salto e nuovo tentativo       |
| `board.ts`                        | il campo di gioco: borsa, tempo, termine, risposta                 |
| `verdict.ts`                      | l'esito: numeri, record personali e pulsanti                       |
| `record.ts`                       | l'esito salvato, senza pagina: test in `tests/duel-record.test.ts` |
| `arena-markup.ts`, `ornaments.ts` | l'HTML dell'arena e le sue figure                                  |
| `viewport.ts`                     | la carta sopra la tastiera di sistema dei telefoni                 |
| `arena-debug.ts`, `duel-debug.ts` | gli strumenti dell'anteprima                                       |

Gli stili seguono le parti: `arena.css`, `rope.css`, `tablet.css`,
`answer.css`, `verdict.css`, `arena-debug.css`.

## Piano di lavoro

1. Fatto l'11 dicembre: etichette per tema, filtro `MODE.themes`,
   `fighter/themes.ts` e test. Il Palazzo può importare il motore da `fighter/`,
   come il Fighter già importa la verifica da `game/`.
2. Fatto l'11 dicembre: scena del duello nel passaggio `c3` → `c4`
   (`game/duel/`), con intro, duello, esito, chiusa,
   «Salta il duello» (con conferma, anche con Esc) e «Riprova». L'esito
   migliore sta in `palazzo-derivate:gioco-duello` (lo cancella «Ricomincia»);
   `sealWon()` dice se il ladro ha il sigillo. `?duello` apre il duello per
   provarlo. Il motore è `fighter/duel.ts` (tarature in `DUEL`, test in
   `tests/duel.test.ts`). Le battute sono in `content/locales/{it,en}.json`,
   chiave `duel`.
3. Fatto l'11 dicembre: musica `game/assets/audio/music/duello.mp3` (60 s, da
   0:50 a 1:50, −18 LUFS) e credito CC BY 3.0 in `game/CREDITS.md`.
4. Finale: tavola del ladro a mani vuote e scelta della tavola in base al
   sigillo.
   4b. Fatto l'11 dicembre: storia (battute, preparazione, eco, alba secondo il
   sigillo) e scena della loggia.
5. Taccuino: rigiocare il duello fino alla Camera, come «Interludio».
6. Pannello docente: interruttore, temi, risultati (quando ci sarà il pannello).
