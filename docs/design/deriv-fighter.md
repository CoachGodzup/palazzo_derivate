# Deriv Fighter — demo

Picchiaduro matematico 1 contro 1, progetto autonomo che riusa il motore del Palazzo. Specifica di partenza: `docs/design/fonti/deriv-fighter-spec-demo.md` (v0.1, 8 dicembre 2026). Questo documento registra come la demo l'ha interpretata e cosa resta aperto.

## Avvio

```bash
make fighter            # oppure: npm run fighter  → http://localhost:5174
npm run build:fighter   # build statica in dist-fighter/ (non pubblicata con il Palazzo)
```

Nessun backend: la verifica è locale. `?seme=123` rende la partita riproducibile; `?debug` espone lo stato in `window.derivFighter`.

## Integrazione con il Palazzo

- **Esercizi.** `scripts/fighter_content.py` contiene le 52 funzioni (5 famiglie × 3 difficoltà, almeno 3 per casella) con la loro struttura (fattori, numeratore/denominatore, funzione interna, blocco ln/exp). Derivate, LaTeX e passaggi delle tecniche li calcola `server/app/symbolic.py` e finiscono in `content/fighter.json`, file generato: non va modificato a mano. Dopo una modifica: `UV_PROJECT_ENVIRONMENT=.venv uv run --project server python scripts/fighter_content.py`.
- **Controllo.** `server/tests/test_fighter_content.py` ricontrolla con SymPy ogni derivata, la whitelist del parser e la regola didattica (nessun passaggio rivelato equivale alla derivata intera). `tests/fighter.test.ts` controlla che la verifica di prova accetti ogni derivata attesa.
- **Verifica delle risposte.** `fighter/check.ts` (`checkDerivativeAnswer`) chiama `verifyDerivative` di `game/verify.ts`: equivalenza su punti campione, mai confronto di stringhe. Il passaggio alla verifica SymPy del backend richiederà un endpoint per esercizi che non stanno nella campagna e cambierà solo questo adapter.
- **Input.** MathLive e `PAD_ROWS` di `game/keyboard.ts`; suoni Kenney già in `game/assets/audio/sfx`.
- **Nessuna modifica al Palazzo**: nuovi file in `fighter/`, `vite.fighter.config.ts`, script npm e target `make fighter`.

## Architettura

| Modulo                    | File                                                       | Ruolo                                                              |
| ------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------ |
| Derivative Engine (riuso) | `game/verify.ts`, `server/app/symbolic.py`                 | verifica, derivate, passaggi                                       |
| Battle Engine             | `fighter/battle.ts`                                        | stato, timer, punti, combo, barra, attacchi, vincitore; niente DOM |
| Bilanciamento             | `fighter/config.ts`                                        | tutti i numeri della specifica in un posto                         |
| Generatore                | `fighter/exercises.ts`                                     | mazzo condiviso, scelta degli esercizi                             |
| Character System          | `fighter/characters.ts`                                    | personaggi come dati, abilità registrate per id                    |
| CPU Controller            | `fighter/cpu.ts`                                           | tempi e accuratezza con parametri espliciti                        |
| UI                        | `fighter/main.ts`, `fighter/panel.ts`, `fighter/style.css` | selezione, arena, risultati                                        |

## Scelte della demo

- **Mazzo condiviso.** Le caselle (famiglia, difficoltà) escono nella stessa sequenza per i due giocatori, come i pezzi di un puzzle-battler; l'esercizio dentro la casella è diverso per ciascuno, così non si copia dallo schermo accanto. Famiglie a gruppi di cinque (una per tipo), difficoltà a gruppi di sei (3 facili, 2 medie, 1 difficile).
- **Errore.** Risposta sbagliata: combo azzerata, stesso esercizio, nessun punto tolto. Formula incompleta o non supportata: solo un messaggio, la combo resta (non è un errore di matematica).
- **Passa.** Aggiunto rispetto alla specifica: senza, un esercizio bloccante fermerebbe il giocatore per tutta la partita. Costa la combo, mostra la soluzione dell'esercizio lasciato.
- **Punteggio.** `base × moltiplicatore combo × (1,15 se famiglia favorita)`, arrotondato; bonus velocità disattivato (`speedBonus: 1`).
- **Barra.** +15 per risposta corretta, +5 da combo 3 in su, +5 sugli esercizi difficili; massimo 100.
- **Attacchi.** Combo 3 → media, 4 → difficile, 5+ → difficile composta (un esercizio con più famiglie). Entrano in una coda di massimo 2; oltre, l'attacco è parato. Alzano la difficoltà del prossimo esercizio, mai di quello in corso, e non la abbassano mai.
- **Tecniche speciali.** Ognuna rivela un passaggio diverso e precompila la risposta quando c'è uno schema unico: Scomposizione `f'g` (resta `fg'`), Numeratore `f'g` e il denominatore (resta `fg'`), Trasformazione la derivata esterna di ln/exp (resta `u'` o il resto della funzione), Derivata interna `u'` (resta la funzione esterna). Se l'esercizio corrente non ha quel passaggio, il personaggio lo sostituisce con uno della sua famiglia di pari difficoltà («porta lo scontro sul suo terreno») e poi rivela.
- **CPU.** Livelli della specifica (9–12 s/70%, 6–9 s/80%, 4–6 s/90%), modificati in modo uguale per tutti: difficoltà (tempo ×0,8/1/1,3; accuratezza +5/0/−8 punti), famiglia favorita (tempo ×0,8, +6 punti), passaggio rivelato (tempo ×0,6, +8 punti), nuovo tentativo dopo un errore (tempo ×0,5). Usa la tecnica speciale appena può con probabilità 35/60/90%. Vede solo il proprio esercizio.
- **Due giocatori sulla stessa macchina.** Un browser ha un solo focus di tastiera: con una sola tastiera fisica non si può scrivere in due campi insieme. Ogni pannello ha quindi il suo tastierino, che reagisce al `pointerdown` senza prendere il focus: su LIM o tablet multitouch giocano entrambi insieme; con un portatile, un giocatore usa la tastiera e l'altro il tastierino (squilibrato). Da decidere per la versione successiva: due dispositivi in rete locale, oppure turni.
- **Ritratti.** Provvisori, in CSS: tinta del personaggio e glifo della sua regola.

## Aperto

Tutto ciò che la specifica elenca al paragrafo 14, più: verifica SymPy via backend, input di due giocatori con una sola tastiera, attacchi a frammenti, calibrazione dei parametri CPU sui test con studenti.
