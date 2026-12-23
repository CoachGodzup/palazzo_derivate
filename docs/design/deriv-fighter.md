# Deriv Fighter — demo

Picchiaduro matematico 1 contro 1, progetto autonomo che riusa il motore del Palazzo. Specifica di partenza: `docs/design/fonti/deriv-fighter-spec-demo.md` (v0.1, 8 dicembre 2026). Questo documento registra come la demo l'ha interpretata e cosa resta aperto.

## Avvio

```bash
make fighter            # oppure: npm run fighter  → http://localhost:5174
npm run build:fighter   # build statica in dist-fighter/ (non pubblicata con il Palazzo)
```

Nessun backend: la verifica è locale. `?seme=123` rende la partita riproducibile; `?debug` espone lo stato in `window.derivFighter`.

## Integrazione con il Palazzo

- **Esercizi.** `scripts/fighter_content.py` contiene 48 funzioni: 40 a regola secca in 5 famiglie più 8 boss, con la loro struttura (fattori, numeratore/denominatore, fattore goniometrico o log/esp, funzione interna dei boss). Derivate, LaTeX e passaggi delle tecniche li calcola `server/app/symbolic.py` e finiscono in `content/fighter.json`, file generato: non va modificato a mano. Dopo una modifica: `UV_PROJECT_ENVIRONMENT=.venv uv run --project server python scripts/fighter_content.py`.
- **Controllo.** `server/tests/test_fighter_content.py` ricontrolla con SymPy ogni derivata, la whitelist del parser e la regola didattica (nessun passaggio rivelato equivale alla derivata intera). `tests/fighter.test.ts` controlla che la verifica di prova accetti ogni derivata attesa.
- **Verifica delle risposte.** `fighter/check.ts` (`checkDerivativeAnswer`) chiama `verifyDerivative` di `shared/verify.ts`: equivalenza su punti campione, mai confronto di stringhe. Il passaggio alla verifica SymPy del backend richiederà un endpoint per esercizi che non stanno nella campagna e cambierà solo questo adapter.
- **Input.** MathLive e `PAD_ROWS` di `shared/keyboard.ts`; suoni Kenney già in `game/assets/audio/sfx`.
- **Musica.** _The Shadow of the Caliph_ (gritz16, generato con Suno), in `fighter/assets/music/`, normalizzato a −18 LUFS e 128 kbps come il brano del prologo; crediti in `fighter/CREDITS.md`. Parte da capo con «Combatti!» (gesto dell'utente, richiesto dai browser), va in loop sotto gli effetti (volume 0,32) e sfuma allo scadere del tempo. Nella selezione due interruttori, salvati in `localStorage`: «Audio» spegne tutto, «Musica» solo il brano.
- **Nessuna modifica al Palazzo**: nuovi file in `fighter/`, `vite.fighter.config.ts`, script npm e target `make fighter`.

## Architettura

| Modulo                    | File                                                       | Ruolo                                                                      |
| ------------------------- | ---------------------------------------------------------- | -------------------------------------------------------------------------- |
| Derivative Engine (riuso) | `shared/verify.ts`, `server/app/symbolic.py`                 | verifica, derivate, passaggi                                               |
| Battle Engine             | `fighter/battle.ts`                                        | stato, timer, punti, combo, catena, barra, attacchi, vincitore; niente DOM |
| Bilanciamento             | `fighter/config.ts`                                        | tutti i numeri della specifica in un posto                                 |
| Generatore                | `fighter/exercises.ts`                                     | mazzo condiviso, scelta degli esercizi                                     |
| Character System          | `fighter/characters.ts`                                    | personaggi come dati, abilità registrate per id                            |
| CPU Controller            | `fighter/cpu.ts`                                           | tempi e accuratezza con parametri espliciti                                |
| UI                        | `fighter/main.ts`, `fighter/panel.ts`, `fighter/style.css` | selezione, arena, risultati                                                |

## Una regola secca per esercizio (8 dicembre 2026)

Dopo le prime prove: per il flow ogni esercizio chiede una regola sola. Niente somme di più termini e niente funzioni composte nel gioco normale.

| Famiglia                                                | Esempi                                     | Personaggio favorito |
| ------------------------------------------------------- | ------------------------------------------ | -------------------- |
| Potenze, con un coefficiente                            | `x⁵`, `3x⁴`, `√x`, `4/x²`, `x^{2/3}`       | nessuno              |
| Goniometriche                                           | `sin x`, `−2 cos x`, `5 cos x`             | Catena               |
| Log / esp                                               | `eˣ`, `3 ln x`, `−2 ln x`                  | Logaritmica          |
| Prodotti: una regola del prodotto su fattori elementari | `x·eˣ`, `x²·sin x`, `eˣ·cos x`             | Leibniz              |
| Quozienti: una regola del quoziente                     | `x/(x+1)`, `sin x / x`, `eˣ/(x+1)`         | Quotient             |
| **Boss**: composte con funzione interna lineare         | `sin(3x)`, `e^{2x}`, `(2x+1)³`, `ln(2x+1)` | Catena               |

Potenze, goniometriche e log/esp hanno solo livelli facile e medio (con le potenze negative e frazionarie anche difficile); quando il mazzo chiede una casella che la famiglia non ha, esce un esercizio di pari difficoltà di un'altra famiglia. I boss arrivano solo con una combo di 5 o più e valgono come esercizi difficili.

**Tecniche speciali solo dove servono.** Su un termine solo rivelare un passaggio vorrebbe dire dare la soluzione, quindi la tecnica lavora solo su prodotti, quozienti e boss. A barra piena, se l'esercizio non ha il passaggio giusto, la barra resta carica e dice cosa aspetta («Carica · aspetta un prodotto»); il pulsante si accende quando arriva il bersaglio. Anche la CPU la usa solo lì. Nessuno scambio di esercizio.

`server/tests/test_fighter_content.py` fa rispettare queste regole: un termine elementare con coefficiente per potenze, goniometriche e log/esp; due fattori elementari per i prodotti; numeratore e denominatore con al massimo due termini elementari per i quozienti; boss con `u'` costante.

## Flow a catena (9 dicembre 2026)

La partita non è più una successione di esercizi interi: è una **catena di
derivate**. Ogni turno arriva un solo termine — un atomo con una regola secca —
e il giocatore scrive solo la derivata di quel termine. La derivata accumulata
resta a schermo, in sola lettura, e cresce di un addendo a ogni risposta
corretta. La combo è la striscia di risposte consecutive; la catena è il lavoro
che resta.

Decisioni:

- **La somma è presentazione, l'atomo è l'esercizio.** Il livello superiore
  della catena è additivo (la derivata di una somma è la somma delle derivate);
  dentro il singolo termine valgono prodotto, quoziente e catena. Non si insegna
  «derivo tutto pezzo per pezzo»: un prodotto resta un prodotto.
- **Le composte sono spike, non pane quotidiano.** A combo 3 il termine
  successivo è medio, a 4 difficile, e ogni 5 risposte consecutive arriva una
  funzione composta (la famiglia boss). Il termine in corso non cambia mai.
- **Sessanta secondi.** La durata resta quella della demo; l'idea di una catena
  «lunghissima» si ottiene con la continuità, non allungando il timer.
- **Niente `tan`.** La whitelist del parser resta `x, sqrt, exp, ln, sin, cos`.
  Aggiungere la tangente è un lavoro a sé (parser, derivate, contenuti, test) e
  non serve per validare il flow.
- **Errore e «Passa».** Entrambi azzerano la combo, aggiungono la soluzione alla
  catena in rosso e cambiano termine (sezione «Errore e «Passa» sono didattici»).
- **Attacchi in pausa, non cancellati.** `BALANCE.attacksEnabled` è `false`; il
  motore accetta `BattleOptions.attacks` per riattivarli nei test o in una
  versione futura. Con gli attacchi spenti la difficoltà sale da sola con la
  combo (`chainEscalation`), con gli attacchi accesi torna la coda degli attacchi
  ricevuti.

Il pannello mostra la catena sopra il termine da derivare, con il conteggio dei
termini; su schermi stretti la striscia scorre in orizzontale e resta ancorata
all'ultimo addendo. Nei risultati compare il numero di termini in catena; il
recap della derivata completa è il prossimo passo naturale.

## Roster della demo: monomi, 1/x, sin x, cos x, eˣ, ln x (10–11 dicembre 2026)

Le derivate complete erano troppo complicate per una prima demo. Per ora il
mazzo contiene solo:

- **monomi** `c·xⁿ` con `n` intero da 1 a 8 e un coefficiente intero
  (`x⁵`, `3x⁴`, `−2x³`, `7x`);
- **`sin x`, `cos x`, `eˣ`**, anche con un coefficiente intero (`−sin x`,
  `3 sin x`, `−6 cos x`, `4 eˣ`);
- **`1/x` e `ln x`** (aggiunti l'11 dicembre), anche loro con al più un
  coefficiente intero (`−1/x`, `8/x`, `−ln x`, `10 ln x`): restano monomi
  semplici, con un solo parametro numerico.

Niente somme, prodotti, quozienti, funzioni composte, boss, altri esponenti
negativi (`4/x²`) o frazionari (`√x`).

- **Interruttore.** `MODE.demoOnly` in `fighter/config.ts`, acceso. Gli altri
  esercizi restano in `content/fighter.json` (81 in tutto, 50 con `demo: true`,
  calcolato da `scripts/fighter_content.py`); per riaccenderli basta metterlo a
  `false`.
- **Famiglie.** Il mazzo alterna potenze (con `c/x`), goniometriche e log/esp
  (`eˣ` e `ln x`). Le goniometriche e `eˣ` hanno anche due esercizi difficili (coefficiente
  grande o negativo), così ogni casella ha un esercizio del suo livello.
- **Difficoltà.** La difficoltà sale con la combo (media a 3, difficile da 4 in
  su); a combo 5 non arriva più il boss e il termine resta difficile.
- **Personaggi e tecniche.** Le tecniche speciali lavorano su prodotti,
  quozienti e boss, quindi nel roster non hanno bersagli: la barra si carica e
  resta in attesa. Restano i bonus per famiglia (Catena sulle goniometriche,
  Logaritmica su `eˣ`). Da decidere se nascondere personaggi e barra nella demo.
- **Test.** I test del gioco completo girano con l'interruttore spento; il
  blocco «roster della demo» in `tests/fighter.test.ts` lo riaccende e controlla
  che per 60 turni escano solo esercizi del roster, delle tre famiglie.

### La somma dentro il campo di risposta (10 dicembre 2026)

Nel pannello del giocatore la derivata accumulata non sta più in una striscia
separata: è il prefisso della riga di risposta, `f′(x) = (−12x³) + 3 cos x + … +`,
e il giocatore scrive il nuovo termine dopo il «+», nella stessa cornice. I
termini restano di sola lettura; con molti addendi la parte già scritta scorre in
orizzontale e sfuma a sinistra. Su pannelli stretti (sotto i 900 px) la somma
sta sopra e la riga dove si scrive sotto, nella stessa cornice. Il conteggio
(«Catena · N») passa sotto l'esercizio. Il pannello della CPU, che non scrive,
mantiene la striscia sopra l'esercizio.

### Errore e «Passa» sono didattici (10 dicembre 2026)

Una risposta sbagliata non lascia più lo stesso termine: la combo si azzera, la
**soluzione entra nella catena in rosso** (sottolineata a tratteggio, con un
lampo che sfuma) e arriva un termine diverso (mai lo stesso appena sbagliato).
Sotto il campo compare «Non ancora. Era: …» con la soluzione in rosso, che
sfuma da sola in qualche secondo. «Passa» fa lo stesso (la soluzione compare in
rosso e sfuma). La catena distingue i due casi con `ChainTerm.missed` (sbagliato)
rispetto al solo `skipped` (passato) per tooltip e statistiche, ma li disegna
allo stesso modo. Così ogni occasione di errore mostra la derivata giusta, e
resta nella somma finale come traccia di cosa non si sapeva.

## Scelte della demo

- **Mazzo condiviso.** Le caselle (famiglia, difficoltà) escono nella stessa sequenza per i due giocatori, come i pezzi di un puzzle-battler; l'esercizio dentro la casella è diverso per ciascuno, così non si copia dallo schermo accanto. Famiglie a gruppi di cinque (una per tipo), difficoltà a gruppi di sei (3 facili, 2 medie, 1 difficile).
- **Errore.** Risposta sbagliata: combo azzerata, nessun punto tolto; dal 10 dicembre 2026 si comporta come «Passa» (vedi sotto): la soluzione entra nella catena e arriva un altro termine. Formula incompleta o non supportata: solo un messaggio, la combo resta (non è un errore di matematica).
- **Passa.** Aggiunto rispetto alla specifica: senza, un termine bloccante fermerebbe il giocatore per tutta la partita. Costa la combo e aggiunge la soluzione alla catena, marcata come passata.
- **Punteggio.** `base × moltiplicatore combo × (1,15 se famiglia favorita)`, arrotondato; bonus velocità disattivato (`speedBonus: 1`).
- **Barra.** +15 per risposta corretta, +5 da combo 3 in su, +5 sugli esercizi difficili; massimo 100.
- **Attacchi.** In pausa dal 9 dicembre 2026 (`BALANCE.attacksEnabled: false`). Il codice resta: combo 3 → media, 4 → difficile, 5+ → boss (una funzione composta), in una coda di massimo 2. Con gli attacchi spenti la stessa scala alza il termine successivo del giocatore (`chainEscalation`), con il boss ogni 5 risposte consecutive.
- **Tecniche speciali.** Ognuna rivela un passaggio diverso e precompila la risposta quando c'è uno schema unico: Scomposizione `f'g` dei prodotti (resta `fg'`), Numeratore `f'g` dei quozienti e il denominatore (resta `fg'`), Trasformazione la derivata del fattore ln o eˣ (sui boss ln/esp la derivata esterna), Derivata interna `u'` sui boss, altrimenti la derivata del fattore seno o coseno. Si usano solo dove il passaggio esiste.
- **CPU.** Livelli della specifica (9–12 s/70%, 6–9 s/80%, 4–6 s/90%), modificati in modo uguale per tutti: difficoltà (tempo ×0,8/1/1,3; accuratezza +5/0/−8 punti), famiglia favorita (tempo ×0,8, +6 punti), passaggio rivelato (tempo ×0,6, +8 punti), nuovo tentativo dopo un errore (tempo ×0,5). Usa la tecnica speciale appena può con probabilità 35/60/90%. Vede solo il proprio esercizio.
- **Due giocatori sulla stessa macchina.** Un browser ha un solo focus di tastiera: con una sola tastiera fisica non si può scrivere in due campi insieme. Ogni pannello ha quindi il suo tastierino, che reagisce al `pointerdown` senza prendere il focus: su LIM o tablet multitouch giocano entrambi insieme; con un portatile, un giocatore usa la tastiera e l'altro il tastierino (squilibrato). Da decidere per la versione successiva: due dispositivi in rete locale, oppure turni.
- **Ritratti.** Provvisori, in CSS: tinta del personaggio e glifo della sua regola.

## Aperto

Tutto ciò che la specifica elenca al paragrafo 14, più: recap della catena completa nei risultati, verifica SymPy via backend, input di due giocatori con una sola tastiera, attacchi a frammenti, calibrazione dei parametri CPU sui test con studenti. `tan` resta fuori dalla whitelist finché il programma della classe non lo richiede.

## Seno: «sen» (10 dicembre 2026)

In italiano il seno si scrive **sen**. Per il motore `sen` e `sin` sono la stessa
funzione: `shared/verify.ts` (client) e `server/app/symbolic.py` (whitelist) li
accettano entrambi. MathLive manda `sen(x)` come `s e n(x)`: il client toglie gli
spazi, il server ricompone le lettere (nessun nome ammesso contiene una `s`
sola). Il tasto del tastierino è «sen», digitando `sen` il campo lo trasforma in
operatore (`enableItalianSine` in `shared/keyboard.ts`), e il LaTeX generato da
`scripts/fighter_content.py` scrive `\operatorname{sen}` (solo nel testo
mostrato, mai nelle formule da verificare). Test: `tests/campaign.test.ts`,
`server/tests/test_sen.py`. Restano da allineare i LaTeX della campagna del
Palazzo (`content/campaign.json`), che mostrano ancora `\sin`.

## Roster di matematici (9 dicembre 2026)

Il roster dei quattro personaggi-tecnica è sostituito da **24 matematici** di tutto il mondo, ciascuno con il ritratto preso da Wikipedia/Wikimedia Commons (`fighter/assets/portraits/`, crediti in `fighter/CREDITS.md`) e una breve descrizione in selezione. Aree: Europa 11 (Pitagora, Euclide, Archimede, Fibonacci, Newton, Leibniz, Euler, Noether, Germain, Agnesi, Kovalevskaja), mondo islamico 4 (al-Khwarizmi, Omar Khayyam, Ibn al-Haytham, al-Biruni), Africa 2 (Ipazia, Angela Tabiri), Americhe 3 (Johnson, Blackwell, Robinson), Asia 4 (Liu Hui, Zu Chongzhi, Chen Jingrun, Ramanujan). Sette donne. Griglia di selezione a 6 colonne × 4 righe, stile Street Fighter: due cursori (G1 ciano, G2/CPU rosa), anteprima grande ai lati con nome, anni e descrizione.

**Nessun potere per ora**: `ability`, `favoredFamilies` e `passiveBonus` sono opzionali in `Character`; senza `ability` la barra speciale e il pulsante «Speciale» non compaiono, non c'è bonus sulla famiglia. Il motore resta intatto, i test usano personaggi di prova con i poteri. Prossimo passo deciso: stance statica, guadagna punto, perdi punto, vinci, perdi.

Da verificare: la scheda di Angela Tabiri (nessuna pagina su en.wikipedia, solo Wikidata «matematica ghanese» e la foto su Commons); il ritratto di Ipazia è la figura tradizionalmente identificata nella «Scuola di Atene» di Raffaello.
