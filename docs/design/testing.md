# Test

Decisione: **subset rapido in locale, suite completa su GitHub Actions**.

## Perché

I test E2E Playwright avviano Chromium, Vite e FastAPI e saturano la macchina di sviluppo per minuti. La suite completa resta necessaria come cancello autorevole, ma non serve a ogni iterazione locale. La verifica locale privilegia il ciclo di feedback breve; GitHub Actions esegue tutta la matrice senza consumare risorse del PC.

## Locale — subset smoke

```bash
npm run test:local
```

Esegue:

1. `npm run test:api` — tutti i test API/SymPy;
2. `npm run test:unit` — tutti i test unitari TypeScript;
3. `npm run test:e2e:smoke` — solo il progetto `desktop-chromium` con i test taggati `@smoke`.

La suite E2E (`tests/e2e/`: `game.spec.ts` per la partita, `keyboard.spec.ts` per la risposta, `story.spec.ts` per il racconto, `music.spec.ts` per i brani, `performance.spec.ts` per le Fontane, `support.ts` per i gesti comuni) prova il gioco con il backend reale: Playwright avvia `npm run dev` (gioco sulla porta 5173 e API sulla 8000) e aspetta `/api/health`. Le risposte passano quindi dalla verifica SymPy; la verifica di prova (`shared/verify.ts`) è coperta dai test unitari.

**Effetti spenti nei test (20 dicembre 2026).** `playwright.config.ts` chiede `reducedMotion: "reduce"`: acqua, vapore e sabbia disegnano un solo fotogramma e le animazioni CSS si fermano. Nei browser headless il WebGL gira sul processore ed era quasi tutto il costo della suite. Il gioco è lo stesso, senza codice riservato ai test. Il gruppo «effetti» tiene le animazioni accese e controlla che acqua e vapore si disegnino senza errori.

I test API e unitari costano poco e restano completi anche in locale. Il sottoinsieme E2E copre i percorsi critici del feedback e del flusso:

- errore, sintassi e indizio senza blocco, con shake e stato `is-error`;
- completamento della corte con forme equivalenti, stato `is-correct`, apertura della porta;
- nella corte ripresa dopo reload e reset; nella torre completamento dei quattro meccanismi (smoke);
- passaggio al capitolo successivo, schermata semplice, mappa con capitoli chiusi e feedback SymPy sull'errore del prodotto (suite completa).

Comandi utili:

```bash
npm run test:e2e:smoke   # solo E2E smoke (desktop)
npm run test:e2e         # suite E2E completa, desktop + portrait
npm test                 # suite completa, come in CI
```

## GitHub Actions — suite completa

`.github/workflows/ci.yml` gira su `push` verso `main`, su ogni pull request e manualmente. Su `ubuntu-latest`:

1. installa Node 20, Python 3.12 e dipendenze (`npm ci`, `uv sync`);
2. esegue `npm run lint` e `npm run build`;
3. esegue `npm run test:api` e `npm run test:unit`;
4. installa Chromium con dipendenze di sistema;
5. esegue `npm run test:e2e` in due lavori paralleli, uno per progetto (`desktop-chromium`, `portrait-chromium`): in fila supererebbero i 20 minuti;
6. carica `playwright-report/` e `test-results/` come artifact, uno per progetto, anche in caso di fallimento.

Il workflow di deploy Pages resta separato e non esegue i test.

## Regole di manutenzione

- Il subset locale deve restare piccolo: al massimo tre test E2E, con obiettivo sotto i 30 secondi.
- I test `@smoke` sono i percorsi che rompono il gioco se falliscono (feedback, verifica simbolica, avanzamento, porta), non i controlli puramente visivi.
- Quando si aggiunge una modifica critica al gameplay, si tagga un solo test rappresentativo come `@smoke`; la copertura completa resta in CI.
- Se un test smoke diventa lento o instabile, si sposta l'ambito in CI invece di duplicarlo in locale.
- Ogni nuova scritta passa dai cataloghi `content/locales/it.json` ed `en.json` (i testi dei capitoli da `content/campaign.json` e dalla sua traduzione `content/locales/campaign/en.json`). `tests/i18n.test.ts` verifica che le chiavi usate nel client e in `index.html` esistano, che italiano e inglese abbiano le stesse chiavi e gli stessi segnaposto, che la traduzione copra ogni capitolo e meccanismo senza toccarne formule e struttura, e che i dialoghi inglesi restino brevi e senza residui d'italiano. `tests/story.test.ts` resta il gate della storia sui testi italiani; il racconto di prologo e arrivo lo legge da `it.json` (`story`). `node scripts/i18n-gate.mjs` (o `npm run i18n:gate`, che lancia anche `tests/i18n.test.ts`) è il gate dei pezzi persi: segnala testi di campagna mancanti, orfani o rimasti vecchi in inglese dopo una modifica all'italiano; lo usa l'agente `.claude/agents/localizzazione.md` prima di unire o rilasciare. L'E2E `lingua inglese` (`@smoke`) gioca un meccanismo con `?lang=en` e torna all'italiano dal taccuino.
- La suite completa in CI è la fonte di verità: un test verde in locale non sostituisce il risultato del workflow.

## Prestazioni

Decisione del 24 dicembre 2026. I fotogrammi al secondo dipendono dalla macchina
e in CI non c'è la scheda grafica: un limite sul tempo fallirebbe a caso. I test
contano quindi il **lavoro** che il gioco chiede, uguale ovunque.

- **Fontane** (`tests/e2e/performance.spec.ts`), la sala più pesante: disegni
  WebGL e copie su canvas per fotogramma, canvas visibili, animazioni CSS in
  corso, livelli composti. I tetti stanno in `BUDGET`, poco sopra le misure.
  L'acqua non deve disegnare a sala spenta, dietro il libro di Sherazade e, con
  le animazioni ridotte, dopo il primo fotogramma.
- **I tetti si abbassano** quando la sala si alleggerisce; non si alzano per far
  passare una modifica. Fissano la situazione di oggi, che resta da migliorare:
  162 livelli contro i 46 della Corte.
- **Tastierino**: metà dei tasti deve costare meno di 25 ms con tre fontane
  accese (misurati: 2 ms).
- **Verifica di prova** (`tests/verify.test.ts`): 4000 testi casuali, sempre gli
  stessi perché il generatore ha un seme, e le espressioni più costose sotto i
  100 ms.
- Un test di prestazioni nuovo va provato rompendo apposta ciò che protegge.

## Qualità del codice

Decisioni del 23 dicembre 2026.

- **Prettier** decide il formato, **ESLint** (versione 10) tutto il resto. Le
  regole stanno in `eslint.config.js`: `typescript-eslint` nelle versioni
  `strictTypeChecked` e `stylisticTypeChecked`, più `eslint-plugin-import-x`
  per ordine degli import, cicli e confini fra cartelle. La configurazione
  airbnb è stata scartata: è ferma al 2021 e supporta solo ESLint 7 e 8.
- **Confini**: `game` → `fighter` → `shared`, mai al contrario. Li controlla
  `import-x/no-restricted-paths`.
- **`noUncheckedIndexedAccess`** è acceso: leggere da un array o da un
  dizionario può dare `undefined`, e il compilatore obbliga a gestirlo.
- **I dati letti da `localStorage` si dichiarano `unknown`** e si controllano
  campo per campo. Con un tipo ottimista ESLint giudica superfluo il controllo
  e `--fix` lo toglie.
- **L'ordine dei CSS** sta in `game/styles/index.css`, non negli import dei
  moduli: riordinarli non deve cambiare l'aspetto del gioco.
- **Hook di pre-commit**: `.githooks/pre-commit` controlla con Prettier ed
  ESLint i soli file del commit, senza modificarli. È un hook di git senza
  Husky né lint-staged: `npm install` lo attiva con `core.hooksPath`. Se un file è
  aggiunto solo in parte, viene controllata la versione su disco. La CI ripete i controlli su tutto.

## Copertura

Decisione del 23 dicembre 2026. `npm run test:coverage` (o `make copertura`)
misura la copertura con Vitest (V8) per TypeScript e con `pytest-cov` per il
server; i report HTML finiscono in `coverage/web` e `coverage/server`.

- Il report comprende **tutti** i file, anche quelli senza test unitari. Il
  totale del frontend è basso (circa 11% all'inizio) perché scene, dialoghi e
  pagina li provano i test E2E, che qui non contano.
- Le **soglie** valgono solo per la logica: motore di Derivator, verifica di
  prova, scelta dei brani e, nel gioco, `campaign/`, `progress/`, `network/` e
  `verification/` in `vitest.config.ts`; tutto il server (85%) in
  `server/pyproject.toml`. Sotto soglia la CI fallisce.
- Quando della logica esce da un modulo di interfaccia si scrivono i suoi test
  e la si aggiunge alle soglie. Le soglie si alzano, non si abbassano per far
  passare una modifica.
