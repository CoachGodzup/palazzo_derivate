# Le Mille e Una Derivata

## Game Design Document

**Versione:** 1.2 — 21 dicembre 2026
**Gioco di riferimento:** v0.12.5
**Stato:** gioco 2D in sviluppo e pubblicato come demo su GitHub Pages; pannello docente prossimo passo.
**Sostituisce:** GDD v1.1 (5 dicembre 2026) e GDD v1.0 (2 novembre 2026), conservati in `old/`.

Questo documento fotografa il gioco realizzato e le decisioni ancora valide, riorganizzando in un'unica visione i documenti di area in `docs/design/`. Dove c'è una decisione operativa o un dettaglio di implementazione, la fonte resta il documento di area:

- `docs/GIOCO.md`: perimetro operativo, navigazione, verifica, salvataggio, criteri di revisione.
- `docs/design/narrative.md`: storia, personaggi, testi, prologo, finale.
- `docs/design/campaign.md`: ordine delle sale, ore, esercizi, stanze extra.
- `docs/design/style.md`: direzione artistica, temi, sale, meccanismi.
- `docs/design/gameplay.md`: feedback, completamento, accessibilità del gioco.
- `docs/design/frontend.md`: input, tastiera, lingue, HUD, mobile.
- `docs/design/backend.md`: parser, verifica simbolica, equivalenza.
- `docs/design/audio.md`: musica, ambiente, effetti.
- `docs/design/testing.md`: strategia di test locale e CI.
- `docs/design/teacher-sessions.md` e `docs/policy_accesso_prof_e_gestione_sessione_gioco.md`: pannello docente e sessioni.
- `docs/design/duello-del-bazar.md` e `docs/design/deriv-fighter.md`: duello col Visir e Derivator.
- `content/campaign.json`: sorgente unica dei contenuti, letta dal gioco e dal backend.

---

## 1. Visione del progetto

**Le Mille e Una Derivata** è un'escape room didattica / puzzle adventure per studenti della scuola superiore. Il giocatore attraversa un palazzo fantasy ispirato alle *Mille e una notte*, con architetture arabo-moresche, persiane e timuridi, e rimette in moto ogni sala calcolando derivate.

La meccanica centrale è la **derivazione simbolica con inserimento libero della risposta**: il giocatore non sceglie da un elenco la regola da applicare, ma riconosce la struttura della funzione, decide come procedere e scrive la derivata. Un motore simbolico verifica l'equivalenza matematica accettando forme corrette anche non semplificate.

Il principio guida è che **la matematica sia il gameplay**: la soluzione non è un esercizio scolastico seguito da una ricompensa grafica, ma produce una conseguenza concreta e leggibile nella scena. L'acqua riprende a scorrere, gli ingranaggi girano, gli specchi si ricompongono, la clessidra si capovolge e il tempo torna a scorrere.

### 1.1 Scheda sintetica

| Elemento | Definizione |
|---|---|
| Titolo | Le Mille e Una Derivata |
| Nome di lavoro del repository | Palazzo delle Derivate |
| Genere | Escape room / puzzle adventure didattico |
| Destinatari | Studenti della scuola superiore, indicativamente quarto e quinto anno |
| Modalità | Giocatore singolo |
| Visuale | 2D, stanze a schermata fissa, una per capitolo, in stile cartoon |
| Piattaforme | Browser desktop e smartphone verticale (390×844 criterio di accettazione) |
| Lingue | Italiano (origine) e inglese, con selettore IT/EN |
| Input | Mouse, touch, tastiera fisica; tastierino matematico o tastiera di sistema |
| Meccanica centrale | Derivazione simbolica con risposta libera, verificata con SymPy |
| Durata indicativa | Da misurare con playtest; stima di lavoro di 2–4 ore per la campagna |
| Struttura | 9 capitoli in sequenza, 4 meccanismi principali per stanza (7 nella Camera del Tempo), 1 meccanismo segreto per stanza, 2 stanze extra segrete |
| Demo pubblicata | Fino al duello col Visir, dopo la Galleria degli Specchi; le sale successive si aprono con `?stanza=` |
| Pubblicazione | GitHub Pages statico (`/`); backend FastAPI/SymPy in locale o, in futuro, ospitato online |
| Prossimo passo | Pannello docente a `/docente/` |

### 1.2 Principi di design didattico

- **La matematica è gameplay:** la soluzione attiva un elemento del mondo e ne cambia lo stato.
- **La difficoltà è strutturale:** dipende dal numero di regole, dai livelli di composizione, dalla forma algebrica e dall'autonomia richiesta, non dalla lunghezza dell'espressione.
- **L'errore è informazione:** il feedback aiuta a capire cosa non funziona senza consegnare sempre la soluzione.
- **Progressione non punitiva:** nessun game over e nessun blocco dovuto a punteggio, errori o indizi.
- **Esplorazione significativa:** oggetti interattivi, pagine del quaderno e iscrizioni danno indizi o conseguenze.
- **Padronanza distinta dalla prestazione:** velocità e punteggio non misurano direttamente l'apprendimento.
- **Il racconto sostiene il gioco:** Sherazade racconta la mille-e-unesima notte; la cornice narrativa non interrompe il flusso degli enigmi.

---

## 2. Esperienza e narrativa

### 2.1 L'idea: l'istante rubato

Il Visir vuole fermare il tempo in un istante perfetto, in cui niente cambi più: in termini matematici, un palazzo con derivata zero ovunque. Il giocatore fa il contrario e rimette in moto ogni stanza misurando come cambiano le cose.

> «Non hai restituito al mondo il tempo. Hai soltanto compreso come stava cambiando.»

Il conflitto è fra due idee, non fra due spade: per il Visir ciò che cambia va fermato, per il giocatore ciò che cambia può essere compreso.

### 2.2 Il mondo

Il palazzo fu costruito secoli fa dal **Maestro delle Ore**, matematico e astronomo, per un sovrano illuminato. Non era una reggia ma una macchina per comprendere il mondo: ogni sala custodisce un fenomeno (l'ombra, l'acqua, le dosi, le miscele, le ruote, i riflessi, il vapore, gli astri) e tutte sono collegate al **Meccanismo del Tempo** nella Camera del Tempo.

Il Meccanismo non crea il tempo e non lo possiede: ne rende visibile il ritmo. Il Visir ne ha alterato l'equilibrio e il palazzo si è fermato a metà di un'azione: una goccia sospesa sopra la vasca, una tenda gonfia di un vento che non c'è più, un ingranaggio fermo fra un dente e l'altro, un'ombra che non appartiene ad alcuna ora, stelle immobili. Le porte si riaprono solo ripristinando i meccanismi.

### 2.3 Personaggi e voci

Nel gioco parlano quattro voci, distinguibili per posto e aspetto (`docs/design/narrative.md`, sezione 3).

- **Sherazade, la narratrice.** Racconta la mille-e-unesima notte al sultano Shahriyār; la sua vita dipende dal racconto. Apre e chiude ogni capitolo, racconta prologo e finale, parla in seconda persona («entri nella corte…»).
- **Il viaggiatore, che diventa l'ultimo apprendista.** Un giovane ladro, **Ibn al-Dariwa**, arriva al palazzo seguendo una leggenda. Non ha nome né volto nelle scene: il «tu» dei testi è insieme protagonista e chi gioca. Nella campagna è chiamato anche «il ladro».
- **Il Custode.** Un vecchio astronomo che serviva il Maestro ed è rimasto nel palazzo. È la guida in scena: tutorial nella Corte, una battuta d'ingresso nelle sale successive, poi lascia sempre più autonomia. Non fa lezione e non nomina la regola della stanza. Il suo nome è ancora da decidere.
- **La Voce del Palazzo.** Presenza frammentaria che si manifesta come iscrizione o eco quando la stanza torna a muoversi. È un alter ego del Visir, la parte di lui che aveva capito che il tempo non si ferma; si scopre solo nel dialogo finale della Camera, dove il suo volto è il riflesso del Visir.
- **Il Visir, il primo apprendista.** Fu il primo allievo del Maestro; per paura di perdere ciò che amava decise di fermare il tempo. Fino alla Camera del Tempo non si vede: si avvertono le sue opere, le stanze ferme e le pagine del quaderno.

### 2.4 Il quaderno dell'apprendista

Le iscrizioni ingannevoli del Visir sono pagine strappate di un vecchio quaderno, firmate «l'apprendista». In ogni stanza una pagina è un oggetto da cliccare nella scena: non dà punti e non blocca nulla. A sala completata la pagina si rilegge nel taccuino.

Revisione del 15 dicembre 2026: nei capitoli 0–5 (Corte, Fontane, Cucina, Bazar, Torre, Specchi) l'iscrizione riporta la regola giusta e a sala completata resta come «L'iscrizione, verificata». Dall'Hammam in poi la regola è falsa e a sala completata viene barrata con la correzione a penna (`pageFix`). Nella Camera del Tempo la pagina è bianca: è quella che il Visir non scrisse mai.

### 2.5 Cornice narrativa

- **Prologo:** quattro tavole illustrate da Sherazade, con copertina, musica dedicata e pulsante «Salta». Si apre da solo alla prima entrata nella corte; si rivede con `?prologo` o dal taccuino. La seconda tavola è l'orologio dell'elefante di al-Jazari (1315), un vero orologio ad acqua.
- **L'arrivo:** scena in stile visual novel subito dopo il prologo, con il Custode che accoglie il viaggiatore e lo accompagna nella corte.
- **Passaggi fra i capitoli:** una tavola di Edmund Dulac (1907) con la frase della Voce del Palazzo e l'outro di Sherazade, «Prosegui» e «Salta».
- **Duello col Visir:** dopo la Galleria degli Specchi, nella loggia, il Visir sfida il ladro a una gara di derivate a tempo; non è uno scontro fisico. È un bonus stage non bloccante col motore di Derivator.
- **Finale nella Camera del Tempo:** sei tavole del risveglio del palazzo, dialogo a tutto schermo con la rivelazione della Voce, riepilogo e tre tavole di chiusa (il destino del Visir lasciato aperto, il ladro all'alba, la chiusa di Sherazade). La tavola del ladro all'alba ha due varianti, con il bottino o a mani vuote, secondo l'esito del duello. La chiusa offre «Ricomincia dalla prima pagina» o «Chiudi il libro».

### 2.6 Lingue

Il gioco è in italiano e inglese (`docs/design/frontend.md`, sezione «Lingue»):

- scelta con `?lang=it|en`, poi salvata in `localStorage` (`palazzo-derivate:lingua`), poi lingua del browser, altrimenti italiano;
- interfaccia e racconto in `content/locales/it.json` e `en.json`, con le stesse chiavi;
- testi dei capitoli in `content/campaign.json`, tradotti in `content/locales/campaign/en.json` per id di capitolo e meccanismo;
- il client invia `lang` al backend, che risponde con il feedback nella stessa lingua;
- il backend usa cataloghi `content/locales/*.json`; `tests/i18n.test.ts` e `npm run i18n:gate` controllano chiavi, segnaposto e copertura.

---

## 3. Direzione artistica e audio

### 3.1 Stile

**Cartoon per stanza**, con contorni scuri spessi (`#3a2418`), colori pieni, forme tonde ed esagerate, ombre a blocchi e animazioni elastiche. Le decisioni complete sono in `docs/design/style.md`.

- **Temi CSS** (`data-theme` sull'elemento `html`, campo `theme` in `campaign.json`): `fiaba-solare` (alba, mattina, tarda mattina), `officina` (mezzogiorno, primo pomeriggio), `tramonto`, `notte` (notte, notte fonda, Camera del Tempo).
- **Cielo comune** (`game/rooms/parts/sky.ts`): cielo per ora del giorno, nuvole, sole, luna, stelle; alcune sale sono al chiuso e non mostrano cielo.
- **Tipografia:** Atkinson Hyperlegible Next per l'interfaccia, IM FELL English per i titoli, IM FELL DW Pica per il racconto, font KaTeX per le formule. Tutti inclusi localmente in `game/assets/fonts/` con licenza OFL/MIT.
- **Interfaccia da gioco:** HUD con punteggio e stelle, titolo su nastro, pulsanti illustrati, dialoghi su pergamena, taccuino delle regole, mappa del palazzo.
- **Stato spento → acceso:** la scena spenta è filtrata (`--theme-faded`); ogni meccanismo risolto accende la propria parte; a stanza completata il filtro sparisce, parte il lampo di luce e la sala mostra il proprio dettaglio di festa (sole che sale, pesci nella vasca, torce, stelle, ecc.).
- **Movimento ridotto:** con `prefers-reduced-motion: reduce` le animazioni diventano cambi di stato statici; il lampo e il riepilogo restano.

### 3.2 Sale illustrate

Tutte le sale della campagna sono illustrate. La corte e la torre hanno codice dedicato (`scene.ts`, `tower.ts`); le altre sono in `game/rooms/`, con cielo comune e un CSS proprio per animazioni e regole della sala.

| Sala | Slug | Ora | Tema | Scena (`scene`) | Note visive |
|---|---|---|---|---|---|
| La Corte delle Meridiane | `corte` | Alba | `fiaba-solare` | `court` | cortile arabo-moresco con portale a ferro di cavallo, aranci, meridiane |
| Il Cortile delle Fontane | `fontane` | Mattina | `fiaba-solare` | `fountains` | portico in ombra, lastricato, zampilli, salsabil, condotte, noria, vasca del portale |
| La Cucina delle Spezie | `cucina` | Tarda mattina | `fiaba-solare` | `kitchen` | cucina da palazzo, pentola, bilancia, mortaio, forno a cupola |
| Il Bazar degli Alchimisti | `bazar` | Mezzogiorno | `officina` | `bazaar` | sala coperta con tende, scaffali, calderone, alambicco, bilancino, mortaio |
| La Sala degli Ingranaggi | `torre` | Primo pomeriggio | `officina` | `tower` | campanile con ruote, maglio, argano, quadrante del portale |
| La Galleria degli Specchi | `specchi` | Tramonto | `tramonto` | `mirrors` | salone a specchi, paravento, specchio ovale, dittico, giochi di luce |
| L'Hammam delle Soglie | `hammam` | Notte | `notte` | `hammam` | cupola con aperture, vapore, condutture, porta della camera calda |
| L'Osservatorio delle Stelle | `osservatorio` | Notte fonda | `notte` | `observatory` | loggia persiana, astrolabio, sfera armillare, globo celeste, quadrante |
| La Camera del Tempo | `camera` | Fuori dal tempo | `notte` | `time` | sala corrotta in rossi e carmini che torna ai colori veri della madrasa Tilya-Kori; clessidra e sei sigilli |
| La sala dei quaranta ladroni | `tesoro` | Stanza bonus | `officina` | `treasure` | grotta-casa, forzieri, bilancia, scrigno, roccia del sesamo, corone votive |
| La Madrasa delle Geometrie | `madrasa` | Stanza bonus | `fiaba-solare` | `madrasa` | cortile diurno, mosaico, astrolabio, portali simmetrici, cupola armonica |

### 3.3 Asset e licenze

Sono ammessi asset esterni con licenza CC0, OFL, CC-BY, CC-BY-SA o GPL, verificata e registrata in `game/CREDITS.md` con autore e attribuzione; a qualità pari si preferisce CC0. Il gioco usa pack 2D di Kenney (CC0), clipart Openclipart (CC0), viste frontali di modelli 3D CC0 per lo scenario della torre, opere di pubblico dominio per le tavole di Dulac e per l'orologio di al-Jazari, e l'arancio dello stemma di Vespolate (CC BY 4.0). I ritocchi sono documentati nei crediti.

### 3.4 Audio

Decisioni in `docs/design/audio.md`; file in `game/assets/audio/`.

- **Effetti:** pacchetti CC0 di Kenney (click, open, close, page, hint, wrong, solved, unlock, complete).
- **Musica:** brani pubblicati dal progetto su Pixabay (Suno), senza Content ID; il prologo ha il suo brano, il duello ha un tema proprio (CC BY 3.0), la Camera ha brano di tensione e brano di vittoria. I brani sono scelti per slug del capitolo, poi per tema, poi `palazzo.mp3`.
- **Ambiente:** loop spento/acceso con dissolvenze; fondo `chiusa` per le sale al chiuso, strati tematici per cucina, bazar, torre, specchi; corte, fontane, osservatorio e madrasa sono all'aperto.
- **Controlli:** pulsante `♪` nell'HUD per spegnere/riaccendere tutto; nel taccuino caselle separate per musica, ambiente ed effetti. Scelte in `localStorage`. L'audio non è mai necessario per capire l'esito.

---

## 4. Struttura della campagna

### 4.1 Ordine delle sale

La campagna ha **nove capitoli** in sequenza, uno per ora del giorno, più due stanze extra segrete. La sequenza didattica aggiornata (riordino per temi del 10 dicembre 2026) mette la catena in fondo, dopo prodotto/quoziente e funzioni elementari.

| # | Capitolo | Slug | Ora | Tema CSS | Matematica | Scena |
|---:|---|---|---|---|---|---|
| 0 | La Corte delle Meridiane | `corte` | Alba | `fiaba-solare` | idea di derivata, tangente, potenze e somme | `court` |
| 1 | Il Cortile delle Fontane | `fontane` | Mattina | `fiaba-solare` | radicali e potenze frazionarie | `fountains` |
| 2 | La Cucina delle Spezie | `cucina` | Tarda mattina | `fiaba-solare` | frazioni e potenze negative | `kitchen` |
| 3 | Il Bazar degli Alchimisti | `bazar` | Mezzogiorno | `officina` | regola del prodotto e del quoziente | `bazaar` |
| 4 | La Sala degli Ingranaggi | `torre` | Primo pomeriggio | `officina` | seno, coseno, tangente; prodotto e quoziente | `tower` |
| 5 | La Galleria degli Specchi | `specchi` | Tramonto | `tramonto` | esponenziali e logaritmi; prodotto e quoziente | `mirrors` |
| 6 | L'Hammam delle Soglie | `hammam` | Notte | `notte` | regola della catena | `hammam` |
| 7 | L'Osservatorio delle Stelle | `osservatorio` | Notte fonda | `notte` | catena su più livelli, quoziente | `observatory` |
| 8 | La Camera del Tempo | `camera` | Fuori dal tempo | `notte` | tutte le regole, prova finale con 7 meccanismi | `time` |
| — | La sala dei quaranta ladroni | `tesoro` | Stanza bonus segreta | `officina` | quoziente (approfondimento) | `treasure` |
| — | La Madrasa delle Geometrie | `madrasa` | Stanza bonus segreta | `fiaba-solare` | tangente, arcoseno, arcocoseno, arcotangente | `madrasa` |

Regole di struttura:

- I capitoli si aprono in sequenza; senza `?stanza=` il gioco riprende dal primo capitolo non completato (le stanze segrete non contano).
- Dentro una stanza i meccanismi principali si risolvono in ordine libero; l'ultimo (`exit: true`) si sblocca dopo gli altri e chiude la stanza. Nella Camera del Tempo i meccanismi sono 7: sei sigilli in ordine libero e la clessidra finale.
- Ogni stanza ha un **meccanismo segreto** nei contenuti (`secret: true`), verificato dal backend ma non ancora mostrato dal gioco: lo attiverà il pannello docente.
- Le **stanze extra** sono fuori dalla sequenza, dalla mappa e dallo sblocco: si raggiungono con `?stanza=` e dall'anteprima finché il pannello docente non deciderà come aprirle. Nella campagna completa il sigillo vinto nel duello apre subito la sala del tesoro; nella demo la partita finisce dopo il duello.
- La **mappa del palazzo** (⌂ nell'HUD) mostra i nove capitoli con stato completato, corrente, aperto o chiuso; le stanze segrete non compaiono.

### 4.2 Esercizi per stanza

Sorgente unica: `content/campaign.json`. Le derivate attese sono verificate con SymPy all'avvio del backend e con la verifica di prova nei test. Le funzioni sono mostrate nel gioco con `functionDisplay` / `functionLatex`; qui si usa la notazione del contenuto.

#### 0 — La Corte delle Meridiane

| Id | Meccanismo | Funzione | Regola | Difficoltà |
|---|---|---|---|---:|
| `c0-r1` | Lo gnomone | x² | Potenza, con la lezione della tangente | 1 |
| `c0-r2` | Il passo dell'ombra | 4x + 1 | Pendenza costante | 1 |
| `c0-r3` | Il sigillo solare | x² + 2x | Potenze e somme | 2 |
| `c0-r4` | La porta delle meridiane (uscita) | 3x² − 5x + 4 | Potenze e somme | 2 |
| `c0-s1` | Il margine del taccuino (segreto) | x³ − 3x | Potenze e somme | 1 |

**Lezione della tangente** (`game/story/tangent.ts`): la prima volta che si apre lo gnomone, il Custode mostra il grafico di x² con P, un secondo punto Q e la secante; un cursore avvicina Q a P (h da 1 a 0,001) e si legge il rapporto incrementale. P si sposta su x = 1, 2, 3 e il taccuino annota la pendenza («circa 2», «circa 4», «circa 6»). Non scrive la regola né il risultato. Si rivede dal taccuino.

#### 1 — Il Cortile delle Fontane

| Id | Meccanismo | Funzione | Regola | Difficoltà |
|---|---|---|---|---:|
| `c1-r1` | La fontana ferma | 5x⁴ − 3x² + 7x − 2 | Potenze e somme | 1 |
| `c1-r2` | I canali ostruiti | 6x^(4/3) − 2x³ + 3 | Potenze frazionarie | 2 |
| `c1-r3` | Il pozzo delle radici | 3√x + 2x^(3/2) | Radicali | 2 |
| `c1-r4` | La grande fontana (uscita) | 2(x³ − 1) + 5√x + 4x√x | Potenze, radicali e somme | 3 |
| `c1-s1` | La vasca nascosta (segreto) | x^(5/2) + 6x^(1/3) | Potenze frazionarie | 3 |

#### 2 — La Cucina delle Spezie

| Id | Meccanismo | Funzione | Regola | Difficoltà |
|---|---|---|---|---:|
| `c2-r1` | La pentola della zuppa | 1/x | Potenze negative | 1 |
| `c2-r2` | La bilancia delle dosi | 4/x + 3x | Frazioni e potenze negative | 1 |
| `c2-r3` | Il mortaio delle spezie | 3/x² − 2/x³ | Potenze negative | 2 |
| `c2-r4` | Il grande forno (uscita) | 2x³ − 5/x + 4/x² | Potenze intere e negative | 3 |
| `c2-s1` | La ricetta nascosta (segreto) | (x² + 1)/x | Frazioni e potenze negative | 2 |

#### 3 — Il Bazar degli Alchimisti

| Id | Meccanismo | Funzione | Regola | Difficoltà |
|---|---|---|---|---:|
| `c3-r1` | Il calderone che fermenta | (x² + 3)(x³ − 1) | Regola del prodotto | 2 |
| `c3-r2` | Il distillatore | (x² + 1)√x | Prodotto e radicali | 2 |
| `c3-r3` | Il bilancino | (x + 1)/(x² + 1) | Regola del quoziente | 2 |
| `c3-r4` | Il composto proibito (uscita) | (x³ − x)/(x² + 2) | Regola del quoziente | 3 |
| `c3-s1` | L'ingranaggio nascosto (segreto) | (x² + 2x)(3x − 1) | Regola del prodotto | 2 |

#### 4 — La Sala degli Ingranaggi

| Id | Meccanismo | Funzione | Regola | Difficoltà |
|---|---|---|---|---:|
| `c4-r1` | La prima coppia | x sin x | Prodotto e seno | 2 |
| `c4-r2` | La ruota eccentrica | x³ − 4 tan x | Potenze e tangente | 2 |
| `c4-r3` | La ruota e la leva | 3 sin x + 2 cos x | Seno e coseno | 1 |
| `c4-r4` | Il grande meccanismo (uscita) | sin x / (1 + cos x) | Quoziente e semplificazione | 3 |
| `c4-s1` | L'ingranaggio nascosto (segreto) | sin x / cos x | Quoziente e goniometria (tangente) | 2 |

#### 5 — La Galleria degli Specchi

| Id | Meccanismo | Funzione | Regola | Difficoltà |
|---|---|---|---|---:|
| `c5-r1` | Lo specchio a cinque facce | 5eˣ − 3 ln x | Esponenziali e logaritmi | 1 |
| `c5-r2` | Lo specchio infranto | ln x + x ⁴√x | Logaritmi e radicali | 2 |
| `c5-r3` | Il riflesso doppio | eˣ / ln x | Quoziente, esponenziali e logaritmi | 2 |
| `c5-r4` | La sala degli echi (uscita) | eˣ/x + x² ln x | Esponenziali e logaritmi con prodotto e quoziente | 3 |
| `c5-s1` | Lo specchio senza riflesso (segreto) | x ln x − x | Prodotto e logaritmi | 2 |

#### 6 — L'Hammam delle Soglie

| Id | Meccanismo | Funzione | Regola | Difficoltà |
|---|---|---|---|---:|
| `c6-r1` | Le aperture della cupola | (3x² + 1)⁵ | Regola della catena | 2 |
| `c6-r2` | Le condutture nascoste | √(4x³ − 2x + 1) | Catena e radicali | 2 |
| `c6-r3` | Le nicchie delle iscrizioni | e^(x²) − sin(3x) | Catena, esponenziali e seno | 2 |
| `c6-r4` | La porta della camera calda (uscita) | (x² + 1)³ cos(2x) | Prodotto e catena | 3 |
| `c6-s1` | La goccia nascosta (segreto) | e^(2x) + ln(x² + 4x) | Catena, esponenziali e logaritmi | 2 |

#### 7 — L'Osservatorio delle Stelle

| Id | Meccanismo | Funzione | Regola | Difficoltà |
|---|---|---|---|---:|
| `c7-r1` | L'astrolabio | sin²(3x) | Catena su più livelli | 2 |
| `c7-r2` | La sfera armillare | ln(√(x² + 1)) | Catena su più livelli e logaritmi | 2 |
| `c7-r3` | Il globo celeste | ((x − 1)/(x + 1))⁵ | Quoziente e catena | 3 |
| `c7-r4` | Il quadrante (uscita) | ((x² + 1)³ + 1)² | Catena su più livelli | 3 |
| `c7-s1` | La stella doppia (segreto) | x²/√(x² + 1) | Quoziente e catena | 3 |

#### 8 — La Camera del Tempo

| Id | Meccanismo | Funzione | Regola | Difficoltà |
|---|---|---|---|---:|
| `c8-r1` | Il sigillo dell'ingranaggio | x² e^(−x) | Prodotto e catena | 3 |
| `c8-r2` | Il sigillo della sabbia | ln(x² + 1)/x | Quoziente e catena | 3 |
| `c8-r3` | Il sigillo dell'orbita | cos²(x³ − 2x) | Catena su più livelli | 3 |
| `c8-r5` | Il sigillo della fiamma | e^(2x) · cos x | Prodotto, esponenziale, coseno | 3 |
| `c8-r6` | Il sigillo dello specchio | sin x/(1 + cos x) | Quoziente e semplificazione | 3 |
| `c8-r7` | Il sigillo dell'acqua | x · √(x² + 1) | Prodotto, radice, catena | 3 |
| `c8-r4` | La clessidra (uscita) | [(x² + 1)³ · sin(2x)]/eˣ | Tutte le regole | 3 |
| `c8-s1` | La camera oltre il tempo (segreto) | e^(sin(x²)) | Catena su più livelli | 3 |

La Camera del Tempo è lo scontro finale: la sala parte corrotta (velatura cremisi e nera, cielo rosso fermo, sabbia nera) e sei fasi di colore la riportano ai colori veri a ogni sigillo acceso. Dopo la clessidra la sala si libera, la sabbia torna in alto, entra il brano della vittoria e parte il finale. Dettagli in `docs/design/camera-del-tempo-finale.md`.

#### Stanza segreta 1 — La sala dei quaranta ladroni

| Id | Meccanismo | Funzione | Regola | Difficoltà |
|---|---|---|---|---:|
| `s1-r1` | Il primo forziere | (x² + 3)/(x + 1) | Regola del quoziente | 2 |
| `s1-r2` | La bilancia del cambiavalute | (2x³ − 1)/(3x² + 2) | Regola del quoziente | 2 |
| `s1-r3` | Lo scrigno delle radici | √x/(x² + 1) | Quoziente e radicali | 3 |
| `s1-r4` | Apriti sesamo (uscita) | (x³ − 2x + 1)/(x² + 3x + 2) | Regola del quoziente | 3 |
| `s1-s1` | Il forziere senza fondo (segreto) | (x² − 1)/(x² + 1) | Regola del quoziente | 2 |

#### Stanza segreta 2 — La Madrasa delle Geometrie

| Id | Meccanismo | Funzione | Regola | Difficoltà |
|---|---|---|---|---:|
| `s2-r1` | Il mosaico incompleto | tan x + x² | Tangente e potenze | 1 |
| `s2-r2` | La ruota delle stelle | x² + 3 arctan x | Arcotangente | 2 |
| `s2-r3` | I portali simmetrici | arcsin x + arccos x | Arcoseno e arcocoseno (derivata 0) | 2 |
| `s2-r4` | La cupola armonica (uscita) | x tan x − arcsin x | Prodotto, tangente e arcoseno | 3 |
| `s2-s1` | La stella a otto punte (segreto) | tan x − x | Tangente | 2 |

### 4.3 Rilascio demo e campagna completa

- Con `DEMO_ENDS_AFTER_DUEL = true` in `game/config/demo.ts` la partita si chiude dopo il duello col Visir nella loggia, successiva alla Galleria degli Specchi (dal 19 dicembre 2026): mappa e taccuino contano solo i capitoli fino a lì. Comunque vada il duello, l'ultima tavola di Sherazade («La storia proseguirà alla prossima derivata») offre di ricominciare dalla prima pagina.
- Le sale successive (`hammam`, `osservatorio`, `camera`) e le stanze extra restano raggiungibili con `?stanza=` e dall'anteprima.
- La versione completa precedente è il tag `pre-demo` (v0.11.0). Portando `DEMO_ENDS_AFTER_DUEL` a `false` torna la campagna completa, in cui il sigillo vinto apre subito la sala del tesoro.

---

## 5. Ciclo di gioco e interfaccia

### 5.1 Flusso di una stanza

1. **Benvenuto compatto:** titolo, racconto di Sherazade, fumetto del Custode o del Visir, i tre passi (Scegli · Deriva · Risveglia) e il pulsante d'ingresso. Pensato per uno smartphone senza scorrere.
2. **Pagina del quaderno:** in scena un foglio (`#page-object`) che brilla finché non lo si apre; nella corte compare solo a sala completata (`pageAt: "complete"`). La pagina letta finisce nel taccuino.
3. **Meccanismi in ordine libero:** i primi tre (o i sei sigilli nella Camera) si aprono liberamente; l'uscita si sblocca dopo gli altri.
4. **Dialogo dell'enigma:** funzione in `<math-field>` in sola lettura, risposta libera in `<math-field>` scrivibile, tastierino matematico o tastiera di sistema, tre indizi progressivi facoltativi.
5. **Verifica:** il client invia `getValue("ascii-math")`; il backend (o la verifica di prova) risponde con uno stato distinto. La risposta corretta riattiva il meccanismo con animazione, suono e aggiornamento del punteggio.
6. **Uscita:** dopo l'ultimo meccanismo si apre il dialogo della sala completata, poi il **riepilogo** (pagina corretta, punteggio `/ 400` o `/ 700`, tentativi, indizi, tempo attivo). «Prosegui» apre la tavola del passaggio; «Ammira la stanza» chiude il riepilogo e mostra la CTA in fondo alla stanza.
7. **Passaggio:** tavola di Dulac a tutto schermo con la frase della Voce e l'outro di Sherazade; «Prosegui» porta al capitolo successivo, «Salta» lo raggiunge subito.
8. **Duello e finale:** dopo la Galleria degli Specchi si passa dalla loggia del Visir (duello); nella Camera del Tempo, dopo la clessidra, il finale.

### 5.2 Interfaccia e navigazione

- **HUD:** punteggio con una stella per meccanismo, titolo su nastro, pulsanti mappa (⌂), regole (?), suoni (♪), lingua (IT/EN), ricomincia la stanza (↻) e ricomincia dall'inizio (⟲, cancella tutta la memoria locale del gioco dopo conferma e ricarica la pagina). Su schermi stretti i comandi secondari stanno in un menu a hamburger.
- **Mappa del palazzo:** nove capitoli con completati (★), corrente, aperti e chiusi (🔒); le stanze segrete non compaiono.
- **Taccuino delle regole:** biblioteca delle regole, pagine del quaderno trovate, lezione della tangente, scelte audio, lingua, indizi e regole di verifica; dice quale verifica è attiva (SymPy o locale).
- **Tastiera matematica** (`shared/keyboard.ts`): due modalità, «Matematica» (tastierino HTML a fumetto dentro il dialogo) e «Sistema» (tastiera del dispositivo con scorciatoie per potenze, radici, frazioni, uscita da esponenti). Scelta salvata in `localStorage` (`palazzo-tastiera`); al primo avvio «Matematica» su touch, «Sistema» con mouse e tastiera fisica.
- **Carosello su mobile:** con più di quattro meccanismi (la Camera ne ha 7), sotto gli 820 px la fila dei pulsanti diventa un carosello orizzontale a scatti con frecce da 44 px; le stanze con quattro meccanismi restano a griglia 2×2.
- **Modalità anteprima** (`?anteprima`): strumento di revisione, attivo solo finché il parametro è nell'indirizzo. Barra con capitolo precedente/successivo (`[` e `]`), elenco di tutti i capitoli, interruttore «Accendi/Spegni» (`L`) e pulsante «✓ Completa» che risolve davvero i meccanismi (provvisorio, da togliere nella versione finale). Senza il parametro non compare nessuno strumento di debug.
- **Scorciatoie di revisione:** `?stanza=<slug>` apre un capitolo anche se chiuso; `?prologo`, `?lang=`, `?duello=facile|normale|difficile`; `?seme` e `?debug` in Derivator.

### 5.3 Progressione, punteggio e aiuti

- **Punteggio per meccanismo:** 50 punti risposta corretta al primo tentativo, 25 senza indizi, 15 senza errori, 10 entro il tempo indicativo. Massimo 400 per una stanza standard, 700 per la Camera del Tempo. Il punteggio non blocca mai l'avanzamento.
- **Indizi:** tre indizi progressivi per meccanismo, facoltativi, registrati localmente; il loro uso riduce il punteggio ma non impedisce di proseguire.
- **Nessun game over:** errori, indizi e tempo non bloccano il giocatore. Dopo errori ripetuti il gioco può evidenziare il pulsante degli indizi senza forzarne l'apertura.
- **Ricomincia la stanza (↻):** azzera solo il capitolo corrente.
- **Ricomincia dall'inizio (⟲):** dopo conferma cancella `localStorage` e `sessionStorage` del sito e ricarica la pagina senza query: progressi, taccuino, duello, prologo, tangente, lingua, audio, tastiera e sessione docente tornano allo stato iniziale.
- **Ricomincia dalla prima pagina:** reset narrativo dall'ultima tavola del finale; cancella i progressi (`palazzo-derivate:gioco*`, iscrizioni del taccuino, prologo e tangente già visti) e torna alla corte col prologo, conservando lingua, audio, anteprima e giri terminati.
- **Giri terminati:** completando la Camera del Tempo si incrementa `palazzo-derivate:giri` (`{ completati, ultimo }`, data ISO), una volta per giro.

### 5.4 Feedback e accessibilità

- **Risposta corretta:** stato di successo, dialogo «Meccanismo riattivato», punti, animazione del meccanismo, suono; il dialogo si può chiudere subito.
- **Risposta errata:** shake contenuto (300–400 ms), bordo rosso temporaneo, messaggio testuale sempre presente, focus riportato sull'input. Il colore non è mai l'unico veicolo del messaggio.
- **Errori distinti:** sintassi non valida, espressione non supportata e risposta errata hanno stati e messaggi distinti; il feedback specifico è ammesso solo per errori riconosciuti con affidabilità (oggi `(fg)′ = f′g′` sui meccanismi che nominano il prodotto), altrimenti si usa il messaggio generico senza inventare diagnosi didattiche.
- **Completamento:** lampo di luce, scena che torna a colori, riepilogo con pagina corretta, punteggio, tentativi, indizi e tempo attivo; il focus va sul pulsante principale. Il riepilogo compare solo al momento del completamento, non a ogni reload di una stanza già conclusa.
- **Accessibilità:** target touch ≥ 44×44 px, focus visibile, dialoghi con focus nativo, `prefers-reduced-motion` rispettato (animazioni ridotte a cambi di stato), contrasti WCAG verificati (≥ 4,5:1 per il testo), layout desktop e smartphone verticale entrambi criteri di accettazione.
- **Persistenza:** solo `localStorage`/`sessionStorage`, nessun dato personale, chiavi versionate per contenuto.

---

## 6. Verifica matematica e backend

### 6.1 Requisito fondamentale

Il giocatore scrive liberamente la derivata, senza scelta multipla e senza selezionare la regola. Il client non confronta stringhe e non conosce la soluzione attesa: invia `getValue("ascii-math")` di MathLive. Solo il backend, con SymPy, deriva la funzione originale e verifica l'equivalenza simbolica.

Sintassi ammessa dal parser a whitelist: `x`, `+`, `-`, `*`, `/`, `^`, parentesi, moltiplicazione implicita; funzioni `sqrt`, `exp`, `ln`, `sin`/`sen`, `cos`, `tan`, `arcsin`, `arccos`, `arctan`. Radici con indice (`root(n)(x)`) normalizzate in potenze frazionarie.

### 6.2 Parser e sicurezza

`server/app/symbolic.py`:

- parser a whitelist di caratteri, nomi ammessi e nessun namespace globale ereditato; nessun `eval` né esecuzione di codice utente;
- limiti su lunghezza, numero di nodi, parentesi, cifre, valore assoluto, esponenti e funzioni;
- normalizzazione di `x^`, `x^{}`, `x^(())` (segnaposto di MathLive) come assenza di esponente;
- errori distinti: `syntax_error`, `unsupported_expression`, `incorrect`, `correct`;
- la derivata attesa è ricalcolata da `function_sympy` e non è mai letta da `derivative_sympy` né inviata al client; cache solo sul server.

### 6.3 Equivalenza

`expressions_equivalent(risposta, attesa)` costruisce la differenza e prova in ordine `expand`, `cancel`, `radsimp`, `ratsimp`, `trigsimp` (solo con seno e coseno) e infine `simplify`. La prima semplificazione che dà zero chiude il confronto; nessun `force`, nessun campionamento, nessuna soglia numerica. I letterali decimali sono riportati alla frazione esatta che rappresentano (`0.5` → `1/2`, `1.5` → `3/2`) prima del confronto.

Il riconoscimento del solo errore inequivocabile `(fg)′ = f′g′` è separato: il feedback specifico viene emesso solo quando la risposta coincide con quel prodotto di derivate e il meccanismo nomina la regola del prodotto.

### 6.4 API e avvio

- `GET /api/health` → `{ status: "ok" }`.
- `POST /api/puzzles/{id}/verify` con `{ answer, lang }` → `{ status, message, feedback_category }`.
- All'avvio il backend carica `content/campaign.json` e controlla con SymPy che ogni `derivativeSympy` sia la derivata di `functionSympy`: un errore nei contenuti ferma l'avvio.
- Il backend risponde con il feedback nella lingua richiesta (`server/app/i18n.py`), riconoscendo i cataloghi in `content/locales/*.json`.
- CORS limitato a `http://localhost:5173` e `http://127.0.0.1:5173`.

### 6.5 Verifica di prova (senza backend)

Online su GitHub Pages il gioco è statico: se `/api/health` non risponde, usa `shared/verify.ts`, che confronta su punti campione e accetta forme equivalenti comuni. Non è una verifica simbolica robusta: è un ripiego dichiarato. `<html data-verify="sympy|locale">` indica la modalità attiva. Nella versione statica le derivate attese stanno in `content/campaign.json` perché servono alla verifica di prova: è un limite noto, da superare quando il backend sarà ospitato online.

---

## 7. Salvataggi, privacy e dati

Nessun account studente e nessun dato personale nella versione attuale: tutto sta nel browser.

| Chiave | Contenuto |
|---|---|
| `palazzo-derivate:gioco:<slug>` | progresso del capitolo (versione contenuto `gioco-3`) |
| `palazzo-derivate:gioco-entered:<slug>` (`sessionStorage`) | ingresso nella stanza, per non riproporre il benvenuto a ogni ricarica |
| `palazzo-derivate:quaderno` | pagine del quaderno trovate |
| `palazzo-derivate:prologo-visto`, `palazzo-derivate:tangente-vista` | prologo, arrivo e lezione già visti |
| `palazzo-derivate:lingua` | lingua scelta (`it`/`en`) |
| `palazzo-derivate:audio` e `:musica`, `:ambiente`, `:effetti` | scelte audio (`on`/`off`) |
| `palazzo-tastiera` | modalità tastiera (`matematica`/`dispositivo`) |
| `palazzo-derivate:gioco-duello:c5` | esito e record del duello |
| `palazzo-derivate:giri` | giri terminati (`completati`, `ultimo`) |
| `palazzo-derivate:sessione` | impostazioni della sessione docente (oggi da `localStorage`) |

- La versione dei contenuti (`gioco-3` dal 10 dicembre 2026) invalida i vecchi progressi quando cambia.
- Il reset totale dall'HUD cancella tutto; il reset narrativo del finale conserva preferenze e giri.
- In futuro il pannello docente richiederà un backend ospitato: dati pseudonimi, minimizzazione, retention e cancellazione da verificare con le policy dell'istituto (`docs/design/teacher-sessions.md`).

---

## 8. Architettura tecnica

### 8.1 Stack

| Componente | Tecnologia | Responsabilità |
|---|---|---|
| Gioco / frontend | TypeScript strict, Vite, HTML/CSS, MathLive, nessun framework UI | scene, stanze, animazioni, input, dialoghi, i18n, audio, salvataggi |
| Backend API | Python 3.12, FastAPI, Uvicorn, gestito con `uv` | `/api/health`, verifica degli enigmi, controllo della campagna all'avvio |
| Motore simbolico | SymPy | derivazione, semplificazione, equivalenza, feedback riconosciuti |
| Contenuti | `content/campaign.json`, `content/locales/` | sorgente unica per gioco e backend, italiano e inglese |
| Test | Vitest, pytest, Playwright (desktop + portrait) | unitari, API/SymPy, end-to-end col backend reale |
| Qualità | ESLint, Prettier, Ruff, TypeScript, i18n gate, story gate | lint, formato, tipi, coerenza dei testi |
| CI/CD | GitHub Actions, GitHub Pages | suite completa su push/PR, deploy statico su `main`, anteprima di ramo in `/anteprima/` |
| Demo separata | Derivator (`fighter/`) | picchiaduro delle derivate, build in `dist-fighter/`, pubblicato sotto `/fighter/` |
| Duello nella campagna | motore di Derivator dentro `game/` | bonus stage dopo la Galleria degli Specchi |

### 8.2 Struttura del codice

- `game/main.ts`: avvio; `game/game.ts`: la partita aperta nella pagina.
- `game/campaign/`: capitoli e percorso; `game/progress/`: progressi, punteggio, salvataggi e reset; `game/api/` e `game/verification/`: API REST e verifica delle risposte.
- `game/ui/`: parti della pagina (enigma, mappa, taccuino, riepilogo, …); `game/flow/`: sala, passaggio, duello e finale.
- `game/rooms/court.ts` e `game/rooms/tower.ts`: corte e torre; `game/rooms/`: fountains, kitchen, bazaar, mirrors, hammam, observatory, time, treasure, madrasa, più `sky.ts`, `portal.ts` e il pavimento a scacchi.
- `game/story/prologue.ts`, `game/story/arrival.ts`, `game/story/book.ts`: prologo, arrivo, passaggi, finale.
- `game/story/dialogue.ts`, `game/story/tangent.ts`, `game/duel/duel.ts`, `game/config/session.ts`.
- `shared/i18n.ts`, `shared/keyboard.ts`, `game/audio/`, `shared/verify.ts`, `game/preview/preview.ts`, `game/rooms/plain.ts`.
- `game/scene/effects/water.ts`, `game/scene/effects/steam.ts`, `game/scene/effects/sand.ts`, `game/scene/effects/surface.ts`: motore WebGL condiviso per acqua, vapore e sabbia.
- `game/styles/`: `index.css` (ordine dei fogli), `theme.css`, `base.css`, `document.css`, `buttons.css`, `modal.css`; accanto ai moduli i CSS di scena, stanze e componenti.
- `server/app/main.py`, `content.py`, `symbolic.py`, `schemas.py`, `i18n.py`.
- `fighter/`: `battle.ts`, `config.ts`, `exercises.ts`, `characters.ts`, `cpu.ts`, `duel.ts`, `themes.ts`, UI e asset; `content/fighter.json` generato da `scripts/fighter_content.py`.
- `scripts/`: `deploy-online.sh`, `fighter_content.py`, `i18n-gate.mjs`, `ombreggia-fasce.py`.
- `tests/` e `server/tests/`; `.github/workflows/ci.yml` e `deploy-pages.yml`.

### 8.3 Pubblicazione

- `make deploy` (da `main`, albero pulito) esegue `scripts/deploy-online.sh`: test, build, push, attesa del workflow e verifica delle pagine.
- Ogni push su `main` attiva `.github/workflows/deploy-pages.yml`: costruisce `dist/` e `dist/fighter/`, poi pubblica su GitHub Pages.
- Un workflow avviato a mano da un altro ramo pubblica il ramo in `/anteprima/` senza toccare il sito di `main`.
- URL pubblico: `https://coachgodzup.github.io/palazzo_derivate/`. I vecchi indirizzi `/demo-2/` e `/demo-3/` rimandano al gioco.

### 8.4 Derivator e duello

- **Derivator** (`make fighter`, `http://localhost:5174`): picchiaduro matematico 1 contro 1, progetto autonomo che riusa `shared/verify.ts`, `shared/keyboard.ts` e il motore degli esercizi generati con SymPy. Roster demo: monomi, `sin x`, `cos x`, `eˣ`, `1/x`, `ln x`; flow a catena di derivate; nessun backend. Dettagli in `docs/design/deriv-fighter.md`.
- **Duello del bazar** (`game/duel/duel.ts`): dopo la Galleria degli Specchi il Visir sfida il ladro in una gara di derivate a tempo col motore di Derivator. Base 45 secondi (configurabile 20/30/45), bonus facile/normale/difficile, non bloccante, riavviabile, saltabile (saltare vale come sconfitta). Vittoria: il ladro vince il sigillo del Visir; nella campagna completa il sigillo apre la sala del tesoro. Nella demo la partita finisce comunque dopo la loggia. Dettagli in `docs/design/duello-del-bazar.md`.

---

## 9. Pannello docente e sessioni di gioco

Stato: **prossimo passo, non ancora implementato**. Richiede un backend ospitato online; GitHub Pages pubblica solo file statici. Requisiti in `docs/design/teacher-sessions.md` e `docs/policy_accesso_prof_e_gestione_sessione_gioco.md`.

### 9.1 Ruoli e accesso

- **Docente:** account Google (OAuth), unico ruolo con account, accede a `/docente/`.
- **Studenti:** nessun account; entrano con link, codice di sessione e nickname pseudonimo.
- **Capienza:** massimo 30 studenti per sessione, previsti 15.

### 9.2 Configurazione della sessione

Per ogni sessione il docente può scegliere:

- **set di derivate:** set di default o set alternativi nominati, versionati, con import/export;
- **stanze sbloccate:** quali stanze (gerarchia capitoli → stanze → enigmi) sono disponibili;
- **suggerimenti:** abilitati o disabilitati;
- **formulario:** parte statica della biblioteca personale (tabella delle regole) abilitata o disabilitata; arricchimento con il richiamo teorico da validare;
- **stanze extra e meccanismi segreti:** attivazione per sessione; il bottino del finale si gradua su quello disponibile nella sessione;
- **duello del bazar:** acceso/spento (predefinito acceso), bonus facile/normale/difficile (predefinito normale), durata 20/30/45 secondi (predefinito 45);
- **temi sbloccati:** restringono gli esercizi del duello fra quelli già visti nella campagna.

Il gioco legge già queste impostazioni da `localStorage` (`palazzo-derivate:sessione`) tramite `game/config/session.ts`; quando ci sarà il pannello, la sessione arriverà dal backend allo stesso formato. Per provare senza pannello: `?duello=facile` (o `normale`, `difficile`).

### 9.3 Svolgimento, monitoraggio ed export

- Il docente avvia la sessione e proietta/fornisce il codice; gli studenti inseriscono codice e nickname; il docente può rinominarli e moderare.
- Monitoraggio: studenti collegati, stanze raggiunte, punteggi, errori per enigma; il tempo reale richiederà WebSocket/SSE o polling (scelta aperta).
- Al termine: ogni studente vede il proprio punteggio; il docente può proiettare la classifica come podio (da valutare in forma anonima/opzionale).
- Export CSV (o JSON) con derivate assegnate, tempo massimo, punteggio e tentativi per studente.
- Al termine di una sessione i dati restano salvati nel profilo del docente; retention e cancellazione da definire secondo le policy dell'istituto.

### 9.4 Entità dati previste

Oltre alle entità del GDD storico (`users`, `classes`, `class_members`, `puzzles`, `attempts`, `hints_used`, `progress`, `achievements`), la sessione multigiocatore richiede: `sessions`, `session_players`, `derivative_sets`, `session_configs`, collegamento di `attempts` a sessione e giocatore, identità docente via OAuth Google.

### 9.5 Questioni aperte

- podio pubblico e anonimizzazione;
- coerenza dei punteggi quando il docente disabilita i suggerimenti;
- comportamento alla chiusura della sessione per chi sta ancora risolvendo;
- formato esatto dell'export (CSV o JSON) e campi;
- scelta fra WebSocket/SSE/polling per il monitoraggio live;
- comportamento al raggiungimento della capienza e moderazione dei nickname.

---

## 10. Didattica, difficoltà e valutazione

### 10.1 Obiettivi didattici

Al termine del percorso lo studente dovrebbe essere in grado di:

1. comprendere la derivata come tasso di variazione istantaneo e pendenza della retta tangente;
2. calcolare derivate di potenze, polinomi, radicali e funzioni elementari;
3. applicare le regole di somma, prodotto, quoziente e catena;
4. riconoscere la struttura di una funzione e scegliere autonomamente le regole da applicare;
5. individuare e correggere errori tipici di derivazione;
6. trasferire le regole apprese a funzioni con forme differenti.

### 10.2 Difficoltà

La difficoltà è strutturale e si misura su quattro dimensioni: numero di regole coinvolte, livelli di composizione, forma algebrica (polinomi, frazioni, radicali, potenze frazionarie/negative) e autonomia richiesta (regola suggerita o scelta autonoma). I contenuti hanno un campo `difficulty` (1–3) e un `targetSeconds` indicativo per il bonus di punteggio.

### 10.3 Aiuti e feedback

- **Indizi:** tre per meccanismo, progressivi e facoltativi; l'apertura è sempre scelta del giocatore.
- **Feedback:** positivo più ricco del negativo; messaggio testuale sempre presente; nessuna diagnosi inventata; il feedback specifico `(fg)′ = f′g′` vale solo per i meccanismi che nominano la regola del prodotto.
- **Taccuino e iscrizioni:** il taccuino raccoglie regole, pagine trovate, lezione della tangente e impostazioni; le iscrizioni del Visir mostrano la trappola e la correzione.
- **Valutazione:** distinguere accuratezza (risposte corrette), autonomia (risposte corrette senza aiuti) e padronanza (trasferimento a esercizi strutturalmente diversi). Il punteggio di gioco non è presentato come misura diretta dell'apprendimento.

### 10.4 Dashboard e statistiche (future)

La dashboard docente, quando ci sarà, mostrerà: completamento della campagna, tempo per capitolo, risposte corrette al primo tentativo, indizi usati, distribuzione delle categorie di errore, confronto fra capitoli; per il singolo: stanze completate, tentativi, accuratezza, autonomia, tempo, andamento per argomento, errori riconosciuti. È uno strumento didattico, non un sistema di valutazione automatica.

---

## 11. Testing e qualità

- **Locale:** `npm run test:local` (`make test-veloce`): API/SymPy, unitari e E2E smoke desktop. I test API e unitari restano completi.
- **CI:** `.github/workflows/ci.yml` esegue lint, build, API, unitari ed E2E su desktop e portrait a ogni push e pull request.
- **E2E:** `tests/e2e/game.spec.ts` usa il backend SymPy reale; `playwright.config.ts` imposta `reducedMotion: "reduce"` per tenere veloci i test, con un gruppo «effetti» che prova animazioni accese. Copre errori, sintassi, indizi, completamento, ripresa, reset totale, tastiera, verifica SymPy, passaggio fra capitoli, prologo, arrivo, tangente, lingua inglese, mappa, duello, tesoro, Camera e mobile.
- **Unitari:** `tests/` (contenuti e progressione, verifica di prova, tastiera, storia, i18n, duello, fighter, redirect delle vecchie demo).
- **Backend:** `server/tests/` controlla parser, equivalenza, API e ogni derivata della campagna e di `content/fighter.json`.
- **Gate dei testi:** `tests/story.test.ts` per la storia italiana, `tests/i18n.test.ts` e `npm run i18n:gate` per italiano/inglese.
- **Criteri di accettazione:** forma espansa e forma equivalente non semplificata accettate, risposta errata rifiutata, sintassi non valida segnalata senza bloccare, indizio registrato, ripresa dopo reload, apertura dell'uscita e passaggio al capitolo successivo, sia col backend sia con la verifica di prova; layout desktop e portrait; target ≥ 44 px; `prefers-reduced-motion`.
- **Verifica manuale:** giudizio su disegno e animazioni e controllo della build statica (`data-verify="locale"`).

---

## 12. Roadmap e decisioni aperte

### 12.1 Fatto (stato al 21 dicembre 2026)

- Un solo gioco 2D con nove capitoli illustrati, due stanze extra, prologo, arrivo, passaggi, finale, duello e audio.
- Backend FastAPI/SymPy con parser a whitelist, verifica simbolica, feedback sul prodotto, controllo della campagna all'avvio, verifica di prova statica.
- Italiano e inglese, tastiera matematica/sistema, accessibilità desktop e portrait, reset totale e reset narrativo.
- Deploy su GitHub Pages con CI completa e anteprima di ramo in `/anteprima/`.
- Derivator (`fighter/`) e duello col Visir nella campagna.
- Vecchie demo archiviate nel tag `archivio-demo-1-2-4`.

### 12.2 Prossimi passi

1. **Pannello docente** a `/docente/`: OAuth Google, sessioni, set di derivate, configurazione, monitoraggio, export; richiede backend ospitato online.
2. **Backend online** per la verifica SymPy anche nella versione pubblicata (superamento del limite della verifica di prova statica).
3. **Meccanismi segreti e stanze extra:** attivazione per sessione, porte dalle sale principali, bottino del ladro e finale graduato sul bottino.
4. **Rimozione della cesura demo** (`DEMO_ENDS_AFTER_DUEL = false`) per riaprire la campagna completa nella versione pubblicata.
5. **Rifiniture:** clessidra nell'HUD (risorsa narrativa), ulteriori sale/asset se richiesti, bilanciamento e playtest.
6. **Derivator:** roadmap in `docs/design/deriv-fighter-roadmap.md` (interfaccia mobile, combo visibili, riepilogo, pose, sblocchi).

### 12.3 Fuori scope per ora

Account e classi oltre al pannello docente, ampliamento del perimetro senza richiesta esplicita.

### 12.4 Decisioni ancora aperte

- ordine e presenza di logaritmi, esponenziali e trigonometria secondo il programma della classe (oggi la sequenza è quella di `campaign.md`, con possibilità di riordinare per sessione);
- durata e bilanciamento da misurare con playtest;
- approfondimenti dei meccanismi segreti (derivate seconde, parametri, funzioni a tratti: oggi la verifica ammette solo la derivata prima in `x`);
- nome del Custode e dettagli dei ritratti;
- scelte di privacy, retention e podio per il pannello docente;
- formato dell'export e tecnologia del monitoraggio live.

---

## 13. Crediti, fonti e licenze

- Codice del progetto: licenza MIT (`LICENSE`).
- Asset di gioco: `game/CREDITS.md` (Kenney CC0, Openclipart CC0, CC BY-SA di Bluce e Cronholm144, pubblico dominio per Dulac e al-Jazari, CC BY 4.0 per l'arancio di Vespolate, OFL per i font, musica del progetto su Pixabay e brano del duello CC BY 3.0).
- Asset di Derivator: `fighter/CREDITS.md`.
- Fonti narrative e di progetto: `docs/design/fonti/` (canovaccio del 2 dicembre 2026, progetto del ladro del 7 dicembre 2026, letture, osservatorio, specifica di Derivator).
- Versioni precedenti del documento: `old/Il_Palazzo_delle_Derivate_GDD_v1.1.md` e `old/Il_Palazzo_delle_Derivate_GDD_v1-1.pdf`; vecchio README in `old/README.md`.

---

## Principio guida

> Le Mille e Una Derivata deve portare lo studente dal saper applicare le regole al saper riconoscere, scegliere e utilizzare autonomamente gli strumenti del calcolo differenziale.
