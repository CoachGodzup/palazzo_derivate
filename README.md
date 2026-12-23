<a href="https://coachgodzup.github.io/palazzo_derivate/?stanza=fontane">
  <img src="docs/assets/header-fontane.png" width="549" height="118" alt="Il Cortile delle Fontane, il livello delle fontane del gioco, nella sua scena attiva">
</a>

# Le Mille e Una Derivata

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![MathLive](https://img.shields.io/badge/MathLive-0F766E?style=for-the-badge&logo=mathjax&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white)
![Prettier](https://img.shields.io/badge/Prettier-F7B93E?style=for-the-badge&logo=prettier&logoColor=black)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)
![OpenCode](https://img.shields.io/badge/OpenCode-6C5CE7?style=for-the-badge&logo=openai&logoColor=white)
![Claude Code](https://img.shields.io/badge/Claude_Code-FF6600?style=for-the-badge&logo=anthropic&logoColor=white)
![Claude](https://img.shields.io/badge/Claude-D97757?style=for-the-badge&logo=claude&logoColor=white)
![DeepSeek](https://img.shields.io/badge/DeepSeek-5786FE?style=for-the-badge&logo=deepseek&logoColor=white)

## Breve descrizione

Un'escape room didattica in cui ogni derivata calcolata rimette in moto una stanza di un palazzo fermo nel tempo. **Gioca online:** https://coachgodzup.github.io/palazzo_derivate/

## Descrizione del progetto

_Le Mille e Una Derivata_ è un puzzle adventure ambientato in un palazzo ispirato alle _Mille e una notte_. Si attraversano nove capitoli, uno per ora del giorno, più due stanze extra segrete; in ogni stanza si risolvono enigmi di derivazione e l'ultimo meccanismo apre il passaggio successivo.

La risposta è sempre libera, scritta con MathLive: niente scelta multipla e niente regola da selezionare. La verifica è simbolica con SymPy quando il gioco gira con il proprio backend; online, su GitHub Pages, usa una verifica di prova locale. Il gioco è in italiano e in inglese, funziona su desktop e smartphone verticale, non ha game over e salva i progressi solo nel browser.

## Dipendenze

- [Node.js](https://nodejs.org/) 20.20 o più recente
- [uv](https://docs.astral.sh/uv/) (per il backend Python e la verifica con SymPy)
- `make` e una shell Unix per i comandi rapidi

## Come installarlo

```bash
make setup
```

Installa le dipendenze Node, il backend Python e Chromium per i test. In alternativa: `npm install`, `uv sync --project server` e `npx playwright install chromium`.

## Come giocarlo

```bash
make        # avvia gioco e backend e apre http://localhost:5173
make stop   # spegne tutto
```

- Gioco: http://localhost:5173 · API e documentazione: http://localhost:8000/docs
- `make statico` avvia solo il gioco con la verifica di prova, come online.
- `make online` apre il gioco pubblicato; `make anteprima` serve la build di produzione in locale.
- `make help` elenca gli altri comandi, tra cui `make fighter` per Derivator.

## Come contribuire

- Leggi `AGENTS.md` e `docs/GIOCO.md`; le decisioni di design sono in `docs/design/` e nel game design document `Il_Palazzo_delle_Derivate_GDD_v1.2.md`.
- Prima di proporre una modifica esegui `make lint` e `make test-veloce`; la suite completa è `make test`. Un hook di git, attivato da `npm install`, controlla con Prettier ed ESLint i file di ogni commit.
- Lavora su un ramo e apri una pull request; i push su `main` pubblicano il gioco. Per pubblicare da `main` c'è `make deploy`.
- Il codice è sotto licenza MIT (`LICENSE`); gli asset esterni hanno le licenze elencate in `game/CREDITS.md`.
