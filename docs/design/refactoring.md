# Il refactoring della v0.13.0

Che cosa è cambiato nel codice a dicembre 2026, perché, e che cosa resta da fare. Per orientarsi nel codice di oggi basta la sezione «Architettura» del [README](../../README.md); qui c'è il ragionamento.

## Il punto di partenza

Il gioco funzionava, ma si leggeva male:

- `game/main.ts` aveva quasi 1700 righe: regole, rete, salvataggi, pagina e animazioni insieme;
- `game/style.css` ne aveva 1900, `game/duel.css` 1200;
- il duello stava quasi tutto in una funzione di 350 righe;
- gli stessi helper SVG erano copiati in più sale;
- ESLint e Prettier c'erano, ma con le regole di base: niente confini fra cartelle, niente controllo prima dei commit, niente misura della copertura.

L'obiettivo: **chi apre un file deve capire che cosa fa senza leggere gli altri**. I vincoli: nessun cambiamento per chi gioca durante gli spostamenti, e un server futuro da poter collegare senza riscrivere il gioco.

## Come è stato fatto

L'ordine conta più dei singoli passi.

1. **Togliere.** Via il prototipo Godot e i documenti superati: restano nella cronologia di git.
2. **Mettere le protezioni.** Regole ESLint più severe, hook e copertura sono arrivati prima di dividere `main.ts`, così gli errori degli spostamenti si vedevano subito.
3. **Dividere.** Un commit per area (`main.ts`, SVG, CSS, duello), ognuno senza novità per chi gioca.
4. **Aggiungere.** Test nuovi e piccole funzioni solo alla fine, in commit separati.

Per il duello si è giocata la stessa partita sulla versione vecchia e su quella nuova, confrontando HTML, stili calcolati e dati salvati.

| File                 | Prima      | Dopo                                           |
| -------------------- | ---------- | ---------------------------------------------- |
| `game/main.ts`       | 1696 righe | 84 righe, solo l'avvio                         |
| `game/style.css`     | 1900 righe | un foglio per parte della pagina               |
| `game/duel.ts` e CSS | due file   | `game/duel/`, il modulo più lungo ha 234 righe |

## Le scelte

### Regole separate dalla pagina

`campaign/`, `progress/`, `network/` e `verification/` non sanno che esiste una pagina. `ui/` disegna, `flow/` decide che cosa succede dopo. Così le regole si provano con test unitari veloci, senza browser.

Fra le cartelle principali le dipendenze vanno in un solo verso: `game` → `fighter` → `shared`. **Lo controlla ESLint, non la buona volontà**: un import sbagliato ferma il commit e la CI.

### Nessun framework

Il gioco è una scena SVG con pochi dialoghi HTML nativi, e ogni sala è una pagina a sé. Un framework avrebbe aggiunto peso e un secondo modo di fare le stesse cose. Il prezzo: l'aggiornamento della pagina è scritto a mano, quindi va tenuto confinato in `ui/`.

### Pronti per un server, senza fingerlo

Due interfacce separano il gioco da ciò che cambierà:

- `ProgressStore` (`game/progress/store.ts`): dove stanno i progressi. Oggi `localStorage`, domani anche il server.
- `AnswerVerifier` (`game/verification/verifier.ts`): chi controlla le risposte. SymPy se l'API risponde, altrimenti la verifica di prova.

La rete passa solo da `game/network/client.ts`. La cartella non si chiama `api/` per un motivo concreto: in sviluppo Vite inoltra al backend ogni indirizzo che comincia per `/api`, e il gioco non partiva.

### REST, non GraphQL

Gli endpoint sono pochi e ognuno restituisce una cosa precisa. GraphQL risolve un problema di letture molto diverse fra loro che qui non c'è. La decisione è in [`backend.md`](backend.md).

### ESLint severo, senza airbnb

La configurazione airbnb si ferma a ESLint 8. Si è passati da ESLint 9 a 10 e dalle regole `recommendedTypeChecked` di `typescript-eslint` a `strictTypeChecked`; al formato pensa Prettier. Il dettaglio più utile è `noUncheckedIndexedAccess`: leggere da un array può dare `undefined`, e il compilatore obbliga a pensarci.

### Un hook di git, non Husky

Il controllo prima del commit è uno script di poche righe in `.githooks/`, attivato da `npm install`. Fa la stessa cosa con due dipendenze in meno. Controlla e basta: non modifica i file di nascosto.

### L'ordine dei CSS in un solo file

I fogli sono accanto ai moduli, ma l'ordine sta in `game/styles/index.css`. Se dipendesse dagli import, riordinarli cambierebbe l'aspetto del gioco.

### Test diversi per rischi diversi

- **Unitari** per le regole, con soglie di copertura solo sulla logica. Una soglia su tutto spingerebbe a scrivere test inutili sulle scene.
- **End-to-end** con il backend SymPy vero, su desktop e telefono in parallelo.
- **Prestazioni** contando il lavoro per fotogramma, non i millisecondi: il tempo dipende dalla macchina, il conto no.
- **Difetti noti** come `xfail` stretti: il test fallisce quando qualcuno corregge il difetto, e ricorda di togliere il segno.

Strategia completa in [`testing.md`](testing.md).

## Che cosa è cambiato per chi gioca

Solo nei commit finali: «Indietro» e frecce nel libro e nei dialoghi, virgola decimale in italiano, `tg` e `arctg`, musica del libro che ricomincia, e la possibilità di proseguire sempre da una sala già completata.

## Che cosa resta

- **Le sale sono ancora file lunghi**: le Fontane hanno 1200 righe. È quasi tutto disegno, letto dall'alto in basso; dividerlo avrebbe aggiunto salti senza chiarire niente.
- **Le Fontane pesano sul processore**: troppi elementi animati separati. Un test impedisce che peggiorino; alleggerirle è il prossimo lavoro.
- **Il parser del server ha difetti noti** su alcune risposte scritte male (`2x)`, `1.2.3`, `sin x`), elencati in [`backend.md`](backend.md).
- **`fighter/style.css` è ancora un foglio unico** da quasi 1500 righe: Derivator è una demo a parte e non è stato toccato.
- **Online manca il server**: il sito statico usa la verifica di prova.
