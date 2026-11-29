# Le Mille e Una Derivata

Un gioco educativo per imparare le derivate: un'escape room ambientata in un palazzo delle _Mille e una notte_, dove ogni derivata calcolata rimette in moto un meccanismo.

"Palazzo delle Derivate" è il nome di lavoro del repository; il titolo del gioco è _Le Mille e Una Derivata_.

## Stato

- **2D — in sviluppo.** Percorso attivo:
  - demo-1: Phaser 3 + MathLive + FastAPI/SymPy (`npm run dev`);
  - demo-2: campagna statica in otto capitoli (`npm run dev:demo2`);
  - demo-3: La Corte delle Meridiane e La torre degli ingranaggi, statiche (`npm run dev:demo3`, oppure `make` per aprirla subito nel browser).
- **3D Godot — futuro sviluppo.** `demo-4/` (Godot 4, export Web) è un prototipo
  congelato, fuori dal perimetro corrente. Vedi `docs/DEMO_4_SCOPE.md`.

## Documentazione

- `AGENTS.md`: istruzioni operative, struttura, comandi e regole.
- `Il_Palazzo_delle_Derivate_GDD_v1.1.md`: game design document.
- `docs/DEMO_SCOPE.md`, `docs/DEMO_2_SCOPE.md`, `docs/DEMO_3_SCOPE.md`: perimetro delle demo.
- `docs/design/`: decisioni di design per area (stile, gameplay, frontend, backend, audio, test).
