# Campagna: sale, ore ed esercizi

Questo documento descrive in che ordine si attraversano le sale del palazzo, a che ora del racconto, con quali esercizi, e come si passa dal gioco attuale a questo ordine.

Deciso il **5 dicembre 2026**, integrando il canovaccio del 2 dicembre (`docs/design/fonti/canovaccio-2026-12-02.md`, sezioni 7 e 12). Sostituisce la tabella della sezione 4 e l'elenco della sezione 7 del GDD v1.1. Storia e testi sono in `narrative.md`.

Stato (6 dicembre 2026): **nel gioco** i passi 1, 2 e 6 del piano (sezione 6) e, del passo 4, il cielo dell'osservatorio. La lezione della tangente (3) è nel gioco (`game/tangent.ts`). Restano il cielo del tramonto negli specchi e il nome e l'icona del terzo specchio (4), l'illustrazione delle sale del Vento e delle Campane (5). La cornice è completa: prologo alla prima entrata nella corte, passaggi illustrati e finale (`narrative.md`, sezioni 5, 6 e 6.1).

## 1. Le otto sale

L'ordine è quello del canovaccio. Ogni sala resta una stanza con quattro meccanismi, più un meccanismo segreto; i primi tre si risolvono in ordine libero, il quarto (`exit`) si sblocca dopo gli altri.

| #   | Sala                              | Slug           | Ora              | Tema CSS       | Fenomeno                       | Matematica                                                         | Scena oggi                                                        |
| --- | --------------------------------- | -------------- | ---------------- | -------------- | ------------------------------ | ------------------------------------------------------------------ | ----------------------------------------------------------------- |
| 0   | La Corte delle Meridiane          | `corte`        | Alba             | `fiaba-solare` | ombre, pendenza                | idea di derivata (tangente, rapporto incrementale), potenze, somme | illustrata (`court`)                                              |
| 1   | Il cortile delle fontane          | `fontane`      | Mattina          | `fiaba-solare` | flusso dell'acqua              | polinomi, potenze negative e frazionarie, radicali                 | illustrata (`fountains`)                                          |
| 2   | Il bazar degli alchimisti         | `bazar`        | Mezzogiorno      | `officina`     | miscele e separazioni          | regola del prodotto e del quoziente                                | segnaposto (`bazaar.ts` usa la schermata semplice), da illustrare |
| 3   | La torre degli ingranaggi         | `torre`        | Primo pomeriggio | `officina`     | una ruota ne trascina un'altra | regola della catena; prodotto e catena                             | illustrata (`tower`)                                              |
| 4   | La galleria degli specchi         | `specchi`      | Tramonto         | `tramonto`     | riflesso dentro un riflesso    | composizioni su più livelli, quoziente e catena                    | illustrata (`mirrors`), da riambientare al tramonto               |
| 5   | Le sale del Vento e delle Campane | `campane`      | Notte            | `notte`        | soffi e oscillazioni           | esponenziali, logaritmi, seno e coseno (con la catena in ripasso)  | **nuova**: schermata semplice, poi da illustrare                  |
| 6   | L'osservatorio celeste            | `osservatorio` | Notte fonda      | `notte`        | moto degli astri               | esercizi misti, trigonometria                                      | illustrata (`observatory`), da riambientare a notte fonda         |
| 7   | La Camera del Tempo               | `camera`       | Fuori dal tempo  | `notte`        | tutto il palazzo insieme       | prova finale con tutte le regole                                   | illustrata (`time`)                                               |

Rispetto al gioco attuale: il bazar passa da tramonto a mezzogiorno, la torre da mezzogiorno al primo pomeriggio, gli specchi da notte fonda a tramonto, l'osservatorio da notte a notte fonda. Le sale del Vento e delle Campane sono nuove. La sala del tesoro esce dalla sequenza (sezione 3).

Il canovaccio parla di «Sala degli Ingranaggi» e «Galleria degli Specchi»: teniamo «torre degli ingranaggi», perché la sala è già disegnata come torre, e adottiamo «galleria degli specchi».

## 2. Criteri didattici

- **Una regola nuova per sala**, come nel GDD: concetto e potenze (0), polinomi e radicali (1), prodotto e quoziente (2), catena (3), composizioni (4), funzioni elementari (5), misti (6), prova finale (7).
- **Cambia un criterio del GDD (§4)**: prima le funzioni elementari arrivavano prima della catena. Ora la catena si impara su polinomi e radicali (torre e specchi), dove l'attenzione va tutta alla composizione; esponenziali, logaritmi e trigonometria arrivano dopo e applicano subito la catena come ripasso a spirale. Anche così ogni sala introduce una sola cosa nuova.
- **Gli ingranaggi spiegano la catena**: se una ruota gira tre volte più svelta della seconda, e la seconda due volte più svelta della terza, la prima gira sei volte più svelta della terza. Il fattore «dentro» è la ruota interna. È la metafora classica, e per questo la torre passa dalla regola del prodotto alla catena.
- **Prodotto e quoziente insieme al bazar**: mescolare e separare sostanze. Il quoziente perde una sala propria; si ripassa negli specchi, nell'osservatorio e nella Camera.
- **Nota curricolare**: se la classe ha studiato le derivate fondamentali (eˣ, ln x, sin x, cos x) prima delle regole, il docente potrà riordinare. Le sale 5 e 6 restano scambiabili; il resto dipende dalla catena alla sala 3.

## 3. La sala del tesoro diventa la prima stanza segreta

Il canovaccio prevede otto stanze segrete facoltative, che arricchiscono il mondo senza essere necessarie per il finale. La sala del tesoro dei quaranta ladroni, già illustrata, diventa la prima.

- Resta in `content/campaign.json` come stanza con `"secret": true`: fuori dalla sequenza dei capitoli, non conta per lo sblocco e non compare nella mappa.
- Si apre con `?stanza=tesoro` e dalla barra di `?anteprima`; il pannello docente deciderà come renderla raggiungibile.
- Contenuto: gli esercizi sul quoziente di oggi, invariati (sezione 4). È un approfondimento.
- Gli id diventano `s1-r1` … `s1-r4` e `s1-s1`.

## 4. Esercizi per sala

Proposta da validare con SymPy all'avvio del backend, come per tutta la campagna. «Da» indica da dove viene l'esercizio nel gioco attuale; «nuovo» è un esercizio da scrivere. Gli id seguono il numero della sala (`c<sala>-r<n>`, segreto `c<sala>-s1`). Nomi e tipi (`kind`) dei meccanismi delle sale già disegnate restano, salvo dove indicato.

### 0 — Corte delle Meridiane (invariata)

| Meccanismo                 | Funzione     | Regola                                         | Diff. |
| -------------------------- | ------------ | ---------------------------------------------- | ----- |
| `gnomon` Lo gnomone        | x²           | Potenza, con la lezione della tangente (sotto) | 1     |
| `step` Il passo dell'ombra | 4x + 1       | Pendenza costante                              | 1     |
| `sigil` Il sigillo solare  | x² + 2x      | Potenze e somme                                | 2     |
| `gate` La porta (uscita)   | 3x² − 5x + 4 | Potenze e somme                                | 2     |
| segreto                    | x³ − 3x      | Potenze e somme                                | 1     |

**La lezione della tangente.** La prima volta che si apre lo gnomone, prima del dialogo, il Custode mostra un pannello breve:

- il grafico dell'ombra f(x) = x², un punto P e un secondo punto a distanza h;
- un cursore (`<input type="range">`, usabile da tastiera) che avvicina h a zero: la secante diventa tangente, e accanto si legge il rapporto incrementale (f(x + h) − f(x)) / h con i suoi valori (3 → 2,5 → 2,1 → 2,01 …);
- il punto P si sposta su x = 1, 2, 3, e la pendenza della tangente cambia con lui.

Il pannello **non scrive la regola né il risultato**: il giocatore vede che la pendenza vale 2, 4, 6 e poi scrive da sé la derivata di x², con risposta libera. Un pulsante «Ho capito» porta al dialogo, e il pannello si può rivedere dal taccuino. Il grafico è un SVG disegnato in codice: è uno dei casi in cui un disegno è indispensabile (`style.md`, sezione 7). Con `prefers-reduced-motion` la secante salta di valore in valore senza animazione.

### 1 — Cortile delle fontane (invariato)

| Meccanismo                   | Funzione               | Regola                         | Diff. |
| ---------------------------- | ---------------------- | ------------------------------ | ----- |
| `dry` La fontana asciutta    | 5x⁴ − 3x² + 7x − 2     | Potenze e somme                | 1     |
| `channels` I canali ostruiti | 2x⁵ − 4x⁻² + 3         | Potenze negative               | 2     |
| `well` Il pozzo delle radici | 3√x + 2x^(3/2)         | Radicali                       | 2     |
| `grand` La grande fontana    | 2(x³ − 1) + 5√x − 4/x² | Potenze, radicali e frazioni   | 3     |
| segreto                      | x⁻³ + 5x^(1/3)         | Potenze negative e frazionarie | 3     |

### 2 — Bazar degli alchimisti

| Meccanismo                       | Funzione          | Regola               | Diff. | Da                    |
| -------------------------------- | ----------------- | -------------------- | ----- | --------------------- |
| `flask` L'ampolla che fermenta   | (x² + 3)(x³ − 1)  | Regola del prodotto  | 2     | torre, prima coppia   |
| `still` Il distillatore          | (x² + 1)√x        | Prodotto e radicali  | 2     | torre, ruota e radice |
| `essence` L'essenza che svanisce | (x + 1)/(x² + 1)  | Regola del quoziente | 2     | tesoro, segreto       |
| `compound` Il composto proibito  | (x³ − x)/(x² + 2) | Regola del quoziente | 3     | nuovo                 |
| segreto                          | (x² + 2x)(3x − 1) | Regola del prodotto  | 2     | torre, segreto        |

### 3 — Torre degli ingranaggi

| Meccanismo                      | Funzione           | Regola                    | Diff. | Da                         |
| ------------------------------- | ------------------ | ------------------------- | ----- | -------------------------- |
| `pair` La prima coppia          | (3x² + 1)⁵         | Regola della catena       | 2     | specchi, cinque facce      |
| `eccentric` La ruota eccentrica | 1/(x² + 1)³        | Catena e potenze negative | 2     | nuovo                      |
| `root` La ruota e la radice     | √(4x³ − 2x + 1)    | Catena e radicali         | 2     | specchi, specchio infranto |
| `great` Il grande meccanismo    | (x² + 1)³(2x − 1)² | Prodotto e catena         | 3     | nuovo                      |
| segreto                         | (x − 1)²(x + 2)³   | Prodotto e catena         | 3     | nuovo                      |

### 4 — Galleria degli specchi

| Meccanismo                          | Funzione           | Regola                | Diff. | Da                                                             |
| ----------------------------------- | ------------------ | --------------------- | ----- | -------------------------------------------------------------- |
| `facets` Lo specchio a cinque facce | ((x − 1)/(x + 1))⁵ | Quoziente e catena    | 3     | nuovo                                                          |
| `shattered` Lo specchio infranto    | 1/√(2x + 1)        | Catena e radicali     | 2     | nuovo                                                          |
| `sounds` → «Il riflesso doppio»     | x√(x² + 1)         | Prodotto e catena     | 2     | nuovo; nome e icona da cambiare (i suoni passano alle campane) |
| `echoes` La sala degli echi         | ((x² + 1)³ + 1)²   | Catena su più livelli | 3     | nuovo                                                          |
| segreto                             | x²/√(x² + 1)       | Quoziente e catena    | 3     | nuovo                                                          |

### 5 — Sale del Vento e delle Campane (nuova)

| Meccanismo             | Funzione             | Regola                           | Diff. | Da                          |
| ---------------------- | -------------------- | -------------------------------- | ----- | --------------------------- |
| `m1` La tenda sospesa  | 4eˣ − 3 ln x         | Esponenziali e logaritmi         | 1     | bazar, ampolla              |
| `m2` La campana muta   | 2 cos x − 4 sin x    | Seno e coseno                    | 1     | osservatorio, volta         |
| `m3` Il carillon       | sin(2x² + 3x)        | Catena e trigonometria           | 2     | specchi, galleria dei suoni |
| `m4` La grande campana | 3e^(2x) − ln(x² + 1) | Catena, esponenziali e logaritmi | 3     | specchi, sala degli echi    |
| segreto                | x ln x − x           | Prodotto e logaritmi             | 2     | bazar, segreto              |

Finché la sala non è illustrata usa la schermata semplice con i tipi `m1` … `m4`; quando sarà disegnata i tipi prenderanno nomi propri (proposta: `curtain`, `bell`, `chimes`, `greatbell`).

### 6 — Osservatorio celeste

| Meccanismo                   | Funzione           | Regola                                 | Diff. | Da                       |
| ---------------------------- | ------------------ | -------------------------------------- | ----- | ------------------------ |
| `vault` La volta stellata    | x² sin x           | Prodotto e trigonometria               | 2     | osservatorio, planetario |
| `orrery` Il planetario       | ln x / x           | Quoziente e logaritmi                  | 2     | bazar, essenza           |
| `orbits` Il moto degli astri | eˣ cos x           | Prodotto, esponenziali e trigonometria | 2     | invariato                |
| `telescope` Il cannocchiale  | e^(x² + 1) cos(3x) | Prodotto e catena                      | 3     | specchi, segreto         |
| segreto                      | (eˣ + 1)/(eˣ − 1)  | Quoziente ed esponenziali              | 3     | bazar, composto          |

### 7 — Camera del Tempo (invariata)

| Meccanismo                       | Funzione                 | Regola                | Diff. |
| -------------------------------- | ------------------------ | --------------------- | ----- |
| `firstgear` Il primo ingranaggio | x² e^(−x)                | Prodotto e catena     | 3     |
| `hourglass` La clessidra         | ln(x² + 1)/x             | Quoziente e catena    | 3     |
| `orbit` L'orbita spezzata        | cos²(x³ − 2x)            | Catena su più livelli | 3     |
| `final` L'enigma finale          | [(x² + 1)³ · sin(2x)]/eˣ | Tutte le regole       | 3     |
| segreto                          | e^(sin(x²))              | Catena su più livelli | 3     |

### Stanza segreta 1 — Sala del tesoro (invariata)

(x² + 3)/(x + 1), (2x³ − 1)/(3x² + 2), √x/(x² + 1), (x³ − 2x + 1)/(x² + 3x + 2); segreto (x + 1)/(x² + 1) va al bazar e viene sostituito da (x² − 1)/(x² + 1).

Indizi e testi degli esercizi spostati vanno riletti: molti nominano la sala o la metafora di partenza (per esempio «due ruote» nel prodotto del bazar).

## 5. Contenuti: cosa cambia in `campaign.json`

- `version`: da `gioco-1` a `gioco-2`. I progressi salvati ripartono, perché gli slug restano ma i capitoli cambiano contenuto.
- Capitolo, campi nuovi:
  - `page`: la pagina del quaderno (prima stava dentro `intro` o `outro`);
  - `lines`: battute dei personaggi, elenco di `{ "who": "custode" | "visir" | "voce", "when": "welcome" | "solved:<id meccanismo>" | "complete", "text": "…" }`;
  - `secret`: `true` per le stanze segrete (fuori sequenza e fuori dalla mappa).
- Campagna, campo nuovo `prologue`: le tre tavole della sezione 5 di `narrative.md`.
- Il backend legge gli stessi contenuti e controlla tutte le derivate all'avvio: i campi nuovi sono solo narrativi e non toccano la verifica.

## 6. Piano di lavoro

In quest'ordine, con build e test a ogni passo:

1. **Contenuti**: riordino dei capitoli, nuove ore e temi, esercizi della sezione 4 (con `derivativeSympy`, `functionLatex` e indizi), testi di `narrative.md` sezione 7, `version: gioco-2`, tesoro come stanza segreta. Il backend all'avvio conferma le derivate.
2. **Gioco**: stanze segrete fuori sequenza e fuori mappa; `page` e `lines` nel benvenuto e nel riepilogo (fumetto del Custode o del Visir, iscrizione della Voce); avviso della Voce dopo lo gnomone; prologo saltabile.
3. **Lezione della tangente** nella corte (sezione 4).
4. **Sale riambientate**: `sky(hour)` del bazar (mezzogiorno), della torre (primo pomeriggio), degli specchi (tramonto) e dell'osservatorio (notte fonda); nome e icona del terzo specchio.
5. **Sale del Vento e delle Campane**: oggi schermata semplice; l'illustrazione si fa a parte, con `asset-scout` e `room-builder`, e si mostra prima di procedere.
6. **Documentazione**: `docs/GIOCO.md` (tabella dei capitoli, campi dei contenuti), `style.md` sezione 9, `audio.md` (slug `campane`, niente più `tesoro` nella sequenza), test unitari ed E2E che nominano capitoli e ordine.

Musica: gli slug delle sale non cambiano, quindi un brano `bazar.mp3` resta legato al bazar anche se ora suona a mezzogiorno.
