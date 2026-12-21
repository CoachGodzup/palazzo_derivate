<a href="https://coachgodzup.github.io/palazzo_derivate/?stanza=fontane">
  <img src="docs/assets/header-fontane.png" width="549" height="118" alt="Il Cortile delle Fontane, il livello delle fontane del gioco, nella sua scena attiva">
</a>

# Le Mille e Una Derivata

Un'escape room didattica per imparare le derivate: un giovane ladro resta intrappolato in un palazzo fermo nel tempo e ne esce calcolando derivate, perché ogni derivata rimette in moto un meccanismo.

"Palazzo delle Derivate" è il nome di lavoro del repository; il titolo del gioco è _Le Mille e Una Derivata_.

**Gioca online:** https://coachgodzup.github.io/palazzo_derivate/

[![CI](https://github.com/CoachGodzup/palazzo_derivate/actions/workflows/ci.yml/badge.svg)](https://github.com/CoachGodzup/palazzo_derivate/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

## Tecnologie

**Gioco e frontend**

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![MathLive](https://img.shields.io/badge/MathLive-0F766E?style=for-the-badge&logo=mathjax&logoColor=white)

**Test e strumenti**

![Node.js](https://img.shields.io/badge/Node.js-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white)
![Prettier](https://img.shields.io/badge/Prettier-F7B93E?style=for-the-badge&logo=prettier&logoColor=black)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)

**Agenti e modelli AI**

![OpenCode](https://img.shields.io/badge/OpenCode-6C5CE7?style=for-the-badge&logo=openai&logoColor=white)
![Claude Code](https://img.shields.io/badge/Claude_Code-FF6600?style=for-the-badge&logo=anthropic&logoColor=white)
![Claude](https://img.shields.io/badge/Claude-D97757?style=for-the-badge&logo=claude&logoColor=white)
![DeepSeek](https://img.shields.io/badge/DeepSeek-5786FE?style=for-the-badge&logo=deepseek&logoColor=white)

## Il gioco

Il gioco è in italiano e in inglese (`?lang=en` oppure il selettore IT/EN) e funziona sia su desktop sia su smartphone verticale. Si attraversano **nove capitoli**, uno per ora del giorno, dall'alba alla Camera del Tempo, più due stanze extra facoltative e segrete: la sala dei quaranta ladroni e la Madrasa delle Geometrie.

In ogni stanza i primi tre meccanismi si risolvono in ordine libero; il quarto, l'uscita, si sblocca dopo gli altri. La Camera del Tempo ha sette prove: sei sigilli in ordine libero e la clessidra finale. La risposta è sempre libera, scritta con MathLive: niente scelta multipla e niente selezione preventiva della regola. Quando gira il backend, solo SymPy deriva la funzione e verifica l'equivalenza simbolica; online, su GitHub Pages, il gioco ripiega su una verifica di prova locale, meno precisa.

Il racconto è quello di Sherazade: prologo in quattro tavole, arrivo al palazzo, passaggi illustrati fra un capitolo e l'altro e finale nella Camera del Tempo. Ogni stanza ha la sua pagina del quaderno dell'apprendista, il suo taccuino delle regole, indizi progressivi facoltativi, un riepilogo di completamento e nessun game over. Dopo la Galleria degli Specchi si affronta il **duello col Visir**, un bonus stage di calcolo con il motore di Derivator.

## Stato

- **Il gioco 2D — in sviluppo.** Versione 0.12.5 del 21 dicembre 2026. Nove capitoli illustrati, due stanze extra segrete, prologo, passaggi e finale, audio, italiano e inglese. Il codice è in `game/`, i contenuti in `content/campaign.json`, il backend in `server/`.
- **Demo pubblicata.** Con `DEMO_ENDS_AFTER_DUEL` in `game/demo.ts` la partita si chiude dopo il duello col Visir nella loggia, dopo la Galleria degli Specchi: mappa e taccuino contano solo i capitoli fino a lì. Le sale successive restano raggiungibili con `?stanza=` e `?anteprima`. La versione completa precedente è il tag `pre-demo` (v0.11.0).
- **Pannello docente — prossimo passo.** Requisiti in `docs/design/teacher-sessions.md`: accesso docente con Google, sessioni con codice e nickname pseudonimi, scelta di stanze, indizi, formulario, set di derivate e parametri del duello. Richiederà un backend ospitato online.
- **Derivator — demo separata.** Picchiaduro delle derivate in `fighter/` (`make fighter`), non pubblicato con il gioco ma disponibile nella build sotto `/fighter/`.
- **3D Godot — futuro sviluppo.** `demo-4/` è un prototipo congelato, non pubblicato e fuori dalla CI (`docs/DEMO_4_SCOPE.md`).
- **Archivio.** Demo-1 (Phaser), demo-2 (campagna a schede) e la vecchia pubblicazione separata delle demo sono nel tag git `archivio-demo-1-2-4`. Il vecchio README e il GDD v1.1 sono in `old/`.

## Avviare il gioco

Servono [Node.js](https://nodejs.org/) 20.20 o più recente e [uv](https://docs.astral.sh/uv/) per il backend Python (uv scarica da solo Python 3.12).

```bash
make setup      # solo la prima volta: dipendenze Node, backend e browser dei test
make            # avvia gioco e backend e apre http://localhost:5173
make stop       # spegne tutto
```

`make` avvia due server:

- il gioco (Vite) su http://localhost:5173, che si ricarica a ogni modifica;
- il backend FastAPI su http://localhost:8000, che verifica le derivate con SymPy. La documentazione dell'API è su http://localhost:8000/docs.

Per provare il gioco come online, senza backend, usa `make statico`: le risposte si verificano con la verifica di prova locale. `make help` elenca tutti i comandi; fra gli altri: `make fighter` per Derivator e `make anteprima` per servire la build di produzione.

Il prologo, l'arrivo, la lezione della tangente e le pagine del quaderno compaiono solo la prima volta. Per rivederli apri il gioco in una finestra in incognito, usa i pulsanti del taccuino, oppure riparti con **Ricomincia dall'inizio** (⟲ nell'HUD).

## Verifiche

```bash
make test-veloce   # API, unitari e E2E smoke: da lanciare prima di ogni commit
make test          # tutto, con gli E2E su desktop e telefono (come la CI)
make lint          # Ruff, ESLint, Prettier e TypeScript
make format        # formatta il codice
```

La CI (`.github/workflows/ci.yml`) esegue lint, build e tutti i test a ogni push su `main` e a ogni pull request. I test E2E usano il backend SymPy reale; `npm run i18n:gate` controlla che italiano e inglese restino allineati.

## Pubblicare online

Il gioco online è statico, su GitHub Pages: non c'è backend, quindi usa la verifica di prova.

**Ogni push su `main` pubblica il gioco**, grazie al workflow `.github/workflows/deploy-pages.yml`: costruisce `dist/` (e `dist/fighter/` sotto `/fighter/`) e lo carica su Pages in circa un minuto. Il flusso normale è:

```bash
git checkout main
git merge <ramo>
make deploy        # test, build, push, attesa del deploy e verifica delle pagine
make online        # apre il gioco pubblicato
```

`make deploy` parte solo da `main` e con tutte le modifiche già committate. Per vedere la build di produzione in locale prima di pubblicarla: `make anteprima` (http://localhost:4173). Se serve ripubblicare senza nuovi commit: `gh workflow run deploy-pages.yml`. Avviando il workflow da un ramo diverso da `main`, il sito di `main` resta quello pubblicato e il ramo finisce in `/anteprima/`.

## Struttura del progetto

- `game/`: il gioco TypeScript senza framework. `main.ts` (stato, navigazione, dialoghi, verifica), `scene.ts` e `tower.ts` (corte e torre), `rooms/` (le altre sale illustrate e il cielo comune), `preview.ts` (modalità `?anteprima`), `prologue.ts` (prologo, arrivo, passaggi, finale), `dialogue.ts`, `i18n.ts`, `verify.ts` (verifica di prova), `keyboard.ts`, `audio.ts`, `session.ts`, `theme.css`, `style.css`, `assets/` (licenze in `game/CREDITS.md`).
- `content/campaign.json`: sorgente unica dei contenuti, letta dal gioco e dal backend. `content/locales/` contiene i cataloghi italiano e inglese e la traduzione della campagna.
- `server/app/`: API FastAPI (`/api/health`, `POST /api/puzzles/{id}/verify`), caricamento e controllo della campagna, motore simbolico con parser a whitelist. Test in `server/tests/`.
- `tests/`: test unitari (contenuti, verifica di prova, tastiera, storia, i18n, duello, fighter) ed end-to-end Playwright in `tests/e2e/`.
- `fighter/`: Derivator, demo separata del picchiaduro delle derivate; `content/fighter.json` è generato con SymPy da `scripts/fighter_content.py`.
- `demo-4/`: prototipo 3D Godot congelato, non pubblicato.
- `docs/`: `GIOCO.md` (perimetro e criteri di revisione), `design/` (decisioni per area: narrazione, campagna, stile, gameplay, frontend, backend, audio, test, sessioni docente, duello, Derivator, level design), `assets/` (immagini per la documentazione).
- `old/`: vecchio README e versioni precedenti del game design document (v1.1 e PDF v1.0).
- `scripts/`: pubblicazione su GitHub Pages, generazione di `content/fighter.json`, gate i18n, ritocco degli asset.
- `.github/workflows/`: CI completa e deploy su GitHub Pages.
- `.opencode/` e `.claude/agents/`: agenti e skill specialistici per lo sviluppo (frontend, backend, CSS, revisione, sicurezza, release, costruzione sale, localizzazione).

## Documentazione

- `AGENTS.md`: istruzioni operative, struttura, comandi e regole.
- `docs/GIOCO.md`: perimetro e criteri di revisione del gioco.
- `Il_Palazzo_delle_Derivate_GDD_v1.2.md`: game design document aggiornato al 21 dicembre 2026.
- `docs/design/`: decisioni di design per area (narrazione, campagna, stile, gameplay, frontend, backend, audio, test, sessioni docente, duello del bazar, Derivator).
- `old/`: vecchio `README.md`, `Il_Palazzo_delle_Derivate_GDD_v1.1.md` e `Il_Palazzo_delle_Derivate_GDD_v1-1.pdf`.
- `game/CREDITS.md`, `fighter/CREDITS.md`, `demo-4/CREDITS.md`: autori e licenze di immagini, suoni, musica e font.

## Licenza

Il codice è rilasciato sotto licenza MIT (`LICENSE`). Gli asset esterni mantengono le proprie licenze, elencate nei file `CREDITS.md`.
