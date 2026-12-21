# Le Mille e Una Derivata

## Game Design Document

**Versione:** 1.1 — Markdown  
**Base documentale:** GDD v1.0 del 2 novembre 2026 e decisioni recuperate dalla conversazione *Concept escape room derivate*.  
**Stato:** documento di lavoro per avviare una Proof of Concept (PoC).  
**Revisione del 29 novembre 2026:** nuova suddivisione della campagna (sezioni 4 e 7): un capitolo per ora del giorno, una stanza da quattro meccanismi per capitolo, esponenziali e logaritmi nel bazar, quoziente nella sala del tesoro. La narrazione è stata rivista a parte: le decisioni sono in `docs/design/narrative.md`.
**Revisione del 5 dicembre 2026:** integrato il canovaccio narrativo del 2 dicembre. Nuovo ordine delle sale (Meridiane, Fontane, Bazar, Ingranaggi, Specchi, Vento e Campane, Osservatorio, Camera), la sala del tesoro diventa stanza segreta, esercizi ridistribuiti: le sezioni 4 e 7 sono superate da `docs/design/campaign.md`; personaggi (Custode, Voce del Palazzo) in `docs/design/narrative.md`.

> **Nota sulla ricostruzione:** non è stato possibile recuperare il transcript integrale, parola per parola, della vecchia chat. È stato però recuperato il GDD v1.0 prodotto al termine della conversazione e il riepilogo delle decisioni prese. Questo documento riorganizza e rende utilizzabile quel materiale; non presenta come decisioni definitive le opzioni che nel GDD originale risultavano ancora aperte.

---

## 1. Visione del progetto

**Le Mille e Una Derivata** è un'escape room didattica / puzzle adventure per studenti della scuola superiore. Il giocatore attraversa un palazzo fantasy ispirato alle *Mille e una notte*, ad Aladdin e all'avventura di *Prince of Persia*. Le stanze sono ambienti 2D a schermata fissa; porte, fontane, ingranaggi, specchi e altri dispositivi si attivano risolvendo enigmi basati sul calcolo delle derivate.

La meccanica centrale è la derivazione simbolica con **inserimento libero della risposta**. Il giocatore non sceglie da un elenco la regola da applicare: deve riconoscere la struttura della funzione, decidere come procedere e digitare la derivata. Un motore simbolico verifica la correttezza, accettando forme matematicamente equivalenti.

Il principio guida è che la matematica costituisca il gameplay. Il calcolo non deve essere un esercizio scolastico seguito da una ricompensa grafica: la soluzione deve produrre una conseguenza concreta e leggibile nell'ambiente di gioco.

### 1.1 Scheda sintetica

| Elemento | Definizione |
|---|---|
| Titolo | Le Mille e Una Derivata |
| Genere | Escape room / puzzle adventure didattico |
| Destinatari | Studenti della scuola superiore, indicativamente quarto e quinto anno |
| Modalità | Giocatore singolo |
| Visuale | 2D, stanze a schermata fissa, una per capitolo |
| Piattaforma prevista | Browser desktop |
| Input | Mouse e tastiera |
| Meccanica centrale | Derivazione simbolica con inserimento libero |
| Durata indicativa | 2–4 ore per la campagna iniziale, da verificare con playtest |
| Struttura prevista | 8 capitoli, ciascuno una stanza con 4 meccanismi: 32 enigmi principali e 8 enigmi segreti facoltativi |

## 2. Premessa narrativa e direzione artistica

> **Aggiornamento del 29 novembre 2026:** la storia è definita in `docs/design/narrative.md`, che prevale su questa sezione. In sintesi: Sherazade racconta la campagna come la mille-e-unesima notte; il giocatore è l'ultimo apprendista del Maestro delle Ore; il Visir, che vuole fermare il tempo in un istante perfetto, si rivela nella Camera del Tempo come il primo apprendista del Maestro.

Un antico sovrano costruì un palazzo nel quale ogni ambiente rappresentava una legge della natura: la meridiana il passare del tempo, le fontane il movimento, gli ingranaggi le variazioni che si trascinano a vicenda, il tesoro la spartizione, le ampolle degli alchimisti la crescita e il decadimento, l'osservatorio il moto ciclico degli astri e gli specchi le trasformazioni. Un Visir ha alterato il funzionamento del palazzo nel tentativo di controllare il Tempo. Il protagonista deve attraversare le stanze sigillate e raggiungere la Camera del Tempo.

Ogni capitolo può essere introdotto da un personaggio o da un breve racconto, evitando di interrompere troppo spesso il flusso degli enigmi.

### 2.1 Direzione artistica

- **Architettura:** archi, mosaici, cupole, cortili, piastrelle e decorazioni geometriche.
- **Meccanismi:** ottone, rame, ingranaggi, astrolabi, serrature e contrappesi.
- **Interfaccia:** pergamene, iscrizioni, sigilli e simboli luminosi.
- **Palette proposta:** blu notte per gli ambienti, oro per i meccanismi, turchese per la magia, rosso scuro per pericoli e trappole.
- **Arco della giornata:** ogni capitolo si svolge a un'ora diversa, dall'alba alla notte fonda, fino alla Camera del Tempo che sta fuori dal tempo. Luce e tavolozza cambiano di conseguenza e accompagnano il tema del Visir che vuole controllare il Tempo. L'ora di ciascun capitolo è nella tabella della sezione 4; i temi visivi della demo-3 si collocano così: «fiaba solare» per alba e mattina, «officina» per la torre di mezzogiorno, «notte magica» per osservatorio, specchi e Camera del Tempo.

> **Aggiornamento:** demo-1 e demo-2 usano la palette Retro 82 (blu notte, arancio, verde acqua, rosso acceso); demo-3 usa uno stile cartoon per stanza («fiaba solare»). Le scelte correnti sono in `docs/design/style.md`, che prevale su questa sezione.

Protagonista e antagonista sono stati scelti il 29 novembre 2026: si veda `docs/design/narrative.md`.

## 3. Obiettivi didattici

Al termine del percorso, lo studente dovrebbe essere in grado di:

1. comprendere la derivata come tasso di variazione istantaneo e come pendenza della retta tangente;
2. calcolare derivate di potenze, polinomi e funzioni elementari;
3. applicare le regole di somma, prodotto, quoziente e catena;
4. riconoscere la struttura di una funzione e scegliere autonomamente le regole da applicare;
5. individuare e correggere errori tipici di derivazione;
6. trasferire le regole apprese a funzioni con forme differenti da quelle già incontrate.

### 3.1 Principi di design didattico

- **La matematica è gameplay:** la soluzione attiva un elemento del mondo.
- **La difficoltà è strutturale:** dipende dal numero di regole, dai livelli di composizione, dalla forma algebrica e dall'autonomia richiesta, non soltanto dalla lunghezza dell'espressione.
- **L'errore è informazione:** il feedback deve aiutare a capire cosa non funziona senza consegnare sempre la soluzione.
- **Progressione non punitiva:** punteggio e medaglie non devono impedire di proseguire.
- **Esplorazione significativa:** gli oggetti interattivi devono fornire indizi, informazioni o conseguenze.
- **Padronanza distinta dalla prestazione:** velocità e punteggio non equivalgono automaticamente ad apprendimento.

## 4. Struttura della campagna

> **Superata il 5 dicembre 2026** da `docs/design/campaign.md` (ordine delle sale ed esercizi). Il testo che segue resta come riferimento storico.

La campagna prevede 8 capitoli. **Ogni capitolo è una stanza**: una scena fissa con **quattro meccanismi**, ciascuno legato a un enigma, più un meccanismo segreto facoltativo. In tutto sono 32 enigmi principali e 8 segreti, con 8 ambienti da illustrare. È lo schema già sperimentato nella demo-3. La progressione è sequenziale tra capitoli; dentro la stanza i primi tre meccanismi possono essere risolti in ordine libero; il quarto, d'uscita, si sblocca quando gli altri tre sono risolti e chiude la stanza.

Ogni capitolo corrisponde a un'ora del giorno: il giocatore entra nel palazzo all'alba e raggiunge la Camera del Tempo dopo la notte fonda.

| Capitolo | Stanza | Ora | Tema matematico | Metafora del meccanismo |
|---:|---|---|---|---|
| 0 | La corte delle meridiane | Alba | Tutorial: rapporto incrementale, pendenza della tangente, prime regole | L'ombra dello gnomone si sposta: la derivata è la velocità con cui cambia |
| 1 | Il cortile delle fontane | Mattina | Potenze, polinomi, radicali, potenze negative; somme, coefficienti e parentesi | Gli zampilli disegnano parabole; ogni termine è un getto |
| 2 | La torre degli ingranaggi | Mezzogiorno | Regola del prodotto | Due ruote si trascinano a vicenda: f′g + fg′ |
| 3 | La sala del tesoro dei quaranta ladroni | Primo pomeriggio | Regola del quoziente | Il bottino si spartisce fra i ladroni, e cambiano sia il bottino sia i ladroni |
| 4 | Il bazar degli alchimisti | Tramonto | Esponenziali e logaritmi; ripasso di prodotto e quoziente | Le pozioni fermentano o svaniscono: crescita e decadimento |
| 5 | L'osservatorio celeste, in cima alla torre | Notte | Funzioni trigonometriche; ripasso di prodotto e quoziente | Gli astri tornano ciclicamente: seno e coseno |
| 6 | Il palazzo degli specchi | Notte fonda | Regola della catena e composizioni | Un riflesso dentro un riflesso: una funzione dentro un'altra |
| 7 | La Camera del Tempo | Fuori dal tempo | Combinazione di tutte le regole e prova finale | Tutti i meccanismi del palazzo insieme |

**Criteri della suddivisione:**

- **Una regola nuova per capitolo.** Le funzioni elementari (capitoli 4 e 5) arrivano prima della regola della catena (capitolo 6), così lo studente non impara nello stesso momento le derivate di base e la composizione.
- **Ripasso a spirale.** Nei capitoli 4 e 5 alcuni meccanismi riprendono prodotto e quoziente con le funzioni nuove, per esempio `x^2*sin(x)` o `(exp(x)+1)/(exp(x)-1)`.
- **Nessuna funzione composta prima del capitolo 6.** Espressioni come `exp(2*x)` richiedono la catena e stanno quindi nel capitolo 6 o 7.
- **La metafora spiega la regola.** L'ambiente suggerisce perché la regola ha quella forma, ma non dice quale regola applicare (sezione 5.2, punto 3).
- **Linearità dentro i polinomi.** Somme, differenze, coefficienti e parentesi non hanno un capitolo proprio: sono già necessari per derivare i polinomi del capitolo 1.

**Nota curricolare:** la presenza e l'ordine di logaritmi, esponenziali e funzioni trigonometriche dovranno essere adattati al programma effettivamente svolto dalla classe. I capitoli 4 e 5 possono essere scambiati senza toccare il resto. I meccanismi segreti possono introdurre approfondimenti come parametri, derivate successive e funzioni definite a tratti.

**Stato nel gioco (30 novembre 2026):** le demo sono state riunite in un solo gioco (`docs/GIOCO.md`) che segue questa suddivisione: otto capitoli in sequenza, quattro meccanismi principali per stanza, uscita bloccata fino al terzo meccanismo, un tema per ora del giorno. Corte (0) e torre (2) sono illustrate, gli altri capitoli usano una schermata semplice. I meccanismi segreti sono nei contenuti ma non ancora visibili; manca l'esplorazione interattiva dello gnomone (0.1).

## 5. Struttura di una stanza e ciclo di gioco

### 5.1 Elementi di una stanza

Ogni stanza, cioè ogni capitolo, dovrebbe contenere:

- **Ingresso:** punto di partenza e breve descrizione della situazione.
- **Ambiente:** scena fissa con elementi visivi riconoscibili, illuminata secondo l'ora del capitolo; spenta all'inizio, torna a colori quando tutti i meccanismi sono risolti.
- **Oggetti:** pergamene, leve, libri e dispositivi interattivi.
- **Meccanismi:** quattro dispositivi, ciascuno con un enigma matematico contestualizzato; uno dei quattro è il meccanismo d'uscita.
- **Meccanismo segreto:** facoltativo, nascosto nella scena, con un approfondimento.
- **Uscita:** porta o passaggio che si sblocca al completamento dei quattro meccanismi.

### 5.2 Ciclo di interazione

1. **Osservare:** il giocatore esplora la schermata e individua gli elementi interattivi. Il gioco segnala gli oggetti selezionabili senza sovraccaricare la scena.
2. **Interagire:** il giocatore clicca un oggetto; il gioco mostra testo, indizio, funzione o dispositivo.
3. **Interpretare:** il giocatore comprende la richiesta matematica. Il contesto narrativo non deve necessariamente suggerire la regola da applicare.
4. **Calcolare:** il giocatore inserisce la derivata nell'editor matematico.
5. **Verificare:** il gioco controlla sintassi ed equivalenza simbolica.
6. **Attivare:** se la risposta è corretta, il meccanismo si anima e la progressione viene aggiornata.
7. **Uscire:** il giocatore accede alla stanza successiva; il sistema registra punteggio, tentativi, aiuti e tempo.

## 6. Inserimento delle formule e verifica simbolica

### 6.1 Requisito fondamentale

Il giocatore deve poter scrivere liberamente la derivata, senza risposte multiple e senza dover selezionare in anticipo la regola da applicare. Il sistema non deve confrontare stringhe: deve interpretare le espressioni e verificarne l'equivalenza matematica.

### 6.2 Sintassi iniziale prevista

| Operazione | Sintassi | Esempio |
|---|---|---|
| Potenza | `^` | `x^3` |
| Moltiplicazione | `*` oppure implicita | `3*x` oppure `3x` |
| Divisione | `/` | `(x+1)/(x-2)` |
| Radice | `sqrt()` | `sqrt(x)` |
| Esponenziale | `exp()` | `exp(x)` |
| Logaritmo naturale | `ln()` | `ln(x)` |
| Seno e coseno | `sin()`, `cos()` | `sin(2*x)`, `cos(x)` |
| Parentesi | `()` | `(x+1)^2` |

### 6.3 Flusso di verifica

1. Il client invia al backend l'identificativo dell'enigma e la risposta inserita.
2. Il backend recupera la funzione originale e le condizioni di dominio previste.
3. Un parser analizza l'espressione dello studente in un ambiente controllato.
4. SymPy calcola la derivata attesa della funzione originale.
5. Il sistema confronta la risposta con il risultato atteso tramite semplificazione simbolica e controlli di dominio.
6. Il backend restituisce uno stato: `correct`, `incorrect`, `syntax_error` oppure `unsupported_expression`.
7. Il tentativo e gli eventuali indicatori d'errore vengono registrati.

### 6.4 Requisiti e cautele

- Accettare forme algebriche equivalenti, anche se non completamente semplificate.
- Gestire coefficienti frazionari, potenze negative e razionali, radicali e funzioni annidate.
- Non usare valutazioni numeriche in pochi punti come unico criterio di equivalenza.
- Gestire i domini: due espressioni possono coincidere dove entrambe sono definite, ma avere punti singolari differenti.
- Limitare complessità e tempo di elaborazione delle espressioni inviate.
- Non eseguire codice arbitrario: usare un parser matematico con funzioni consentite.

**Esempio di equivalenza:** per la funzione `(3*x^2 - 2)*(x + 1)`, il sistema deve accettare sia `9*x^2 + 6*x - 2` sia `6*x*(x + 1) + 3*x^2 - 2`, se equivalenti nel dominio considerato.

## 7. Elenco dei capitoli e degli enigmi

> **Superata il 5 dicembre 2026** da `docs/design/campaign.md` (ordine delle sale ed esercizi). Il testo che segue resta come riferimento storico.

Gli esercizi seguenti sono una proposta da validare matematicamente e didatticamente; non costituiscono ancora un database definitivo degli enigmi. Riprendono quelli del GDD v1.0 e della demo-2, ridistribuiti secondo la sezione 4. Per ogni capitolo l'ultimo meccanismo dell'elenco è quello d'uscita. Le funzioni usano solo `sqrt`, `exp`, `ln`, `sin` e `cos`, ammesse dal parser della demo-1.

### Capitolo 0 — La corte delle meridiane (alba)

**Obiettivo:** tutorial su rapporto incrementale, derivata in un punto, pendenza della tangente e prime regole.

| Meccanismo | Contenuto |
|---|---|
| 0.1 — Lo gnomone | Esplorazione interattiva del rapporto incrementale e della tangente su `x^2`: l'ombra si sposta più in fretta o più piano. |
| 0.2 — Il passo dell'ombra | `4*x + 1`: pendenza costante. |
| 0.3 — Il sigillo solare | `x^2 + 2*x` |
| 0.4 — La porta delle meridiane | `3*x^2 - 5*x + 4`; risultato atteso: `6*x - 5`. |
| Segreto — Il margine della pergamena | `x^3 - 3*x` |

### Capitolo 1 — Il cortile delle fontane (mattina)

**Obiettivo:** potenze, polinomi, radicali e potenze negative, con somme, coefficienti e parentesi.

| Meccanismo | Contenuto |
|---|---|
| 1.1 — La fontana asciutta | `5*x^4 - 3*x^2 + 7*x - 2` |
| 1.2 — I canali ostruiti | `2*x^5 - 4*x^(-2) + 3` |
| 1.3 — Il pozzo delle radici | `3*sqrt(x) + 2*x^(3/2)` |
| 1.4 — La grande fontana | `2*(x^3 - 1) + 5*sqrt(x) - 4/x^2`: parentesi, coefficienti, potenze frazionarie e negative. |
| Segreto — La vasca nascosta | `x^(-3) + 5*x^(1/3)` |

### Capitolo 2 — La torre degli ingranaggi (mezzogiorno)

**Obiettivo:** regola del prodotto, `(fg)' = f'g + fg'`.

| Meccanismo | Contenuto |
|---|---|
| 2.1 — La prima coppia | `(x^2 + 3)*(x^3 - 1)` |
| 2.2 — La ruota eccentrica | `(2*x^3 - x)*(x^2 + 4)` |
| 2.3 — La ruota e la radice | `(x^2 + 1)*sqrt(x)` |
| 2.4 — Il grande meccanismo | `(3*x^2 - 2*x + 1)*(2*x^3 + 5*x)` |
| Segreto — L'ingranaggio nascosto | `(x^2 + 2*x)*(3*x - 1)` |

### Capitolo 3 — La sala del tesoro dei quaranta ladroni (primo pomeriggio)

**Obiettivo:** regola del quoziente, `(f/g)' = (f'g - fg')/g^2`.

La sala è sotto il palazzo. Il numeratore è il bottino, il denominatore i ladroni che se lo spartiscono: la parte di ciascuno cresce se cresce il bottino e cala se crescono i ladroni, da cui il segno meno.

| Meccanismo | Contenuto |
|---|---|
| 3.1 — Il primo forziere | `(x^2 + 3)/(x + 1)` |
| 3.2 — La bilancia del cambiavalute | `(2*x^3 - 1)/(3*x^2 + 2)` |
| 3.3 — Lo scrigno delle radici | `sqrt(x)/(x^2 + 1)` |
| 3.4 — Apriti sesamo | `(x^3 - 2*x + 1)/(x^2 + 3*x + 2)` |
| Segreto — Il forziere senza fondo | `(x + 1)/(x^2 + 1)` |

### Capitolo 4 — Il bazar degli alchimisti (tramonto)

**Obiettivo:** derivate di esponenziali e logaritmi; ripasso di prodotto e quoziente.

| Meccanismo | Contenuto |
|---|---|
| 4.1 — L'ampolla che fermenta | `4*exp(x) - 3*ln(x)` |
| 4.2 — Il distillatore | `x^2*exp(x)` |
| 4.3 — L'essenza che svanisce | `ln(x)/x` |
| 4.4 — Il composto proibito | `(exp(x) + 1)/(exp(x) - 1)` |
| Segreto — Il registro dello speziale | `x*ln(x) - x`; risultato atteso: `ln(x)`. |

### Capitolo 5 — L'osservatorio celeste (notte)

**Obiettivo:** derivate delle funzioni trigonometriche; ripasso di prodotto e quoziente.

| Meccanismo | Contenuto |
|---|---|
| 5.1 — La volta stellata | `2*cos(x) - 4*sin(x)` |
| 5.2 — Il planetario | `x^2*sin(x)` |
| 5.3 — Il moto degli astri | `exp(x)*cos(x)` |
| 5.4 — Il cannocchiale | `sin(x)/cos(x)`; risultato atteso: `1/cos(x)^2`. |
| Segreto — La doppia orbita | `sin(x)*cos(x)`; da riconoscere anche come `cos(x)^2 - sin(x)^2`. |

### Capitolo 6 — Il palazzo degli specchi (notte fonda)

**Obiettivo:** regola della catena, `[f(g(x))]' = f'(g(x))*g'(x)`.

| Meccanismo | Contenuto |
|---|---|
| 6.1 — Lo specchio a cinque facce | `(3*x^2 + 1)^5` |
| 6.2 — Lo specchio infranto | `sqrt(4*x^3 - 2*x + 1)` |
| 6.3 — La galleria dei suoni | `sin(2*x^2 + 3*x)` |
| 6.4 — La sala degli echi | `3*exp(2*x) - ln(x^2 + 1)` |
| Segreto — Lo specchio senza riflesso | `exp(x^2 + 1)*cos(3*x)` |

### Capitolo 7 — La Camera del Tempo (fuori dal tempo)

**Obiettivo:** combinazione di regole e verifica finale senza suggerimenti obbligatori.

| Meccanismo | Contenuto |
|---|---|
| 7.1 — Il primo ingranaggio del tempo | `x^2*exp(-x)`: prodotto con una funzione composta. |
| 7.2 — La clessidra | `ln(x^2 + 1)/x`: quoziente con una funzione composta. |
| 7.3 — L'orbita spezzata | `cos(x^3 - 2*x)^2`: composizione su due livelli. |
| 7.4 — Enigma finale | `f(x) = ((x^2 + 1)^3 * sin(2*x))/exp(x)` |
| Segreto — La camera oltre il tempo | `exp(sin(x^2))`: composizione su tre livelli. |

## 8. Difficoltà, aiuti e feedback

### 8.1 Dimensioni della difficoltà

| Dimensione | Bassa complessità | Alta complessità |
|---|---|---|
| Numero di regole | Una regola | Tre o più regole combinate |
| Composizione | Nessun annidamento | Due o più livelli di composizione |
| Forma algebrica | Polinomi semplici | Frazioni, radicali e potenze |
| Autonomia | Regola suggerita | Scelta autonoma della strategia |

### 8.2 Sistema di aiuti

Gli aiuti sono facoltativi e progressivi. Il giocatore può anche consultare una biblioteca personale con regole, esempi risolti e annotazioni sulle trappole più comuni.

| Livello | Tipo | Contenuto |
|---:|---|---|
| 1 | Indizio ambientale | Suggerimento narrativo che orienta l'osservazione. |
| 2 | Richiamo teorico | Mostra la regola matematica pertinente. |
| 3 | Scomposizione | Indica le funzioni coinvolte e i passaggi da impostare. |
| 4 | Soluzione guidata | Mostra passaggi intermedi e risultato. |

### 8.3 Feedback sugli errori

| Categoria | Esempio di errore | Feedback possibile |
|---|---|---|
| Fattore esponente dimenticato | `3*x^4` derivato come `3*x^3` | Hai diminuito l'esponente, ma hai dimenticato di moltiplicare per quello originale. |
| Costante | `5` derivato come `5` | La derivata di una costante è zero. |
| Somma | È stato derivato un solo termine | Ogni termine della somma deve essere derivato. |
| Prodotto | `(fg)' = f'g'` | La derivata di un prodotto non è il prodotto delle derivate. |
| Catena | Manca il fattore interno | Non dimenticare di derivare anche la funzione interna. |

Il riconoscimento degli errori richiede un'analisi strutturale della risposta e un catalogo di misconcezioni tipiche. Se il sistema non riesce a classificare un errore con sufficiente affidabilità, deve limitarsi a segnalare che la risposta non è corretta, senza inventare una spiegazione.

## 9. Progressione, punteggi e ricompense

La **Sabbia del Tempo** è una risorsa solo narrativa: ogni meccanismo risolto la restituisce alla clessidra del palazzo (`docs/design/narrative.md`, sezione 4); non si spende per suggerimenti. Non deve bloccare l'accesso alle stanze successive né generare game over punitivi.

### 9.1 Punteggio proposto per stanza

| Criterio | Punti massimi |
|---|---:|
| Risposta corretta al primo tentativo | 50 |
| Risposta corretta senza indizi | 25 |
| Nessun errore precedente | 15 |
| Completamento entro il tempo indicativo | 10 |
| **Totale** | **100** |

Soglie indicative:

- 60 punti: completamento;
- 75 punti: medaglia d'argento;
- 90 punti: medaglia d'oro;
- 100 punti: completamento perfetto.

Le medaglie non condizionano lo sblocco dei capitoli. Per stanze con più serrature, il punteggio viene distribuito tra gli enigmi.

## 10. Dashboard e statistiche per l'insegnante

La dashboard è prevista come funzionalità didattica, non come sistema di valutazione automatica sostitutivo del docente.

### 10.1 Dashboard di classe

- numero di studenti e percentuale di completamento della campagna;
- tempo medio per capitolo e stanza;
- percentuale di risposte corrette al primo tentativo;
- numero medio di suggerimenti utilizzati;
- distribuzione delle categorie di errore;
- confronto tra capitoli e argomenti.

### 10.2 Profilo individuale

- stanze completate e tentativi per enigma;
- accuratezza al primo tentativo;
- autonomia, intesa come risposte corrette senza aiuti;
- tempo impiegato, da interpretare con cautela;
- andamento della prestazione per argomento;
- risposte errate e categorie di errore riconosciute.

È importante distinguere tre indicatori:

- **Accuratezza:** quante risposte sono corrette.
- **Autonomia:** quante risposte corrette sono state ottenute senza aiuti.
- **Padronanza:** capacità di trasferire le regole a esercizi strutturalmente differenti.

Il punteggio di gioco non deve essere presentato come misura diretta dell'apprendimento.

## 11. Architettura tecnica proposta

Lo stack indicato nel GDD v1.0 è una proposta di partenza da verificare durante la PoC.

| Componente | Tecnologia proposta | Responsabilità |
|---|---|---|
| Frontend / gioco | JavaScript, Phaser 3 | Scene, stanze, sprite, animazioni, input e interfaccia. |
| Editor matematico | Componente JavaScript dedicato | Input, sintassi, anteprima e gestione degli errori di parsing. |
| Backend API | Python, FastAPI | Autenticazione, verifica, progressione e statistiche. |
| Motore simbolico | SymPy | Derivazione, semplificazione e confronto simbolico. |
| Database | PostgreSQL | Utenti, classi, enigmi, tentativi e progressi. |

### 11.1 Entità principali del database

| Tabella | Contenuto |
|---|---|
| `users` | Studenti e insegnanti; ruoli e identificativi pseudonimi. |
| `classes` | Classi e gruppi didattici. |
| `class_members` | Associazione tra utenti e classi. |
| `chapters` | Capitoli e metadati di progressione. |
| `rooms` | Stanze, ordine e condizioni di sblocco. |
| `puzzles` | Funzione, soluzione attesa, dominio, regole, difficoltà e feedback. |
| `attempts` | Risposta inserita, esito, timestamp, tempo e categoria di errore. |
| `hints_used` | Indizi consultati e relativo livello. |
| `progress` | Stato di avanzamento e punteggi. |
| `achievements` | Medaglie e ricompense ottenute. |

### 11.2 Dati obbligatori per ogni enigma

- identificativo univoco, capitolo e stanza;
- funzione originale in forma strutturata e leggibile;
- variabile indipendente e dominio previsto;
- risultato derivato atteso o procedura di calcolo verificabile;
- regole matematiche coinvolte e livello di difficoltà per dimensione;
- indizi graduati e feedback per errori tipici;
- eventuali condizioni di completamento e ricompensa.

## 12. Privacy, sicurezza e accessibilità

- Usare account pseudonimi per gli studenti e non raccogliere dati personali non necessari.
- Separare i permessi di studenti e insegnanti e limitare la visibilità dei dati alla propria classe.
- Proteggere le classi con codici di iscrizione e usare connessioni cifrate.
- Prevedere esportazione CSV e cancellazione dei dati della classe secondo le regole applicabili.
- Non eseguire codice arbitrario nel parser matematico; imporre limiti di complessità e tempo.
- Supportare la navigazione da tastiera, un contrasto leggibile e dimensioni dei caratteri regolabili.
- Non affidare il feedback soltanto al colore.
- Consentire di mettere in pausa e riprendere senza perdere i progressi.

La progettazione definitiva dovrà essere verificata rispetto ai requisiti privacy e alle policy dell'istituto scolastico che utilizzerà il gioco.

## 13. Piano di sviluppo e criteri di accettazione

Il percorso di sviluppo proposto è incrementale: prima si valida il nucleo matematico, poi si costruisce una stanza completa, quindi una breve esperienza verticale e infine la campagna.

| Fase | Attività | Risultato verificabile |
|---|---|---|
| 1. Prototipo matematico | Editor, parser, verifica SymPy, equivalenze e gestione sintassi. | Applicazione che verifica correttamente un set di test di derivate. |
| 2. Prima stanza | Ambiente, oggetti, porta, pergamene e animazioni. | Una stanza completa e giocabile. |
| 3. Vertical slice | Tutorial e tre stanze, progressione, salvataggi e punteggi. | Esperienza breve dall'inizio alla fine. |
| 4. Dashboard | Classi, profili, statistiche ed esportazione. | Insegnante in grado di consultare i risultati. |
| 5. Campagna | Otto capitoli, enigmi segreti, narrazione e bilanciamento. | Versione completa da testare in classe. |

### 13.1 Test di accettazione iniziali

| Test | Risultato richiesto |
|---|---|
| Risposta corretta in forma espansa | Accettata. |
| Risposta corretta non semplificata | Accettata se simbolicamente equivalente. |
| Risposta errata | Rifiutata con feedback proporzionato. |
| Errore di sintassi | Segnalato senza bloccare il gioco. |
| Uso di un suggerimento | Registrato. |
| Uscita e rientro | Progressi conservati. |
| Completamento stanza | Statistiche aggiornate. |
| Accesso insegnante | Visibili soltanto i dati autorizzati. |

## 14. Decisioni ancora aperte

Questi punti erano esplicitamente lasciati alla discussione nel GDD v1.0 e non vanno considerati già risolti.

| Decisione | Opzioni / nota |
|---|---|
| Protagonista | **Deciso** (`docs/design/narrative.md`): l'ultimo apprendista del Maestro delle Ore, senza nome né volto, raccontato in seconda persona da Sherazade. |
| Antagonista | **Deciso** (`docs/design/narrative.md`): il Visir non si vede fino alla Camera del Tempo, dove si rivela come il primo apprendista del Maestro. |
| Fallimento | Preferibile evitare game over punitivi; eventuali trappole potrebbero riportare all'inizio della stanza con penalità contenuta. |
| Sabbia del Tempo | **Deciso** (`docs/design/narrative.md`): risorsa solo narrativa che riempie la clessidra del palazzo; non si spende per gli indizi. |
| Programma matematico | Confermare ordine e presenza di logaritmi, esponenziali e trigonometriche in base al percorso scolastico; i capitoli 4 e 5 sono scambiabili. |
| Stanza del quoziente | Sala del tesoro dei quaranta ladroni (proposta corrente) oppure biblioteca proibita, purché i meccanismi abbiano forma di frazione, per esempio una pagina sopra e una sotto. |
| Enigmi segreti | Valutare approfondimenti diversi (derivate seconde, parametri, funzioni a tratti): oggi la verifica ammette solo la derivata prima nella variabile `x`. |
| Durata e bilanciamento | Da misurare con playtest; la stima di 2–4 ore è provvisoria. |

## 15. Espansione futura: I Segreti del Tempo

Dopo la campagna dedicata al calcolo simbolico, si può aggiungere un secondo percorso applicativo. Gli enigmi potrebbero riguardare, per esempio:

- massimizzare l'altezza di una fontana;
- ottimizzare il funzionamento di una macchina;
- individuare l'istante in cui un meccanismo raggiunge una certa velocità.

L'obiettivo sarebbe passare dal saper derivare al capire a cosa serve derivare. Questo percorso è fuori dallo scope della prima versione e della PoC iniziale.

## 16. Ambito consigliato per la Proof of Concept

Per ridurre il rischio tecnico, la PoC dovrebbe dimostrare prima di tutto che la meccanica fondamentale funziona: inserimento libero, parsing sicuro, confronto simbolico e feedback comprensibile. La parte grafica e la campagna completa possono essere sviluppate dopo aver validato questo nucleo.

### 16.1 Obiettivo minimo della PoC

Una piccola applicazione browser con:

1. una schermata di ingresso e una stanza tutorial;
2. almeno tre enigmi con difficoltà crescente;
3. un editor che accetti la sintassi matematica definita;
4. un endpoint che calcoli la derivata attesa e confronti simbolicamente la risposta;
5. accettazione di almeno due forme equivalenti della stessa derivata;
6. feedback distinti per risposta corretta, risposta errata ed errore di sintassi;
7. sblocco della porta al completamento;
8. salvataggio locale o persistente del progresso, secondo la scelta tecnica della PoC.

### 16.2 Fuori dallo scope della prima PoC

- campagna completa da 8 stanze e 32 enigmi;
- otto enigmi segreti;
- dashboard docente completa;
- sistema definitivo di account e gestione classi;
- bilanciamento finale di punteggi, medaglie e Sabbia del Tempo;
- percorso applicativo *I Segreti del Tempo*.

### 16.3 Criterio di successo della PoC

La PoC è riuscita se uno studente può leggere un enigma, inserire liberamente una derivata, ricevere una verifica corretta anche quando la risposta è scritta in una forma equivalente non identica a quella attesa e vedere il mondo di gioco reagire al successo. Il sistema deve inoltre gestire in modo controllato risposte errate e input non validi.

---

## Principio guida

> Le Mille e Una Derivata deve portare lo studente dal saper applicare le regole al saper riconoscere, scegliere e utilizzare autonomamente gli strumenti del calcolo differenziale.
