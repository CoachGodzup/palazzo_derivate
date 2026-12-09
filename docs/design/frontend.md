# Frontend

> **Nota del 30 novembre 2026.** Le demo sono state riunite nel gioco (`game/`, perimetro in `docs/GIOCO.md`), che continua la demo-3. Demo-1 e demo-2 sono archiviate nel tag git `archivio-demo-1-2-4`: i riferimenti a loro qui sotto descrivono quell'archivio. Dove il testo parla di demo-3, `demo-3/rooms.json` o `demo-3/…`, oggi valgono il gioco, `content/campaign.json` e `game/…`.

Decisioni su composizione HTML/TypeScript, Phaser, MathLive e accessibilità. La verifica resta sul server; il client non conosce le soluzioni.

## Tastiera matematica

Stato: **implementato** in `game/keyboard.ts` (30 novembre 2026). Sostituisce la tastiera virtuale di MathLive, che restava sovrapposta al dialogo come pannello fisso: su smartphone copriva risposta e pulsante «Verifica», portava tab inutili (simboli, lettere, greco) e aveva uno stile proprio, piatto, diverso dal gioco.

**Due modalità**, scelte con l'interruttore «Matematica / Sistema» accanto a «La tua derivata» e ricordate in `localStorage` (`palazzo-tastiera`). Al primo avvio: «Matematica» sui dispositivi touch (`pointer: coarse`), «Sistema» con mouse e tastiera fisica.

1. **Matematica.** Un tastierino HTML dentro il dialogo, subito sotto la risposta e sopra «Verifica e attiva»: niente sovrapposizioni. Quattro righe da sette tasti, cifre a destra come in un tastierino numerico:

   |     |     |     |     |     |     |     |
   | --- | --- | --- | --- | --- | --- | --- |
   | sin | cos | tan | ln  | 7   | 8   | 9   |
   | eˣ  | √   | a/b | □ⁿ  | 4   | 5   | 6   |
   | x   | x²  | (   | )   | 1   | 2   | 3   |
   | +   | −   | ·   | ←   | →   | 0   | ⌫   |

   Ci sono solo le funzioni usate dalla campagna (`log`, `exp`, `π` e la `e` isolata sono stati tolti: `eˣ` inserisce `e^{x}`). `□ⁿ` porta in esponente ciò che precede il cursore (comando MathLive `moveToSuperscript`), quindi serve anche per `(x²+1)²`; `x²` inserisce direttamente il quadrato, il caso più frequente. Le frecce servono a uscire da esponenti, radici e denominatori su touch. I tasti eseguono `insert` o `executeCommand` sul `math-field`; il `pointerdown` è annullato così il focus resta nel campo. Il campo interno di MathLive ha `inputmode="none"`: su touch la tastiera di sistema non si apre.

2. **Sistema.** Il tastierino sparisce; il campo riceve `inputmode="text"` e su touch si apre la tastiera del dispositivo. Sotto la risposta restano quattro scorciatoie per ciò che è scomodo da digitare: `□ⁿ`, `√`, `a/b`, `→` (sulle tastiere dei telefoni manca la freccia per uscire da un esponente). Su desktop un promemoria ricorda `^`, `sqrt` e `/`.

**Stile.** Tasti a fumetto come il resto dell'interfaccia: bordo `--theme-ink` da 3 px con fondo da 6 px che si schiaccia alla pressione, angoli da 12 px, Atkinson Hyperlegible Next. Colori per gruppo: cifre e operatori su `--theme-paper-light` (operatori nel font KaTeX delle formule, come `f′(x) =`), funzioni su `--theme-paper` con testo `--theme-accent-deep`, azioni (`□ⁿ`, frecce, cancella) su `--theme-sand`. L'interruttore è una pillola con la voce attiva in `--theme-accent`.

**Layout.** I tasti misurano almeno 44 px da 390 px di larghezza in su (sotto, fino a 320 px, scendono a circa 40 px). Per guadagnare spazio il dialogo supera il `max-width` predefinito del browser (`calc(100vw - 20px)`) e su smartphone il tastierino invade di 3 px il margine interno. All'apertura di un enigma il dialogo scorre quanto basta perché «Verifica e attiva» sia visibile: su uno schermo da 360×640 restano a vista funzione, risposta, tastierino e verifica. Con l'enigma già risolto tastierino e scorciatoie sono attenuati e non rispondono.

La tastiera fisica funziona sempre e il valore inviato resta `getValue("ascii-math")`. I font matematici arrivano solo da `mathlive/fonts.css`: `--ML__static-fonts` in `style.css`, caricato prima di MathLive in `main.ts`, evita che MathLive li cerchi in una cartella che Vite non serve (prima finiva in un errore in console). Il menu contestuale e il pulsante della tastiera virtuale del campo MathLive sono nascosti (`::part(menu-toggle)`, `::part(virtual-keyboard-toggle)`).

Vincoli invariati: MathLive resta un elemento HTML dentro il `dialog`, il focus resta nativo e il layout non introduce overflow sul portrait.

## Modello HTML degli input nelle demo statiche

Stato: **implementato** in demo-2 e demo-3, allineato alla demo-1.

- Il dialogo enigma mostra la funzione da derivare in un `<math-field id="function-field" read-only>`, alimentato con `functionLatex` dei contenuti: stessa resa tipografica della demo-1, nessun testo semplice.
- La risposta resta un secondo `<math-field id="answer-field">` con `virtual-keyboard-policy="auto"`; il valore inviato alla verifica locale è sempre `getValue("ascii-math")`.
- La tastiera delle derivate è una sola per le demo statiche (`demo-2/keyboard.ts`, importata da `demo-3/keyboard.ts`) e replica tasti e disposizione di `client/ui/keyboard.ts`: stesse funzioni (`sin`, `cos`, `tan`, `ln`, `log`, `exp`), costanti (`e`, `π`), potenza rapida e tastierino numerico. `tests/static-keyboard.test.ts` impedisce nuove divergenze.
- Dal 30 novembre 2026 la tastiera è un tastierino HTML del gioco (sezione «Tastiera matematica» sopra), non più la tastiera virtuale MathLive.
- I campi secondari restano disattivati: la funzione è in sola lettura e, quando la stanza o il meccanismo è risolto, risposta e pulsante di verifica sono disabilitati.
- Il tema copre anche gli input. Demo-2 (Retro 82, `demo-2/theme.css`): bordo arancione sul focus, fondo `--r82-bg-darker`. Demo-3 (fiaba solare, `demo-3/theme.css`): campo chiaro con bordo rosso scuro e alone turchese sul focus, tastiera color sabbia. In entrambe la selezione resta leggibile.

## Internazionalizzazione

Stato: **implementato** per l'italiano, con altre lingue previste.

- Tutte le scritte del gioco vivono in `content/locales/it.json`: testi dell'interfaccia, dialoghi, etichette della scena, tastiera matematica, messaggi di verifica e testi degli enigmi. `content/demo.json` conserva soltanto id, meccanismi, funzioni, derivate attese, tempi e difficoltà.
- `client/i18n.ts` carica i cataloghi presenti in `content/locales/*.json`, espone `t(chiave, parametri)` e applica i testi agli elementi HTML annotati con `data-i18n`, `data-i18n-html` e `data-i18n-<attributo>` (per esempio `data-i18n-aria-label`).
- La lingua si sceglie nell'ordine `?lang=`, preferenza salvata in `localStorage` (`palazzo-lang`), lingua del browser, italiano. Una lingua senza catalogo ricade sull'italiano.
- Il backend riceve `lang` su `/api/demo` e sulla verifica, carica lo stesso catalogo e restituisce i messaggi già tradotti; le chiavi dei messaggi stanno nella sezione `feedback`. Il client invia `lang` insieme alla risposta matematica.
- Per aggiungere una lingua basta copiare `it.json`, tradurre i valori e salvarlo come `content/locales/<codice>.json`: client, server e build statica la riconoscono senza modifiche al codice. Finché una traduzione non esiste, resta attivo l'italiano.
- La build statica (`vite.config.ts`) compone `demo.json` pubblico unendo la struttura di `content/demo.json` e i testi del catalogo predefinito, senza esporre `function_sympy` o `derivative_sympy`.
- I testi italiani presenti in `index.html` sono solo un fallback di primo paint e senza JavaScript: a runtime il catalogo è la sorgente effettiva.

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
`#device-track` in `game/index.html`, `renderDeviceRow` e `bindCarousel` in
`game/main.ts`.

## HUD e drappo su smartphone

Dal 2026-12-09: il drappo del titolo e i quattro pulsanti rotondi (mappa,
regole, suoni, ricomincia) non devono mai sbordare dal bordo dello schermo.
Sopra i 440 px restano sulla riga del punteggio con pulsanti da 48 px; fino a
440 px scendono a 44 px con spaziatura ridotta, la misura minima dei target
touch. Sotto i 370 px le stelle decorative spariscono e lasciano tutto lo
spazio al punteggio. Prima la soglia era a 400 px: fra 401 e 414 px (Pixel 7,
Galaxy S20) e fra 341 e 351 px l'HUD era più largo del contenitore e l'ultimo
pulsante finiva tagliato. Codice: `.hud`, `.hud-actions` e le due media query
in `game/style.css`.
