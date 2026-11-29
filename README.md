# Le Mille e Una Derivata

Un gioco educativo per imparare le derivate: un'escape room ambientata in un palazzo delle _Mille e una notte_, dove ogni derivata calcolata rimette in moto un meccanismo.

"Palazzo delle Derivate" è il nome di lavoro del repository; il titolo del gioco è _Le Mille e Una Derivata_.

## Stato

- **Il gioco — in sviluppo.** Otto capitoli, un'ora del giorno ciascuno, in `game/`, con contenuti in `content/campaign.json`. Corte e torre sono stanze illustrate, gli altri capitoli usano per ora una schermata semplice. Online: https://coachgodzup.github.io/palazzo_derivate/
- **Pannello docente — prossimo passo.** Requisiti in `docs/design/teacher-sessions.md`.
- **3D Godot — futuro sviluppo.** `demo-4/` è un prototipo congelato e non pubblicato. Vedi `docs/DEMO_4_SCOPE.md`.
- Le demo precedenti (demo-1 Phaser, demo-2 a schede, demo-3) sono archiviate nel tag git `archivio-demo-1-2-4`.

## Avvio

```bash
npm install
UV_PROJECT_ENVIRONMENT=.venv uv sync --project server
make            # gioco e backend SymPy, apre il browser su http://localhost:5173
make statico    # solo il gioco, con la verifica di prova come online
```

## Documentazione

- `AGENTS.md`: istruzioni operative, struttura, comandi e regole.
- `docs/GIOCO.md`: perimetro e criteri di revisione del gioco.
- `Il_Palazzo_delle_Derivate_GDD_v1.1.md`: game design document.
- `docs/design/`: decisioni di design per area (narrazione, stile, gameplay, frontend, backend, test, sessioni docente).
