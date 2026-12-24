# Narrazione

Questo documento raccoglie le decisioni su storia, personaggi e testi narrativi.

- **29 novembre 2026**: approvata la storia «l'istante rubato», con Sherazade narratrice e il quaderno del Visir. Sostituisce la premessa della sezione 2 del GDD.
- **5 dicembre 2026**: integrato il canovaccio «Il Palazzo delle Derivate» del 2 dicembre (fonte conservata in `docs/design/fonti/canovaccio-2026-12-02.md`). L'utente ha scelto la **fusione**: Sherazade resta la cornice, dal canovaccio arrivano il viaggiatore, il Custode e la Voce del Palazzo. Cambiano anche l'ordine e l'elenco delle sale, descritti in `docs/design/campaign.md`.

Stato (6 dicembre 2026): i testi della sezione 7 sono in `content/campaign.json` e il gioco li mostra come descritto nella sezione 9 (fumetto del Custode o del Visir nel benvenuto, Voce e outro nella tavola del passaggio, battute dopo lo gnomone in un fumetto in scena). La cornice è completa: prologo alla prima entrata nella corte, un passaggio illustrato alla fine di ogni capitolo, finale in tre tavole (sezioni 5, 6 e 6.1). Anche il quaderno è nel gioco (sezione 4): pagine da trovare nella scena, corrette a sala completa, raccolte nel taccuino. Resta proposta la clessidra.

## 1. L'idea: l'istante rubato

Il Visir vuole fermare il tempo in un istante perfetto, in cui niente cambi più: in termini matematici, un palazzo con derivata zero ovunque. Il giocatore fa il contrario e rimette in moto ogni stanza misurando come cambiano le cose.

Il Visir credeva che per possedere un istante bisognasse fermarlo. Il giocatore scopre che la derivata permette di cogliere un istante senza fermarlo. Il canovaccio lo dice con la frase che fa da motivo ricorrente del gioco:

> «Non hai restituito al mondo il tempo. Hai soltanto compreso come stava cambiando.»

Il conflitto è fra due idee, non fra due spade. Per il Visir ciò che cambia va fermato; per il giocatore ciò che cambia può essere compreso.

## 2. Il mondo

Il palazzo fu costruito secoli fa dal **Maestro delle Ore**, matematico e astronomo, per un sovrano illuminato. Non era una reggia ma una macchina per comprendere il mondo: ogni sala custodisce un fenomeno (l'ombra, l'acqua, le miscele, gli ingranaggi, i riflessi, il vento, gli astri), e tutte sono collegate al **Meccanismo del Tempo**, nella Camera del Tempo.

Il Meccanismo non crea il tempo e non lo possiede: ne rende visibile il ritmo. Il Visir ne ha alterato l'equilibrio e il palazzo si è fermato a metà di un'azione: una goccia sospesa sopra la vasca, una tenda gonfia di un vento che non c'è più, un ingranaggio fermo fra un dente e l'altro, un'ombra che non appartiene ad alcuna ora, stelle immobili. Le porte si sono sigillate: si riaprono solo ripristinando i meccanismi.

## 3. Personaggi

Nel gioco parlano quattro voci, sempre distinguibili per posto e per aspetto (sezione 7).

### Sherazade, la narratrice (cornice)

Tutta la campagna è il racconto della mille-e-unesima notte. Sherazade lo racconta al sultano Shahriyār, e la sua vita dipende da quel racconto: se la storia si ferma, all'alba lei muore. Per questo è l'opposto del Visir: lui vuole fermare il tempo, lei sopravvive solo se la storia continua.

Racconta in seconda persona («entri nella corte…»): il «tu» dei testi è insieme il protagonista e chi gioca.

- **Apre e chiude ogni capitolo**: intro e outro sono la sua voce.
- **Racconta il prologo** (sezione 5) e **chiude la campagna** (sezione 6).

Il nome resta nella forma italiana tradizionale, Sherazade, più leggibile di Shahrazād.

### Il viaggiatore, che diventa l'ultimo apprendista (protagonista)

Un giovane viaggiatore arriva al palazzo seguendo una leggenda e trova la porta socchiusa. Non è un principe né un sapiente: è curioso, e impara osservando, provando, sbagliando e chiedendo. Parte dalla stessa condizione di chi gioca.

Dopo la prima stanza il Custode comincia a chiamarlo «apprendista»: alla fine sarà l'ultimo apprendista del Maestro, dopo il Visir. Non ha nome né volto, perché le scene sono fisse e un avatar non serve.

### Il Custode (guida in scena)

È un vecchio astronomo che serviva il Maestro ed è rimasto nel palazzo dopo il blocco. Conosce le sale e i meccanismi, ma da solo non riesce a riattivarli. Il suo nome è ancora da decidere.

È il personaggio del tutorial, e la sua presenza cala man mano che il giocatore diventa autonomo:

| Capitoli                       | Il Custode                                                                                    |
| ------------------------------ | --------------------------------------------------------------------------------------------- |
| 0 Corte                        | stanco e quasi rassegnato; mostra la lezione della tangente (`campaign.md`, sezione 4)        |
| 1–3 Fontane, Bazar, Ingranaggi | ritrova speranza; una battuta all'ingresso che dice dove guardare, mai quale regola applicare |
| 4–5 Specchi, Hammam            | una parola o nessuna: lascia osservare e dedurre                                              |
| 6 Osservatorio                 | era il suo luogo; racconta il legame fra il Maestro e il Meccanismo, poi resta lì             |
| 7 Camera                       | assente: il giocatore affronta la prova finale da solo                                        |

Il Custode non fa lezione: dice ciò che serve nel momento in cui serve. Le sue battute non contengono soluzioni né nominano la regola della stanza.

### La Voce del Palazzo (contrappunto)

È una presenza frammentaria che si manifesta come iscrizione o eco, con una frase breve e ambigua per capitolo, quando la stanza torna a muoversi. Non dà soluzioni. Suggerisce che il palazzo è più antico di quanto sembri, che il costruttore aveva previsto un guasto, che ogni movimento è una variazione.

**Chi è** (decisione dell'utente, 10 dicembre 2026): un **alter ego del Visir**, la parte di lui che aveva capito che il tempo non si ferma e che è rimasta fuori quando ha fermato il Tempo. Per questo aiuta il ladro contro il Visir stesso. Lo si scopre solo nel dialogo finale della Camera; fino ad allora nessun testo lo dice e la Voce non ha volto (il gate `tests/story.test.ts` lo controlla). Dalla rivelazione in poi, nel dialogo a tutto schermo, il suo volto è il riflesso del Visir: la stessa figura di Dulac, specchiata, dorata, semitrasparente e sfumata in alto (`is-alter` in `game/story/dialogue.css`, battute con `revealed: true`). Sostituisce il «Maestro delle Ore» della storia precedente.

### Il Visir, il primo apprendista (antagonista)

Fu il primo allievo del Maestro. Dopo la morte del Maestro divenne visir del sultano e, per paura di perdere ciò che amava (il maestro, la giovinezza, gli istanti), decise di fermare il tempo. Il suo errore è anche un errore di comprensione: crede che conoscere il cambiamento significhi poterlo annullare.

Fino al capitolo 6 non si vede: si avvertono solo le sue opere, le stanze ferme e le pagine del quaderno. Compare di persona solo nella Camera del Tempo.

## 4. Il quaderno dell'apprendista

Nel canovaccio il Visir lascia nel palazzo «iscrizioni ingannevoli». Nel gioco queste iscrizioni sono le pagine strappate di un vecchio quaderno, firmate soltanto «l'apprendista»: ogni pagina riporta una regola sbagliata, scritta come se fosse vera. Il giocatore pensa che sia di un apprendista venuto prima di lui, e impara a non fidarsene.

Nella Camera del Tempo si scopre che il quaderno è del Visir: quelle pagine sono gli errori che lui stesso fece da studente e non corresse mai. Aveva imparato le regole a memoria, non il loro senso.

Le pagine servono l'obiettivo didattico 5 (individuare e correggere errori tipici) e vengono dalla tabella 8.3 del GDD. Mostrano la trappola senza suggerire la regola corretta (GDD, sezione 5.2, punto 3). Sono testi fissi dei contenuti, non diagnosi della risposta dello studente. Ognuna riguarda la regola nuova della propria sala:

| #   | Sala                   | Pagina del quaderno (falsa)                                                                |
| --- | ---------------------- | ------------------------------------------------------------------------------------------ |
| 0   | Corte delle meridiane  | «Anche ciò che sta fermo cammina: la derivata di 5 è 5.»                                   |
| 1   | Cortile delle fontane  | «Per derivare 3x⁴ basta abbassare l'esponente: 3x³.»                                       |
| 2   | Bazar degli alchimisti | «Se mescoli due essenze, il loro cambiamento è il prodotto dei cambiamenti: (fg)′ = f′g′.» |
| 3   | Torre degli ingranaggi | «La ruota esterna si deriva, quella interna gira da sola: ((2x + 1)³)′ = 3(2x + 1)².»      |
| 4   | Galleria degli specchi | «Il riflesso di una frazione è la frazione dei riflessi: (f/g)′ = f′/g′.»                  |
| 5   | L'Hammam delle Soglie  | «eˣ è una potenza come le altre: (eˣ)′ = x·eˣ⁻¹.»                                          |
| 6   | Osservatorio celeste   | «Il coseno si deriva nel seno: (cos x)′ = sin x.»                                          |
| 7   | Camera del Tempo       | L'ultima pagina è bianca (sezione 6)                                                       |

Nella scena ogni pagina è un oggetto da cliccare, una delle «pergamene» della sezione 5.1 del GDD, e non un meccanismo: non dà punti e non blocca nulla. È un foglio a righe in alto a sinistra che brilla finché non lo si legge; nella corte compare «sulla soglia» solo a sala completata, come dice l'outro.

**Lo smascheramento.** Finché la sala è spenta la pagina si legge com'è, con l'invito a tenerla («quando la sala si riaccende saprai se aveva ragione»). A sala completata la regola sbagliata compare barrata in rosso, con sotto la correzione a penna (campo `pageFix`), sia nel riepilogo sia riaprendo il foglio. È il momento che mancava: il giocatore vede che aveva ragione a non fidarsi.

**Revisione del 15 dicembre 2026.** Con la correzione dei dialoghi dei capitoli 0–5 (`Dialoghi_corretti_cap1_5.docx`, v0.8.2) le iscrizioni della Corte, delle Fontane, della Cucina, del Bazar, degli Ingranaggi e degli Specchi riportano la regola giusta, senza `pageFix`: a sala completata restano come sono, con il titolo «L'iscrizione, verificata». Solo l'Hammam e l'Osservatorio tengono la regola falsa da smascherare. Il Custode non mette più in guardia dalle iscrizioni nel Cortile delle Fontane. La tabella qui sopra resta come memoria del progetto iniziale.

**Il filo fra le sale.** Le pagine trovate restano nel taccuino («Le pagine dell'apprendista», con il conto: 3 pagine su 7), cancellate e corrette se la sala è completa. Nella Camera il giocatore riconosce la grafia: il quaderno che ha raccolto pagina per pagina è quello del Visir.

## 5. Prologo

Una breve sequenza in quattro tavole, raccontata da Sherazade, prima del benvenuto della corte. Si vede solo al primo avvio, ha sempre il pulsante «Salta» e si può rivedere dal taccuino. Testi rivisti il 6 dicembre 2026 secondo la proposta `docs/design/fonti/proposta-testi-2026-12-06.docx` (sezione 3), che riallinea la storia al canovaccio.

1. È la mille-e-unesima notte, e Sherazade comincia un nuovo racconto: un sovrano illuminato chiese al più grande matematico e astronomo del regno un palazzo che fosse una macchina per comprendere il mondo.
2. In ogni sala il palazzo custodiva un fenomeno, e al centro batteva il Meccanismo del Tempo, che il tempo non lo possedeva: ne mostrava il ritmo.
3. Il Visir del sovrano, che temeva ogni cambiamento, alterò il Meccanismo, e il palazzo si fermò a metà di un respiro.
4. Molti anni dopo un giovane viaggiatore, seguendo una vecchia leggenda, arrivò davanti al palazzo. Quel viaggiatore sei tu.

Il sottotitolo della copertina è quello del canovaccio: «Una storia di tempo, movimento e cambiamento». La seconda tavola è l'orologio dell'elefante di al-Jazari (1315), non una tavola di Dulac: è un vero orologio ad acqua, cioè un Meccanismo del Tempo. I crediti del libro lo dicono solo nel prologo.

### 5.1 L'arrivo

Subito dopo il prologo, se non è stato saltato, viene l'arrivo del canovaccio (§6): una scena da visual novel, per ora solo testo (`game/story/arrival.ts`). Sherazade racconta in corsivo e il Custode parla con il suo nome sopra. Una battuta alla volta, con «Avanti» e «Indietro»; «Salta» ed Esc chiudono sempre. «Salta» nel prologo salta anche l'arrivo.

1. _Racconto_: il palazzo immenso e silenzioso, la porta socchiusa.
2. _Racconto_: dentro tutto è fermo a metà di un gesto: la fontana, la tenda, la clessidra.
3. _Racconto_: il palazzo sembra vivo ma incapace di muoversi; nella prima sala un vecchio alza gli occhi.
4. _Custode_: «Finalmente qualcuno! Tu vieni da fuori, vero? Allora là fuori il tempo scorre ancora.»
5. _Custode_: il tempo si è fermato da quando il Visir mise le mani sul Meccanismo del Tempo.
6. _Custode_: si presenta: osservava il cielo per l'astronomo che costruì le sale.
7. _Custode_: le porte sigillate fino alla Camera del Tempo, le sue mani che non ci riescono più.
8. _Custode_: «Ma tu vieni da un mondo che cambia ancora. Forse puoi capire come.»
9. _Racconto_: il Custode ti fa strada verso la corte delle meridiane. Pulsante «Segui il Custode».

Le battute di §15 del canovaccio («Finalmente qualcuno!», «Il tempo si è fermato…») sono passate qui. Per non ripeterle, l'intro della corte e la battuta di benvenuto del Custode sono cambiate (sezione 7). Il nome del costruttore non si dice: resta per il finale. I ritratti dei personaggi sono da scegliere (proposta del 6 dicembre, Appendice B).

**Come si vede (prova del 6 dicembre 2026, `game/story/prologue.ts`).** È un libro illustrato a tutto schermo: una copertina con il palazzo e il pulsante «Ascolta il racconto», poi quattro tavole in cornice dorata (tre di Edmund Dulac, 1907, e l'orologio dell'elefante di al-Jazari, tutte di pubblico dominio), con il testo di Sherazade sotto ciascuna, «Avanti» e «Salta». La musica è _Suspended time_, un brano del progetto con strumenti arabi (gritz16, generato con Suno), e parte solo dopo il clic sulla copertina. Ambiente e musica della stanza tacciono finché il prologo è aperto (`gameAudio.hold`). Si apre da solo la prima volta che si entra nella corte (`localStorage`), poi con `?prologo` o con «Rivedi il prologo» nel taccuino. Le tavole d'epoca sono il registro del racconto di Sherazade, mentre le sale restano cartoon: i due stili non si mescolano dentro la stessa schermata. Crediti in `game/CREDITS.md`, sezione Prologo.

## 6. Il finale

Nella Camera del Tempo il Visir appare per la prima volta: un vecchio fermo dentro un istante che dura da anni. Ha in mano il quaderno, e il giocatore riconosce la grafia delle pagine. L'ultima pagina è bianca: è quella in cui l'apprendista avrebbe dovuto scrivere che cosa aveva capito, e non l'ha mai scritta. Il Visir difende la sua idea: «Qui niente cambia, e niente si perde.»

L'enigma finale è il suo ultimo sigillo. Quando il giocatore lo risolve il tempo riparte: l'acqua cade, le ombre avanzano, le ruote girano, le stelle si muovono. Il Visir non viene sconfitto: torna a invecchiare come tutti, e capisce di aver avuto davanti, per tutta la vita, lo strumento per cogliere l'istante senza fermarlo.

La Voce si rivela: è il Maestro delle Ore, che aveva previsto che qualcuno sarebbe arrivato, e ripete la sua frase, che ora ha il suo senso pieno. Il giocatore non diventa padrone del tempo: ha imparato a comprenderne il movimento.

Poi la cornice si chiude. Fuori dal palazzo del sultano spunta l'alba, e la mille-e-unesima notte è finita. Sherazade è salva, perché il racconto non si è fermato. Le sue ultime parole sono per chi ascolta: «Anche tu sei l'ultimo apprendista. Che cosa scriverai sulla pagina bianca?»

**Come si vede (epilogo del 10 dicembre 2026, `game/story/prologue.ts`).** Segue il §11 del documento di progetto del ladro (`docs/design/fonti/progetto-2026-12-07-ladro.md`), che sostituisce la storia descritta sopra, ed è lungo quanto prologo e arrivo insieme. Suona _The Triumph of Al-Zahra_.

1. **Il palazzo riparte**, sei tavole di Sherazade nell'ordine del §11: il Meccanismo del Tempo (l'orologio dell'elefante di al-Jazari, la stessa tavola del prologo, con l'outro della Camera), l'acqua, le ombre, gli ingranaggi (un foglio di al-Jazari), le stelle, il Visir che perde il controllo («Non ci fu nessun duello»: il §11 chiede che il finale non sia uno scontro fisico). Ogni tavola riprende un'immagine del prologo: la goccia sopra la vasca, l'ingranaggio fra due denti, le stelle ferme. Testi in `story.finale.plates`.
2. **Il dialogo**, a tutto schermo con le figure come l'arrivo, mentre la musica continua: il dialogo del §11 completo (torna «Finalmente! Non vedevo l'ora.»); dopo la frase della Voce sul cambiamento la **rivelazione**: il Custode riconosce la voce («Quella voce... La conosco...»), il Visir completa la frase («...È la mia.»), il Custode, che lo conosceva da giovane, conferma, il ladro scopre che lo ha aiutato il suo nemico e la Voce dice «Sono ciò che hai lasciato fuori, quando hai fermato il Tempo.»; il Visir spiega, con parole dell'utente, che non sapeva accettare il cambiamento e che, come i fiori più belli appassiscono, lo stato delle cose cambia per diventare qualcosa di nuovo e altrettanto bello (due battute, per il limite di 30 parole); poi «Bellissimo. Ora posso andare?», la grande porta si apre da sola, la Voce completa la sua prima frase («Alcune si aprono soltanto con la conoscenza.», dagli esempi del §6) e il ladro chiude con «Pensare che ho sempre usato il grimaldello.» (raccordo). Battute `complete` della Camera in `content/campaign.json`.
3. Il **riepilogo** della Camera.
4. **La chiusa**, tre tavole: il destino del Visir, lasciato aperto come nel §15 (Sherazade riporta le tre versioni, pentimento, prigione e scomparsa, e dice che i racconti non sono d'accordo); il ladro all'alba, che riprende la prima frase del prologo (la borsa d'oro e la strada di casa) ed è **doppia**: esce a mani vuote («Per una volta.»), oppure, se ha completato la stanza segreta del tesoro, con le tasche piene d'oro («Il mese senza rubare poteva cominciare domani.», che richiama il suo giuramento nella Camera; `story.finale.dawnTreasure`, idea dell'utente del 10 dicembre 2026); la chiusa di Sherazade sulla copertina, dove il pulsante principale è «Ricomincia dalla prima pagina» (il libro riparte dal prologo con una partita nuova; il giro terminato resta segnato, `docs/GIOCO.md`) e «Chiudi il libro» lascia nella Camera. Testi in `story.finale.epilogue`.

**Il bottino (deciso il 10 dicembre 2026, da fare).** La tavola del ladro all'alba non sarà più doppia ma graduata sul bottino: i tesori delle stanze extra e i bottini minori dei meccanismi segreti (`campaign.md`, sezione 0). Il bottino si vede **solo qui**, alla fine, mai durante il gioco. Si misura su quello che la sessione rendeva disponibile, perché stanze extra e meccanismi segreti li sceglie il docente. «Il mese senza rubare poteva cominciare domani.» resta per il bottino pieno.

«Salta» nelle prime tavole porta al dialogo, che non si salta mai insieme alle tavole: è il pezzo più divertente. **Avanti e indietro (24 dicembre 2026, `game/story/turning.ts`).** Nel libro e in tutti i dialoghi il pulsante «‹» torna alla pagina o alla battuta precedente; sulla prima non si vede, e nei passaggi con una tavola sola non c'è. Si sfoglia anche con le frecce della tastiera.

A Camera completata, poco dopo che la clessidra si è girata, in fondo alla sala compare «Ascolta il finale», che avvia subito tutto il finale senza aspettare; resta anche dopo aver ricaricato la pagina.

### 6.1 I passaggi fra i capitoli

Il filo che lega le sale. Quando una sala si riaccende si apre prima il riepilogo del capitolo; poi una tavola di Dulac a tutto schermo, nello stile del prologo: sopra, in oro, la frase della Voce del Palazzo; sotto, l'outro di Sherazade, che chiude la sala e annuncia la successiva. La musica è _Suspended time_, ripresa ogni volta da un punto diverso. «Prosegui» porta al capitolo successivo, «Salta» lo raggiunge subito.

Così ogni capitolo si chiude come una pagina del libro di Sherazade, e la Voce parla sempre nello stesso posto: quando nel finale si rivela, il giocatore riconosce la voce delle tavole. Le tavole (`game/assets/tavole/`, crediti in `game/CREDITS.md`) sono scelte per il fenomeno della sala: un vecchio con il bastone e la sua ombra per la corte, una vasca per le fontane, le giare per il bazar, le lanterne che girano per la torre, uno specchio per la galleria, un cavaliere nel vento per le campane, una città di luci per l'osservatorio.

## 7. Testi per capitolo

Bozze approvabili, da portare in `content/campaign.json` (campi in `campaign.md`, sezione 5). «Custode» è la battuta del benvenuto, «Voce» la frase al completamento della stanza.

| #   | Sala         | Intro (Sherazade)                                                                                                                                                  | Custode                                                                                                                | Voce                                                                                                                                       | Outro (Sherazade)                                                                                                                                                                                                    |
| --- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0   | Corte        | All'alba il Custode ti conduce nella corte delle meridiane. Il sole è sorto, ma l'ombra dello gnomone non si muove e la grande fontana è sospesa a metà del getto. | Tre meccanismi, tre movimenti perduti; poi la porta. Comincia dall'ombra. _Dopo lo gnomone:_ Guarda! L'ombra si muove! | _Dopo lo gnomone:_ Non hai restituito al mondo il tempo. Hai soltanto compreso come stava cambiando.                                       | L'ombra riprende a camminare, e il Custode ti chiama per la prima volta apprendista. Sulla soglia c'è una pagina strappata.                                                                                          |
| 1   | Fontane      | A metà mattina scendi nel cortile delle fontane, dove i getti sono congelati a metà volo e le ruote idrauliche non girano più.                                     | L'acqua era il primo orologio del palazzo, apprendista. Ogni getto cambia a modo suo: guardali uno per uno.            | L'acqua non è mai la stessa, eppure la fontana resta.                                                                                      | L'ultimo getto riprende a salire, e il suo mormorio ti accompagna verso il bazar degli alchimisti.                                                                                                                   |
| 2   | Bazar        | A mezzogiorno il bazar degli alchimisti è immobile: il calderone non fermenta, l'alambicco non scalda, il bilancino non oscilla.                                   | Qui gli alchimisti mescolavano e separavano le sostanze. Guarda bene che cosa cambia in ogni miscela.                  | Ciò che si mescola cambia insieme.                                                                                                         | Il pestello macina l'ultimo composto, e dal fondo del bazar senti il primo scatto delle ruote dentate.                                                                                                               |
| 3   | Torre        | Nel primo pomeriggio sali nella torre degli ingranaggi, dove ogni ruota è ferma fra un dente e l'altro.                                                            | Il Maestro costruiva così: una ruota ne trascina un'altra, e quella un'altra ancora.                                   | Nessuna ruota gira da sola.                                                                                                                | Le ruote tornano a trascinarsi a vicenda, e una scala ti porta alla galleria degli specchi mentre il sole cala.                                                                                                      |
| 4   | Specchi      | Al tramonto entri nella galleria degli specchi: ogni riflesso ne contiene un altro, e nessuno si muove.                                                            | Non fidarti di ciò che vedi qui dentro.                                                                                | Ciò che appare non è ciò che è. Guarda dentro.                                                                                             | Gli specchi si allineano, e oltre l'ultimo senti il vento che torna a cercare le campane.                                                                                                                            |
| 5   | Hammam       | Nelle profondità del palazzo c'è un antico hammam: le vasche sono asciutte, le condutture mute, e il vapore si raccoglie senza disperdersi.                        | Ascolta.                                                                                                               | Anche ciò che non vedi sta cambiando.                                                                                                      | Le campane suonano la mezzanotte, e il Custode ti guida su per le scale dell'osservatorio.                                                                                                                           |
| 6   | Osservatorio | A notte fonda raggiungi l'osservatorio in cima al palazzo, dove le stelle sono inchiodate alla volta.                                                              | Qui il Maestro guardava il cielo, e da qui copiò il moto del suo Meccanismo. Oltre questa porta dovrai andare da solo. | Il cielo non si è mai fermato. Si è fermato chi lo guardava.                                                                               | Le sfere riprendono a girare, e sotto la cupola si apre una porta che prima non c'era: la Camera del Tempo.                                                                                                          |
| 7   | Camera       | Fuori dal tempo ti aspetta un vecchio con un quaderno in mano, e riconosci la grafia di tutte le pagine. È il Visir, il primo apprendista del Maestro.             | _Parla il Visir:_ Qui niente cambia, e niente si perde. Perché vuoi rovinarlo?                                         | Ero il Maestro delle Ore, e sapevo che saresti arrivato. Non hai restituito al mondo il tempo: hai soltanto compreso come stava cambiando. | Il tempo riparte: l'acqua cade, le ombre avanzano, le stelle tornano a girare. Il Visir non è sconfitto: torna a invecchiare come tutti, e chiude il suo quaderno. _Poi le altre due tavole del finale (sezione 6)._ |

La sala del tesoro, ora stanza segreta (`campaign.md`, sezione 3), conserva i suoi testi; il suo intro perde la pagina del quaderno, che passa al bazar in un'altra forma.

## 8. Regole per i testi

- **Intro**: al massimo due frasi, voce di Sherazade, seconda persona. Dice che cosa è fermo e che ora è; non nomina la regola da applicare. Non contiene più la pagina del quaderno, che ha un campo suo.
- **Outro**: una o due frasi di Sherazade che accompagnano alla sala successiva.
- **Custode**: una o due frasi, in prima persona, rivolte al giocatore. Dice dove guardare, mai quale regola applicare né il risultato. Si accorcia di capitolo in capitolo (sezione 3).
- **Voce**: una frase, al massimo due, enigmatica. Mai un suggerimento sull'esercizio. Il suo nome non si dice prima del finale.
- **Pagina del quaderno**: una frase falsa firmata «l'apprendista», mai attribuita al Visir prima del capitolo 7.
- **Forma nei contenuti**: i testi narrativi sono scritti senza virgolette basse né attribuzione: le aggiunge l'interfaccia («Racconta Sherazade», «Il Custode», «La Voce del Palazzo»). Le citazioni interne usano le virgolette alte “ ”.
- **Testi dell'interfaccia** (`copy`): istruzioni di gioco, senza voce narrante.
- **Tono**: fiabesco ma non infantile, con un filo di mistero e un'ironia leggera affidata ai personaggi. Niente lezioni travestite da dialogo e niente scene lunghe: in classe la storia accompagna gli enigmi, non li interrompe.
- **Racconto dalla scena**: la trasformazione della stanza (spenta → accesa, a colori al completamento) racconta più del testo. Se un'immagine basta, il testo si toglie.

## 9. Come si vedono le voci

- **Sherazade**: corsivo nel benvenuto, introdotta da «Racconta Sherazade»; l'outro sta sotto la tavola del passaggio, nel registro del libro.
- **Custode** e **Visir**: fumetto nel benvenuto, sotto il racconto, con il nome in testa. Il ritratto resta facoltativo: si aggiunge solo se esiste un asset CC0 adatto, altrimenti basta il nome.
- **Voce del Palazzo**: iscrizione dorata, centrata, sopra l'outro nella tavola del passaggio; nella corte compare anche dopo lo gnomone, in un fumetto in scena.
- **Pagina del quaderno**: foglio strappato con la firma «l'apprendista».

## 10. Da decidere

1. Nomi del Custode e del Visir (il viaggiatore resta senza nome).
2. Primo indizio con la voce del Custode nei capitoli 0–3: proposta, oggi gli indizi sono testi dell'interfaccia.
3. La Sabbia del Tempo: la clessidra nell'HUD che si riempie di meccanismo in meccanismo e, piena, fa ripartire il tempo nella Camera. È solo narrativa: non si spende per gli indizi e non condiziona lo sblocco (GDD, 3.1 e 9). Resta proposta.
4. Contenuto narrativo delle stanze segrete (appunti del Maestro, l'ascesa del Visir): non deve servire a capire il finale.
