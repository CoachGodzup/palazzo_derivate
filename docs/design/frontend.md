# Frontend

> **Nota del 30 novembre 2026.** Le demo sono state riunite nel gioco (`game/`, perimetro in `docs/GIOCO.md`), che continua la demo-3. Demo-1 e demo-2 sono archiviate nel tag git `archivio-demo-1-2-4`: i riferimenti a loro qui sotto descrivono quell'archivio. Dove il testo parla di demo-3, `demo-3/rooms.json` o `demo-3/…`, oggi valgono il gioco, `content/campaign.json` e `game/…`.

Decisioni su composizione HTML/TypeScript, Phaser, MathLive e accessibilità. La verifica resta sul server; il client non conosce le soluzioni.

## Struttura del codice

Decisione del 23 dicembre 2026: `game/main.ts` conteneva tutto il gioco (oltre
1700 righe) ed è diviso per responsabilità. Tre livelli, dal più stabile al più
mutevole:

1. **Regole e dati** (`campaign/`, `progress/`, `network/`, `verification/`): capitoli
   e percorso, progressi e punteggio, rete, verifica. Non toccano la pagina e si
   provano con test unitari; ESLint vieta loro di importare il resto.
2. **Pagina** (`ui/`): un modulo per parte visibile. `mountX` collega gli eventi
   una volta sola, `renderX` ridisegna dallo stato; le conseguenze delle azioni
   escono come funzioni ricevute da chi monta.
3. **Flusso** (`flow/`): cosa succede dopo una soluzione, a sala completata, dopo
   il duello. `main.ts` compone i pezzi e avvia.

Lo stato della pagina sta in un solo oggetto, `Game` (`game/game.ts`), passato ai
moduli: niente variabili globali condivise. Niente framework: ogni sala è una
pagina, e ciò che si ridisegna è poco.

**Stile.** Il foglio unico da 1900 righe è diviso allo stesso modo: ogni parte
della pagina ha il suo CSS accanto al modulo, con le sue regole responsive in
fondo. L'ordine dei fogli conta (a parità di specificità vince l'ultimo) e sta
tutto in `game/styles/index.css`.

## Tastiera matematica

Stato: **implementato** in `shared/keyboard.ts` (30 novembre 2026). Sostituisce la tastiera virtuale di MathLive, che restava sovrapposta al dialogo come pannello fisso: su smartphone copriva risposta e pulsante «Verifica», portava tab inutili (simboli, lettere, greco) e aveva uno stile proprio, piatto, diverso dal gioco.

**Due modalità**, scelte con l'interruttore «Matematica / Sistema» accanto a «La tua derivata» e ricordate in `localStorage` (`palazzo-tastiera`). Al primo avvio: «Matematica» sui dispositivi touch (`pointer: coarse`), «Sistema» con mouse e tastiera fisica.

1. **Matematica.** Un tastierino HTML dentro il dialogo, subito sotto la risposta e sopra «Verifica e attiva»: niente sovrapposizioni. Quattro righe da sette tasti, cifre a destra come in un tastierino numerico:

   |     |     |     |     |     |     |     |
   | --- | --- | --- | --- | --- | --- | --- |
   | sen | cos | tan | ln  | 7   | 8   | 9   |
   | eˣ  | √   | a/b | □ⁿ  | 4   | 5   | 6   |
   | x   | x²  | (   | )   | 1   | 2   | 3   |
   | +   | −   | ·   | ←   | →   | 0   | ⌫   |

   Ci sono solo le funzioni usate dalla campagna (`log`, `exp`, `π` e la `e` isolata sono stati tolti: `eˣ` inserisce `e^{x}`). `□ⁿ` porta in esponente ciò che precede il cursore (comando MathLive `moveToSuperscript`), quindi serve anche per `(x²+1)²`; `x²` inserisce direttamente il quadrato, il caso più frequente. Le frecce servono a uscire da esponenti, radici e denominatori su touch. I tasti eseguono `insert` o `executeCommand` sul `math-field`; il `pointerdown` è annullato così il focus resta nel campo. Il campo interno di MathLive ha `inputmode="none"`: su touch la tastiera di sistema non si apre.

2. **Sistema.** Il tastierino sparisce; il campo riceve `inputmode="text"` e su touch si apre la tastiera del dispositivo. Sotto la risposta restano quattro scorciatoie per ciò che è scomodo da digitare: `□ⁿ`, `√`, `a/b`, `→` (sulle tastiere dei telefoni manca la freccia per uscire da un esponente). Su desktop un promemoria ricorda `^`, `sqrt` e `/`.

**Stile.** Tasti a fumetto come il resto dell'interfaccia: bordo `--theme-ink` da 3 px con fondo da 6 px che si schiaccia alla pressione, angoli da 12 px, Atkinson Hyperlegible Next. Colori per gruppo: cifre e operatori su `--theme-paper-light` (operatori nel font KaTeX delle formule, come `f′(x) =`), funzioni su `--theme-paper` con testo `--theme-accent-deep`, azioni (`□ⁿ`, frecce, cancella) su `--theme-sand`. L'interruttore è una pillola con la voce attiva in `--theme-accent`.

**Layout.** I tasti misurano almeno 44 px da 390 px di larghezza in su (sotto, fino a 320 px, scendono a circa 40 px). Per guadagnare spazio il dialogo supera il `max-width` predefinito del browser (`calc(100vw - 20px)`) e su smartphone il tastierino invade di 3 px il margine interno. All'apertura di un enigma il dialogo scorre quanto basta perché «Verifica e attiva» sia visibile: su uno schermo da 360×640 restano a vista funzione, risposta, tastierino e verifica. Con l'enigma già risolto tastierino e scorciatoie sono attenuati e non rispondono.

**Nomi scritti a mano** (24 dicembre 2026). Il campo riconosce `sin` e `sen`, `tan` e `tg`, `arctan` e `arctg`. `sen` resta scritto così; `tg` e `arctg` diventano `tan` e `arctan` mentre si scrive, quindi alla verifica arriva sempre un nome che conosce. Il tasto `\` non fa nulla: aprirebbe la modalità LaTeX di MathLive, e ciò che si scrive lì resta nel campo anche riaprendo l'enigma. Vale anche per Derivator (`prepareMathField` in `shared/keyboard.ts`).

**Virgola decimale** (24 dicembre 2026). In italiano `2,5x` vale `2.5x`: `readAnswer` in `shared/keyboard.ts` cambia in punto la virgola fra due cifre prima della verifica, e MathLive la disegna senza spazio. Il punto resta accettato. In inglese la virgola separa le migliaia e non è supportata.

La tastiera fisica funziona sempre e il valore inviato è `getValue("ascii-math")`, a parte la virgola decimale. I font matematici arrivano solo da `mathlive/fonts.css`: `--ML__static-fonts` in `game/styles/document.css`, caricato prima di MathLive in `main.ts`, evita che MathLive li cerchi in una cartella che Vite non serve (prima finiva in un errore in console). Il menu contestuale e il pulsante della tastiera virtuale del campo MathLive sono nascosti (`::part(menu-toggle)`, `::part(virtual-keyboard-toggle)`).

Vincoli invariati: MathLive resta un elemento HTML dentro il `dialog`, il focus resta nativo e il layout non introduce overflow sul portrait.

## Modello HTML degli input nelle demo statiche

Stato: **implementato** in demo-2 e demo-3, allineato alla demo-1.

- Il dialogo enigma mostra la funzione da derivare in un `<math-field id="function-field" read-only>`, alimentato con `functionLatex` dei contenuti: stessa resa tipografica della demo-1, nessun testo semplice.
- Se la funzione è più larga della riga (telefoni stretti), `fitFormula` in `game/ui/formula.ts` la rimpicciolisce quanto basta, fino al 65%; le altre restano alla dimensione normale. Oltre quel limite la riga scorre di lato.
- La risposta resta un secondo `<math-field id="answer-field">` con `virtual-keyboard-policy="auto"`; il valore inviato alla verifica locale è sempre `getValue("ascii-math")`.
- La tastiera delle derivate è una sola per le demo statiche (`demo-2/keyboard.ts`, importata da `demo-3/keyboard.ts`) e replica tasti e disposizione di `client/ui/keyboard.ts`: stesse funzioni (`sin`, `cos`, `tan`, `ln`, `log`, `exp`), costanti (`e`, `π`), potenza rapida e tastierino numerico. `tests/static-keyboard.test.ts` impedisce nuove divergenze.
- Dal 30 novembre 2026 la tastiera è un tastierino HTML del gioco (sezione «Tastiera matematica» sopra), non più la tastiera virtuale MathLive.
- I campi secondari restano disattivati: la funzione è in sola lettura e, quando la stanza o il meccanismo è risolto, risposta e pulsante di verifica sono disabilitati.
- Il tema copre anche gli input. Demo-2 (Retro 82, `demo-2/theme.css`): bordo arancione sul focus, fondo `--r82-bg-darker`. Demo-3 (fiaba solare, `demo-3/theme.css`): campo chiaro con bordo rosso scuro e alone turchese sul focus, tastiera color sabbia. In entrambe la selezione resta leggibile.

## Lingue: italiano e inglese

Stato: **implementato** dal 9 dicembre 2026 per italiano (lingua d'origine) e inglese, in un solo gioco con selettore.

- `shared/i18n.ts` è il modulo delle lingue: `t(chiave, parametri)`, `plural`, `quote` (virgolette «…» in italiano, “…” in inglese), `formatNumber` (virgola in italiano, punto in inglese), `numberWord`, `applyStaticTranslations` e `localizeCampaign`.
- **Interfaccia e racconto** stanno nei cataloghi `content/locales/it.json` ed `en.json`, con le stesse chiavi: interfaccia (`hud`, `puzzle`, `rules`, `map`, `completion`, …), nomi di chi parla (`speakers`), tastierino (`keyboard`), messaggi della verifica di prova (`localVerify`) e del backend (`feedback`), lezione della tangente (`tangent`) e racconto di Sherazade (`story`: prologo, arrivo, alt delle tavole dei passaggi, finale). Gli elementi di `index.html` portano `data-i18n` (testo) o `data-i18n-<attributo>` (`aria-label`, `title`, `content`); il testo italiano resta nell'HTML come primo paint e fallback senza JavaScript.
- **Capitoli e meccanismi** restano in `content/campaign.json`, in italiano, sorgente unica anche per il backend. L'inglese ne traduce solo i testi in `content/locales/campaign/en.json`, per id di capitolo e di meccanismo (`name`, `hour`, `intro`, `outro`, `page`, `pageFix`, `lines[].text`, `copy.*`, e per i meccanismi `name`, `prompt`, `rule`, `hints`). `localizeCampaign` li sovrappone campo per campo; struttura, formule, derivate, `who`/`when` delle battute restano quelli di `campaign.json`. Un campo non tradotto resta in italiano.
- **Scelta della lingua:** `?lang=it|en`, poi la scelta salvata in `localStorage` (`palazzo-derivate:lingua`), poi la lingua del browser, altrimenti l'italiano. Un `?lang=` viene salvato, così vale anche passando di capitolo in capitolo. Il selettore IT/EN sta nell'angolo del benvenuto e nel taccuino, e un pulsante rotondo nella barra in alto (`#lang-button`, mostra il codice della lingua a cui si passa) cambia lingua con un clic. Sotto i 600 px la barra tiene ⌂ e ? e raccoglie suoni, lingua e ricomincia in un menu a hamburger (`#menu-button`, `aria-expanded`; si chiude con Esc, un clic fuori o dopo una scelta) (fieldset «Lingua · Language», sotto i suoni); cambiare lingua salva la scelta e ricarica la pagina nello stesso capitolo. Il progresso non dipende dalla lingua.
- Il client invia `lang` con la risposta; il backend (`server/app/i18n.py`) riconosce da solo ogni `content/locales/*.json` e risponde con il `feedback` di quella lingua.
- **Nomi in inglese:** Sherazade diventa Scheherazade, il Custode the Keeper, il Visir the Vizier, la Voce del Palazzo the Voice of the Palace; il titolo è _The Thousand and One Derivatives_. Le regole: power, sum, product, quotient, chain rule.
- **Resta in italiano:** la barra dell'anteprima (`preview.ts`, strumento per chi rivede le sale) e il documento di progetto della storia, che è la fonte delle battute italiane.
- **Aggiungere una lingua:** copiare `en.json` e `campaign/en.json` con il nuovo codice, aggiungere il codice a `LANGS` in `i18n.ts` e ai cataloghi importati, e un pulsante nei due selettori di `index.html`. `tests/i18n.test.ts` controlla chiavi, segnaposto e copertura della campagna.

## Tema colori e leggibilità della selezione

Stato: **implementato** per la demo-2 in `demo-2/theme.css`.

- La demo-2 usa la palette **Retro 82** descritta in `docs/design/style.md`: sfondo `#05182e`, testo `#f6dcac`, accento arancione `#faa968`. Il file è autosufficiente e importabile da altre pagine: definisce i token `--r82-*`, rimappa le variabili storiche del progetto (`--gold`, `--teal`, `--muted`, `--line`) e configura MathLive.
- MathLive non distribuisce temi pronti: l'aspetto si controlla con le sue variabili CSS (`--keyboard-*`, `--keycap-*`, `--selection-*`, `--caret-color`). Il tema assegna alla tastiera virtuale fondo `--r82-bg-dark`, tasti `--r82-bg-light` e tasto premuto arancione `--r82-accent` con testo `--r82-bg-darker`, così nessun tasto resta bianco su bianco.
- La selezione nel campo matematico usa il blu profondo Retro 82 (`#134e5a`) con testo crema; la selezione HTML condivisa segue la stessa regola. In precedenza il fondo di selezione predefinito era quasi bianco e il testo del campo chiaro, rendendo il testo evidenziato illeggibile.
- Le regole di contrasto valgono anche per hint, feedback, pulsanti e toast: verde/ciano Retro 82 per il successo, rosso per l'errore, arancio per i richiami.

## Carosello dei meccanismi su mobile

Dal 2026-12-09: quando una stanza ha più di quattro meccanismi (la Camera del
Tempo ne ha sette), sotto gli 820 px di larghezza la fila dei pulsanti diventa un
carosello orizzontale con scorrimento a scatti (`scroll-snap`), due pulsanti alla
volta, e due frecce da 44 px ai lati, disattivate ai capi e nascoste se non c'è
da scorrere. All'ingresso il carosello si porta sul primo meccanismo ancora da
riattivare. Le stanze con quattro meccanismi restano a griglia 2 × 2. Codice:
`#device-track` in `game/index.html`, `renderDevices` e `mountCarousel` in
`game/ui/devices.ts`.

## Reset totale dall'HUD

Stato: **implementato** il 21 dicembre 2026. Accanto a «Ricomincia la stanza» (↻, che azzera solo il capitolo corrente) c'è «Ricomincia dall'inizio» (⟲, `#restart-button`): apre la stessa finestra di conferma con testi dedicati e, alla conferma, `resetEverything()` in `game/flow/travel.ts` chiama `localStorage.clear()` e `sessionStorage.clear()`, poi ricarica `window.location.pathname` senza query né frammento. Serve a chi apre il gioco su un browser con progressi vecchi e lo trova «a metà»: un clic riporta tutto allo stato iniziale. Cancella anche lingua, audio, impostazione della tastiera, sessione docente e contatore dei giri: è una scelta esplicita, segnalata nel testo di conferma. «Ricomincia dalla prima pagina» dell'ultima tavola resta il reset narrativo, che conserva le preferenze. I test E2E coprono il pulsante su desktop e portrait (`tests/e2e/game.spec.ts`).

## HUD e drappo su smartphone

Dal 2026-12-09: il drappo del titolo e i quattro pulsanti rotondi (mappa,
regole, suoni, ricomincia) non devono mai sbordare dal bordo dello schermo.
Sopra i 440 px restano sulla riga del punteggio con pulsanti da 48 px; fino a
440 px scendono a 44 px con spaziatura ridotta, la misura minima dei target
touch. Sotto i 370 px le stelle decorative spariscono e lasciano tutto lo
spazio al punteggio. Prima la soglia era a 400 px: fra 401 e 414 px (Pixel 7,
Galaxy S20) e fra 341 e 351 px l'HUD era più largo del contenitore e l'ultimo
pulsante finiva tagliato. Codice: `.hud`, `.hud-actions` e le due media query
in `game/ui/hud.css`.
