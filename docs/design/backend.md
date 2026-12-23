# Backend e verifica simbolica

Decisione: **la matematica vive solo sul server**. Il client invia
`getValue("ascii-math")` e riceve uno stato; non confronta stringhe, non
calcola derivate e non conosce la soluzione attesa.

## Perché

Una risposta corretta può essere scritta in molti modi:

- `6x - 5`, `-5 + 6x`, `3·2x - 5`;
- `9x^2 + 6x - 2` oppure `6x(x + 1) + 3x^2 - 2`;
- `3/(2√x) + 3√x`, `(3 + 6x)/(2√x)`, `1.5x^(-0.5) + 3x^(0.5)`.

Il confronto testuale rifiuterebbe forme equivalenti; il campionamento
numerico accetterebbe anche risposte sbagliate che coincidono su pochi punti.
Per questo la verifica usa SymPy e solo SymPy.

## API: REST

Decisione del 23 dicembre 2026: l'API è e resta **REST**, su JSON, descritta
dall'OpenAPI che FastAPI genera. **Niente GraphQL**: gli endpoint sono pochi, ogni
schermata ne chiama uno e nessun client deve comporre dati di risorse diverse;
aggiungerebbe uno schema, un esecutore e limiti di complessità da difendere.

Oggi ci sono `GET /api/health` e `POST /api/puzzles/{id}/verify`. Regole per
quelli che verranno (sessioni del docente, `teacher-sessions.md`):

- nel gioco la rete passa solo da `game/network/client.ts`, un metodo per endpoint;
  la risposta si controlla prima di usarla e un errore vale «nessuna risposta»;
- il gioco funziona anche senza server. La verifica passa da `AnswerVerifier`
  (`game/verification/`), che ripiega su quella di prova;
- i progressi passano da `ProgressStore` (`game/progress/store.ts`), sincrono e
  locale. Uno store collegato al server salverà prima in locale e poi invierà,
  così una rete lenta non ferma mai la partita;
- database e ORM arriveranno con la prima tabella vera, quella delle sessioni,
  e resteranno dietro il server: il gioco conosce solo gli endpoint.

## Parser

`server/app/symbolic.py` interpreta l'ASCII Math con un parser a whitelist:

- caratteri ammessi, nomi ammessi (`x`, `sqrt`, `exp`, `ln`, `sin`, `sen`, `cos`; in italiano il seno si scrive `sen`, sinonimo di `sin`: MathLive lo manda come `s e n(x)` e il parser ricompone le lettere) e
  nessun namespace globale ereditato;
- limiti su lunghezza, nodi, parentesi, cifre, valore assoluto, esponenti e
  numero di funzioni;
- `x^`, `x^{}` e `x^(())` (segnaposto di MathLive) vengono normalizzati come
  assenza di esponente;
- errori distinti: `syntax_error`, `unsupported_expression`, `incorrect`,
  `correct`.

La derivata attesa non è mai letta da `derivative_sympy` né inviata al client:
`expected_derivative` la ricalcola dalla `function_sympy` e la cache resta
sul server.

## Equivalenza

`expressions_equivalent(risposta, attesa)` costruisce la differenza e prova, in
ordine, `expand`, `cancel`, `radsimp`, `ratsimp`, `trigsimp` (solo se compaiono
seno e coseno) e infine `simplify`. La prima semplificazione che dà zero chiude
il confronto. Nessun `force`, nessun campionamento, nessuna soglia numerica.

Prima del confronto i letterali decimali vengono riportati alla frazione esatta
che rappresentano (`0.5` → `1/2`, `1.5` → `3/2`), ricavandola dalla
rappresentazione decimale e non da una tolleranza. Senza questo passaggio
SymPy tratta `x^0.5` come un esponente `Float` distinto da `sqrt(x)` e una
risposta corretta come `3x^0.5 + 3/(2√x)` viene rifiutata anche se identica
alla derivata attesa della fontana (terzo enigma, `c1-fontana`).

Il riconoscimento del solo errore inequivocabile `(fg)' = f'g'` resta separato:
il feedback specifico sulla regola del prodotto viene emesso solo quando la
risposta coincide davvero con quel prodotto di derivate; gli altri errori
ricevono il messaggio generico.

## Test

`server/tests/test_api.py` copre, per la derivata della fontana:

- forme con parentesi prodotte da MathLive (`(3)/(2sqrt(x))+3sqrt(x)`);
- forme con coefficienti ed esponenti decimali (`3x^0.5+3/(2sqrt(x))`,
  `(6*x^1.5+3*sqrt(x))/(2*x)`, `1.5x^(-0.5)+3.0x^(0.5)`);
- una risposta quasi corretta (`+0.001`) che deve restare `incorrect`, per
  evitare che la normalizzazione dei decimali allarghi l'accettazione.

Il test E2E continua a usare il backend reale. Senza backend (online su GitHub
Pages) il gioco ripiega sulla verifica di prova `shared/verify.ts`, che confronta
su punti campione e non sostituisce SymPy.

## Contenuti verificati

Il backend legge `content/campaign.json`, la stessa sorgente del gioco, e
verifica tutti i meccanismi della campagna, segreti compresi
(`POST /api/puzzles/{id}/verify`). All'avvio controlla con SymPy che ogni
`derivativeSympy` sia la derivata di `functionSympy`: un errore nei contenuti
ferma il server. Il feedback specifico su (fg)′ = f′g′ vale solo per i
meccanismi la cui `rule` nomina il prodotto.

## Difetti noti

Al 24 dicembre 2026, trovati dai test col testo senza senso. Stanno in
`server/tests/test_malformed_answers.py` come `xfail` stretti: quando il codice
li risolve il test segnala XPASS, e il segno va tolto insieme alla voce qui sotto.

- **Una parentesi chiusa di troppo** (`x)`): `parse_expr` lancia un `IndexError`
  non gestito e l'API risponde 500. Il gioco ripiega sulla verifica di prova.
- **Più punti in un numero** (`1.2.3`): SymPy lo legge come `1.2 * .3` invece di
  segnalare un errore di sintassi.
- **Funzioni senza parentesi** (`sin x`, `sen x`, `ln x`, `sqrt x`): errore di
  sintassi, mentre la verifica di prova le accetta. Una risposta giusta può
  quindi passare online ed essere respinta con il backend.
