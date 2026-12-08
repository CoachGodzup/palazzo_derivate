# Deriv Fighter — demo

Picchiaduro matematico 1 contro 1, progetto autonomo che riusa il motore del Palazzo. Specifica di partenza: `docs/design/fonti/deriv-fighter-spec-demo.md` (v0.1, 8 dicembre 2026). Questo documento registra come la demo l'ha interpretata e cosa resta aperto.

## Avvio

```bash
make fighter            # oppure: npm run fighter  → http://localhost:5174
npm run build:fighter   # build statica in dist-fighter/ (non pubblicata con il Palazzo)
```

Nessun backend: la verifica è locale. `?seme=123` rende la partita riproducibile; `?debug` espone lo stato in `window.derivFighter`.

## Integrazione con il Palazzo

- **Esercizi.** `scripts/fighter_content.py` contiene 54 funzioni: 5 famiglie × 3 difficoltà (almeno 3 per casella) più 8 boss, con la loro struttura (fattori, numeratore/denominatore, parte goniometrica o log/esp, funzione interna dei boss). Derivate, LaTeX e passaggi delle tecniche li calcola `server/app/symbolic.py` e finiscono in `content/fighter.json`, file generato: non va modificato a mano. Dopo una modifica: `UV_PROJECT_ENVIRONMENT=.venv uv run --project server python scripts/fighter_content.py`.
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

## Regole semplici (8 dicembre 2026)

Dopo la prima prova, la matematica del gioco normale è «secca»: una regola per volta, niente funzioni composte.

| Famiglia                           | Esempi                                        | Personaggio favorito |
| ---------------------------------- | --------------------------------------------- | -------------------- |
| Polinomi, al massimo 3 termini     | `x² − 5x + 2`, `3x⁵ − 4x³ + 2x`               | nessuno              |
| Prodotti di due fattori elementari | `x·sin x`, `x²·eˣ`, `sin x·cos x`             | Leibniz              |
| Quozienti semplici                 | `x/(x+1)`, `sin x / x`, `eˣ/(x+1)`            | Quotient             |
| Goniometriche secche               | `2 sin x − 3 cos x`, `3 sin x − 2 cos x + x²` | Catena               |
| Log / esp secchi                   | `3 ln x − 2eˣ`, `2eˣ + 5 ln x − x³`           | Logaritmica          |
| **Boss**: composte                 | `sin(3x)`, `(2x+1)³`, `ln(x²+1)`, `e^{x²}`    | Catena               |

Le funzioni composte restano per più avanti: nella demo compaiono solo come boss, inviati da una combo di 5 o più, sempre difficili. Catena, il personaggio delle composte, favorisce anche le goniometriche per non restare senza terreno. `server/tests/test_fighter_content.py` fa rispettare queste regole: polinomi con al massimo tre termini, prodotti di due fattori elementari, nessuna funzione con argomento diverso da `x` fuori dai boss.

## Scelte della demo

- **Mazzo condiviso.** Le caselle (famiglia, difficoltà) escono nella stessa sequenza per i due giocatori, come i pezzi di un puzzle-battler; l'esercizio dentro la casella è diverso per ciascuno, così non si copia dallo schermo accanto. Famiglie a gruppi di cinque (una per tipo), difficoltà a gruppi di sei (3 facili, 2 medie, 1 difficile).
- **Errore.** Risposta sbagliata: combo azzerata, stesso esercizio, nessun punto tolto. Formula incompleta o non supportata: solo un messaggio, la combo resta (non è un errore di matematica).
- **Passa.** Aggiunto rispetto alla specifica: senza, un esercizio bloccante fermerebbe il giocatore per tutta la partita. Costa la combo, mostra la soluzione dell'esercizio lasciato.
- **Punteggio.** `base × moltiplicatore combo × (1,15 se famiglia favorita)`, arrotondato; bonus velocità disattivato (`speedBonus: 1`).
- **Barra.** +15 per risposta corretta, +5 da combo 3 in su, +5 sugli esercizi difficili; massimo 100.
- **Attacchi.** Combo 3 → media, 4 → difficile, 5+ → boss (una funzione composta). Entrano in una coda di massimo 2; oltre, l'attacco è parato. Alzano la difficoltà del prossimo esercizio, mai di quello in corso, e non la abbassano mai.
- **Tecniche speciali.** Ognuna rivela un passaggio diverso e precompila la risposta quando c'è uno schema unico: Scomposizione `f'g` (resta `fg'`), Numeratore `f'g` e il denominatore (resta `fg'`), Trasformazione la derivata dei termini in ln ed eˣ (sui boss ln/esp la derivata esterna; resta il resto), Derivata interna `u'` sui boss, altrimenti la derivata dei termini in seno e coseno. Se l'esercizio corrente non ha quel passaggio, il personaggio lo sostituisce con uno della sua famiglia di pari difficoltà («porta lo scontro sul suo terreno»), mai con un boss, e poi rivela.
- **CPU.** Livelli della specifica (9–12 s/70%, 6–9 s/80%, 4–6 s/90%), modificati in modo uguale per tutti: difficoltà (tempo ×0,8/1/1,3; accuratezza +5/0/−8 punti), famiglia favorita (tempo ×0,8, +6 punti), passaggio rivelato (tempo ×0,6, +8 punti), nuovo tentativo dopo un errore (tempo ×0,5). Usa la tecnica speciale appena può con probabilità 35/60/90%. Vede solo il proprio esercizio.
- **Due giocatori sulla stessa macchina.** Un browser ha un solo focus di tastiera: con una sola tastiera fisica non si può scrivere in due campi insieme. Ogni pannello ha quindi il suo tastierino, che reagisce al `pointerdown` senza prendere il focus: su LIM o tablet multitouch giocano entrambi insieme; con un portatile, un giocatore usa la tastiera e l'altro il tastierino (squilibrato). Da decidere per la versione successiva: due dispositivi in rete locale, oppure turni.
- **Ritratti.** Provvisori, in CSS: tinta del personaggio e glifo della sua regola.

## Aperto

Tutto ciò che la specifica elenca al paragrafo 14, più: verifica SymPy via backend, input di due giocatori con una sola tastiera, attacchi a frammenti, calibrazione dei parametri CPU sui test con studenti.
