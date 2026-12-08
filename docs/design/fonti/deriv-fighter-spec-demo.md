# Deriv Fighter — Specifica della demo

**Versione:** 0.1  
**Tipo:** prototipo giocabile di un picchiaduro matematico 1 contro 1  
**Relazione con Il Palazzo delle Derivate:** progetto autonomo che riutilizza il motore matematico e, dove possibile, i componenti di verifica già sviluppati.

---

## 1. Visione

Deriv Fighter è un gioco competitivo a tempo in cui due giocatori — oppure un giocatore e la CPU — si affrontano risolvendo derivate.

Il riferimento di ritmo e struttura è quello dei versus arcade e dei puzzle-battler come Puzzle Bobble: due aree di gioco affiancate, un timer condiviso, combo, attacchi e abilità speciali.

La matematica è il sistema di combattimento: i giocatori non si limitano a rispondere a quiz, ma costruiscono vantaggi attraverso la scelta del personaggio, la padronanza di determinate famiglie di derivate e l'uso tattico delle abilità.

### Principi di design

1. **Ritmo arcade:** partite brevi, intense, senza schermate o conferme superflue.
2. **Errore non punitivo:** una risposta errata non sottrae punti e non blocca il giocatore; interrompe soltanto la combo.
3. **Competenza prima della fortuna:** gli esercizi e gli attacchi devono essere bilanciati e comprensibili.
4. **Personaggi con identità meccanica:** ogni combattente ha una specializzazione e una tecnica speciale.
5. **Un solo motore matematico:** generazione, parsing e verifica delle derivate devono riutilizzare il motore del Palazzo, evitando implementazioni divergenti.

---

## 2. Obiettivo della demo

Realizzare una prima versione giocabile che permetta di verificare rapidamente se il ciclo di gioco è divertente e leggibile.

### Funzionalità incluse

- Partita 1 contro 1 in locale, con due giocatori sulla stessa macchina.
- Modalità giocatore contro CPU.
- Partita a tempo di **60 secondi**.
- Due pannelli di gioco affiancati.
- Selezione di un personaggio per ciascun giocatore.
- Esercizi di derivazione generati da un insieme controllato.
- Verifica delle risposte tramite il motore del Palazzo, se integrabile.
- Punteggio, combo e barra speciale.
- Abilità speciale specifica per personaggio.
- Attacchi che inviano all'avversario esercizi o varianti più impegnative.
- Schermata finale con punteggio, statistiche e vincitore.

### Fuori scope per la demo

- Multiplayer online e matchmaking.
- Account, classifiche online e salvataggi cloud.
- Progressione, sblocco di personaggi o cosmetici.
- Modalità torneo o classroom.
- Lore, storia e dialoghi.
- Bilanciamento competitivo definitivo.

La demo deve privilegiare un ciclo completo e funzionante rispetto alla quantità di contenuti.

---

## 3. Ciclo di gioco

1. I giocatori selezionano i personaggi.
2. Parte un conto alla rovescia breve (3, 2, 1).
3. Entrambi ricevono un esercizio.
4. Ogni giocatore inserisce la derivata e la invia.
5. Una risposta corretta assegna punti, incrementa la combo e carica la barra speciale.
6. Le combo sufficientemente lunghe generano un attacco contro l'avversario.
7. Il giocatore può attivare la tecnica speciale quando la barra è piena.
8. Gli attacchi ricevuti rendono più impegnativo il successivo esercizio, senza impedire di giocare.
9. A 60 secondi la partita termina immediatamente.
10. Vince chi ha totalizzato più punti.

**Regola fondamentale:** non fermare il timer quando un giocatore sbaglia, usa un'abilità o riceve un attacco.

---

## 4. Schermata di gioco

### Layout

Interfaccia orizzontale, leggibile su desktop.

- Barra superiore: timer centrale e punteggi dei due giocatori.
- Area sinistra: giocatore 1.
- Area destra: giocatore 2 / CPU.
- Ogni area contiene:
  - nome e ritratto del personaggio;
  - specializzazione;
  - esercizio corrente;
  - campo di risposta;
  - pulsante/invio della risposta;
  - indicatore combo;
  - barra speciale;
  - indicatore degli attacchi in arrivo.

### Gerarchia visiva

L'esercizio e il campo di risposta devono essere gli elementi più evidenti. Punteggio, timer, combo e barra speciale devono essere leggibili con un colpo d'occhio.

Non sovraccaricare la schermata con animazioni o decorazioni che ostacolino la lettura delle formule.

### Direzione artistica provvisoria

- Estetica da versus arcade.
- Interfaccia scura, contrastata, con accenti cromatici distinti per i due giocatori.
- Ritratti dei personaggi in stile fighting game.
- Effetti brevi e leggibili per combo, attacchi e tecniche speciali.
- La matematica deve apparire come parte del mondo di gioco, non come una scheda scolastica.

Non è necessario realizzare illustrazioni definitive nella demo: placeholder coerenti sono sufficienti.

---

## 5. Personaggi e specializzazioni

Il personaggio determina il modo in cui il giocatore ottiene vantaggi. Tutti i personaggi possono affrontare tutte le famiglie di esercizi: la specializzazione è un bonus, non una limitazione.

Per il prototipo usare quattro personaggi. I nomi sono provvisori.

### 5.1 Leibniz — prodotti

- **Famiglia favorita:** prodotti di funzioni.
- **Bonus passivo:** +15% punti per le risposte corrette agli esercizi classificati come prodotto.
- **Tecnica speciale — Scomposizione:** rivela/risolve uno dei due contributi della regola del prodotto nell'esercizio corrente.
- **Identità di gioco:** combo regolari e affidabili.

### 5.2 Quotient — quozienti

- **Famiglia favorita:** quozienti di funzioni.
- **Bonus passivo:** +15% punti per le risposte corrette agli esercizi classificati come quoziente.
- **Tecnica speciale — Numeratore:** risolve un passaggio intermedio della regola del quoziente, ad esempio uno dei contributi al numeratore.
- **Identità di gioco:** esercizi più impegnativi e attacchi incisivi.

### 5.3 Logaritmica — logaritmi ed esponenziali

- **Famiglie favorite:** logaritmi ed esponenziali.
- **Bonus passivo:** +15% punti per le risposte corrette in queste famiglie.
- **Tecnica speciale — Trasformazione:** risolve il blocco logaritmico/esponenziale di un esercizio composto.
- **Identità di gioco:** rapidità e precisione.

### 5.4 Catena — funzioni composte

- **Famiglia favorita:** funzioni composte e regola della catena.
- **Bonus passivo:** +15% punti per le risposte corrette in questa famiglia.
- **Tecnica speciale — Derivata interna:** risolve la derivata della funzione interna, lasciando al giocatore il completamento.
- **Identità di gioco:** versatilità sugli esercizi complessi.

### Nota di implementazione

La classificazione degli esercizi può includere più etichette. Per la demo, assegnare una famiglia primaria a ogni esercizio per applicare il bonus in modo non ambiguo. In seguito si potrà introdurre una classificazione multilabel con bonus parziali.

### Bilanciamento

- Tutti i personaggi possono risolvere tutti gli esercizi.
- I bonus passivi non devono rendere un personaggio dominante.
- Il generatore deve mantenere una distribuzione equilibrata delle famiglie, indipendente dal personaggio scelto.
- Le tecniche speciali aiutano su un passaggio, ma non devono completare automaticamente l'intero esercizio.

---

## 6. Punteggio e combo

### Punteggio base

Ogni esercizio ha un valore base in funzione della difficoltà.

Valori iniziali suggeriti:

| Difficoltà | Punti base |
|---|---:|
| Facile | 100 |
| Media | 150 |
| Difficile | 220 |

Formula concettuale:

`punti = punti_base × moltiplicatore_combo × bonus_personaggio × bonus_velocità`

Per la prima demo mantenere il bonus velocità contenuto o disattivato: la rapidità è già premiata dalla possibilità di risolvere più esercizi nei 60 secondi. Evitare che la velocità renda irrilevante la correttezza o la difficoltà.

### Combo

- Risposta corretta: combo incrementata di 1.
- Risposta errata: combo azzerata.
- Nessuna sottrazione di punti.
- Il tempo scaduto non deve consentire di completare risposte fuori partita.

Moltiplicatori iniziali suggeriti:

| Combo | Moltiplicatore |
|---:|---:|
| 1 | ×1 |
| 2 | ×1,25 |
| 3 | ×1,5 |
| 4 | ×1,75 |
| 5 o più | ×2 |

La combo deve essere visibile e avere un feedback audiovisivo crescente.

---

## 7. Barra speciale e abilità

Ogni personaggio dispone di una barra speciale condivisa come struttura, ma con un effetto diverso.

### Caricamento iniziale suggerito

- Risposta corretta: +15%.
- Ogni risposta corretta consecutiva oltre la seconda: +5% aggiuntivo.
- Esercizio difficile: eventuale bonus di +5%.
- Barra massima: 100%.

I valori sono parametri di bilanciamento, non vincoli definitivi.

### Attivazione

- La tecnica è utilizzabile solo al 100%.
- L'attivazione non mette in pausa la partita.
- L'effetto viene applicato all'esercizio corrente.
- La barra torna a zero dopo l'utilizzo.

### Regola didattica

La tecnica speciale non deve risolvere automaticamente tutta la derivata. Deve fornire un risultato intermedio corretto e lasciare al giocatore almeno una parte significativa del lavoro.

### Feedback

Mostrare:
- barra che si riempie;
- indicazione `SPECIAL READY`;
- breve animazione di attivazione;
- evidenziazione del passaggio matematico risolto;
- barra che si svuota dopo l'uso.

---

## 8. Attacchi tra giocatori

Le combo consentono di inviare all'avversario un attacco matematico.

### Proposta per la demo

| Evento | Effetto |
|---|---|
| Combo 3 | Invia un esercizio di difficoltà media |
| Combo 4 | Invia un esercizio difficile |
| Combo 5+ | Invia un esercizio difficile con una struttura composta |

L'attacco non deve essere un malus che blocca l'avversario. Deve modificare il suo prossimo esercizio, oppure aggiungere un elemento a un esercizio già generato.

### Principio di equità

- Non sovrascrivere un esercizio mentre il giocatore lo sta risolvendo.
- Gli attacchi entrano in una coda limitata.
- Stabilire un limite massimo di attacchi in coda (ad esempio 2).
- Evitare accumuli che producano esercizi irragionevolmente difficili.
- Un attacco non deve rendere impossibile la risposta entro il tempo della partita.

### Implementazione semplificata

Per la prima demo, l'attacco può semplicemente aumentare di un livello la difficoltà del prossimo esercizio dell'avversario. In una seconda iterazione si potrà passare a frammenti matematici che modificano la struttura dell'esercizio.

---

## 9. Generazione degli esercizi

Il generatore deve produrre esercizi controllati, classificati per famiglia e difficoltà.

### Famiglie della demo

1. Prodotti.
2. Quozienti.
3. Logaritmi.
4. Esponenziali.
5. Funzioni composte.

### Requisiti

Ogni esercizio dovrebbe avere almeno:

- identificativo;
- espressione originale;
- derivata attesa;
- famiglia primaria;
- eventuali famiglie secondarie;
- livello di difficoltà;
- passaggi intermedi utili alle abilità speciali;
- valore base in punti.

Esempio di struttura dati concettuale:

```js
{
  id: "product_001",
  expression: "(x^2 + 1) * ln(x)",
  expectedDerivative: "2*x*ln(x) + (x^2 + 1)/x",
  primaryFamily: "product",
  secondaryFamilies: ["logarithm"],
  difficulty: "medium",
  basePoints: 150,
  skillSteps: {
    productLeft: "2*x*ln(x)",
    productRight: "(x^2 + 1)/x"
  }
}
```

Questo è un esempio illustrativo: adattare il formato al motore effettivo del Palazzo.

### Verifica delle risposte

Riutilizzare il verificatore del Palazzo, se possibile.

Non implementare un confronto testuale ingenuo tra stringhe. Espressioni matematicamente equivalenti possono avere forme differenti.

Se il motore attuale non è integrabile direttamente, isolare un adapter:

```js
checkDerivativeAnswer(userInput, exercise)
```

L'adapter deve chiamare il verificatore esistente o, temporaneamente, una soluzione di verifica affidabile e circoscritta al set di esercizi della demo.

---

## 10. CPU

La CPU deve usare lo stesso generatore e lo stesso sistema di punteggio del giocatore.

Non deve barare né ricevere punti arbitrari.

### Parametri di difficoltà

| Livello | Tempo medio di risposta | Accuratezza obiettivo |
|---|---:|---:|
| Facile | 9–12 s | 70% |
| Normale | 6–9 s | 80% |
| Difficile | 4–6 s | 90% |

Questi valori sono indicativi e andranno calibrati sui test.

### Personalità matematica

La CPU sceglie un personaggio e tende a sfruttarne la specializzazione. Per esempio, un Leibniz risolve mediamente meglio e più rapidamente gli esercizi di prodotto.

La specializzazione della CPU deve essere applicata attraverso parametri trasparenti:
- probabilità di risposta corretta per famiglia;
- tempo di risposta per famiglia;
- frequenza d'uso della tecnica speciale;
- capacità di mantenere le combo.

La CPU non deve conoscere in anticipo gli attacchi del giocatore.

---

## 11. Architettura software suggerita

Separare il sistema in moduli indipendenti.

### A. Derivative Engine — riuso

Responsabilità:
- generazione degli esercizi, se già disponibile;
- parsing delle espressioni;
- verifica delle risposte;
- normalizzazione/equivalenza matematica;
- eventuale produzione di passaggi intermedi.

Non duplicare la logica matematica nel codice di Deriv Fighter.

### B. Battle Engine — nuovo

Responsabilità:
- stato della partita;
- timer;
- punteggi;
- combo;
- caricamento della barra speciale;
- attivazione delle abilità;
- gestione degli attacchi e della coda;
- determinazione del vincitore.

Il Battle Engine deve essere indipendente dall'interfaccia.

### C. Character System — nuovo

Ogni personaggio dovrebbe essere definito da dati e funzioni configurabili:

```js
{
  id: "leibniz",
  name: "Leibniz",
  favoredFamilies: ["product"],
  passiveBonus: 0.15,
  specialAbility: "product_decomposition"
}
```

Evitare di disseminare controlli del tipo `if (character === "leibniz")` in tutta l'applicazione. Usare un sistema di abilità registrate per identificativo.

### D. CPU Controller — nuovo

Responsabilità:
- selezione dell'esercizio;
- simulazione del tempo di risposta;
- probabilità di errore;
- scelta e attivazione delle abilità;
- comportamento coerente con il personaggio.

### E. UI — nuova

Responsabilità:
- selezione personaggi;
- schermata versus;
- campi di risposta;
- feedback visivo e sonoro;
- schermata risultati.

### Modello di stato indicativo

```js
GameState = {
  status: "menu", // menu | countdown | playing | finished
  remainingTime: 60,
  players: [
    {
      id: "p1",
      characterId: "leibniz",
      score: 0,
      combo: 0,
      specialMeter: 0,
      currentExercise: null,
      incomingAttacks: []
    },
    {
      id: "p2",
      characterId: "quotient",
      score: 0,
      combo: 0,
      specialMeter: 0,
      currentExercise: null,
      incomingAttacks: []
    }
  ]
}
```

Il modello è concettuale: adattarlo alla struttura del progetto e al framework esistente.

---

## 12. Sequenza di sviluppo consigliata

### Fase 1 — Prototipo del combattimento

- Layout con due pannelli.
- Due giocatori locali.
- Timer di 60 secondi.
- Esercizi e verifica delle risposte.
- Punteggio e combo.
- Schermata finale.

**Obiettivo:** verificare che risolvere derivate in competizione sia divertente anche senza personaggi e attacchi.

### Fase 2 — Personaggi

- Selezione di quattro personaggi.
- Bonus passivi per famiglia.
- Barra speciale.
- Quattro tecniche speciali funzionanti.

**Obiettivo:** verificare se la scelta del personaggio cambia davvero la strategia.

### Fase 3 — Attacchi

- Combo che generano attacchi.
- Coda degli attacchi.
- Aumento della difficoltà degli esercizi avversari.
- Feedback visivo.

**Obiettivo:** introdurre interazione diretta senza rendere frustrante la partita.

### Fase 4 — CPU

- Avversario controllato dal computer.
- Tre livelli di difficoltà.
- Personalità legate ai personaggi.
- Utilizzo delle tecniche speciali.

**Obiettivo:** rendere la demo giocabile anche da soli.

### Fase 5 — Rifinitura

- Animazioni.
- Effetti sonori.
- Bilanciamento.
- Statistiche di fine partita.
- Test con giocatori non coinvolti nello sviluppo.

---

## 13. Criteri di accettazione della demo

La demo è pronta quando:

- [ ] Si può avviare una partita senza configurazioni tecniche.
- [ ] Due giocatori possono giocare sulla stessa macchina.
- [ ] La CPU può sostituire il secondo giocatore.
- [ ] Il timer dura esattamente 60 secondi.
- [ ] Una risposta corretta assegna punti.
- [ ] Una risposta errata non sottrae punti.
- [ ] Una risposta errata interrompe la combo.
- [ ] Le combo applicano i moltiplicatori previsti.
- [ ] I bonus passivi dei personaggi funzionano.
- [ ] Le quattro abilità speciali hanno effetti distinti.
- [ ] La barra speciale si carica e si consuma correttamente.
- [ ] Gli attacchi modificano gli esercizi avversari senza bloccare il gioco.
- [ ] La partita termina allo scadere del timer.
- [ ] Il vincitore è determinato dal punteggio totale.
- [ ] La schermata finale mostra almeno punteggio, esercizi corretti, errori e combo massima.

---

## 14. Decisioni da non anticipare

Lasciare intenzionalmente aperti questi aspetti durante la prima implementazione:

- Nome definitivo dei personaggi e ambientazione narrativa.
- Stile grafico finale.
- Formula definitiva dei punteggi.
- Bilanciamento dei bonus.
- Attacchi basati su frammenti matematici anziché su aumento di difficoltà.
- Progressione e sblocco dei personaggi.
- Multiplayer online.
- Modalità classroom.

Non costruire sistemi complessi per funzionalità che non servono a verificare il prototipo.

---

## 15. Istruzioni operative per l'implementazione

Prima di scrivere codice:

1. Ispezionare il progetto del Palazzo delle Derivate e identificarne framework, struttura, motore matematico e componenti riutilizzabili.
2. Individuare il punto d'ingresso del generatore di esercizi e del verificatore delle risposte.
3. Verificare se il motore espone già classificazione per famiglie, difficoltà e passaggi intermedi.
4. Proporre un piano di integrazione che minimizzi le modifiche al Palazzo.
5. Implementare Deriv Fighter come modulo/progetto separato, se questa è la soluzione più pulita.

Durante lo sviluppo:
- mantenere il motore matematico come unica fonte di verità;
- tenere separati stato di gioco, logica di combattimento e interfaccia;
- usare dati configurabili per personaggi, esercizi e bilanciamento;
- evitare dipendenze o infrastrutture online nella demo;
- consegnare una versione avviabile e istruzioni chiare per eseguirla.

**Priorità assoluta:** prima un versus funzionante e divertente; poi personaggi, abilità, attacchi e rifinitura.
