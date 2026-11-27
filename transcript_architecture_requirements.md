# Le Mille e Una Derivata — Scelte tecnologiche

Questo documento raccoglie le decisioni architetturali recuperate dalla conversazione di progetto e distingue le scelte già fatte dalle tecnologie complementari considerate o necessarie a completare l'architettura.

## Decisioni già prese

- Phaser 3 + HTML5 per il gioco.
- MathLive per l'editor matematico, sovrapposto al canvas Phaser.
- Python + FastAPI per il backend.
- SymPy per la verifica simbolica.
- Supporto mobile, con priorità all'orientamento verticale.
- Esercizi configurabili dal docente anno per anno, senza modificare il codice.

## 1. Architettura generale

**Stato:** scelta progettuale — applicazione web client-server.

Il gioco è accessibile da un normale browser, senza installazioni da parte dello studente. Il client gestisce la visualizzazione e le interazioni; il server si occupa della logica applicativa, della verifica matematica e della persistenza dei dati.

La separazione è importante: il gioco deve funzionare su dispositivi differenti e il sistema di verifica deve restare indipendente dalla grafica.

## 2. Frontend: HTML5 e Phaser 3

**Phaser 3** — motore di gioco 2D basato su HTML5 e JavaScript. **Stato:** scelta effettuata.

Phaser gestisce:

- stanze e ambientazioni;
- sprite, fondali e animazioni;
- oggetti interattivi, leve, porte e meccanismi;
- transizioni tra le stanze;
- interazioni con mouse e touch;
- adattamento della scena alle dimensioni dello schermo.

La scelta è coerente con un gioco a schermate fisse, con ambienti 2D e oggetti interattivi: non servono un motore 3D né un'applicazione desktop.

HTML5, CSS e JavaScript costituiscono la base dell'interfaccia web. Phaser gestisce il mondo di gioco, mentre gli elementi dell'interfaccia possono essere realizzati in HTML e CSS.

## 3. Editor matematico: MathLive

**MathLive** — editor di formule matematiche per il browser. **Stato:** scelta effettuata.

È un componente particolarmente importante: il giocatore deve poter inserire una derivata in forma matematica, non necessariamente digitare una stringa in una casella di testo tradizionale.

MathLive offre:

- inserimento di formule matematiche;
- gestione di frazioni, potenze, radicali e parentesi;
- tastiera matematica virtuale;
- supporto per i dispositivi touch;
- rappresentazioni esportabili come LaTeX e MathJSON.

### Integrazione con Phaser

Punto architetturale: **MathLive non va disegnato dentro il canvas Phaser**. L'editor è un elemento HTML sovrapposto al canvas.

Flusso:

1. Lo studente interagisce con un oggetto nella stanza.
2. Si apre il pannello dell'enigma.
3. MathLive permette di inserire la derivata.
4. La risposta viene inviata al backend.
5. Il backend verifica il risultato.
6. Phaser riceve l'esito e attiva il meccanismo corrispondente.

Questa separazione evita di dover implementare un editor matematico da zero.

## 4. Backend: Python e FastAPI

**FastAPI** — framework Python per le API. **Stato:** scelta effettuata.

Il backend è il punto centrale dell'applicazione. Le sue responsabilità:

- ricevere le risposte degli studenti;
- recuperare gli esercizi e le relative funzioni;
- verificare matematicamente le risposte;
- gestire capitoli, stanze e progressione;
- registrare tentativi e utilizzo degli indizi;
- salvare e recuperare i progressi;
- gestire account, classi e permessi;
- fornire le statistiche ai docenti.

FastAPI è adatto perché consente di realizzare API REST in tempi relativamente brevi, con validazione dei dati e documentazione automatica degli endpoint.

## 5. Motore matematico: SymPy

**SymPy** — libreria Python per il calcolo simbolico. **Stato:** scelta effettuata.

È il componente che rende possibile la verifica matematica degli enigmi. Il server conosce la funzione originale, per esempio:

\[
f(x)=3x^4-2x^2+5x
\]

e SymPy calcola la derivata attesa:

\[
f'(x)=12x^3-4x+5
\]

Quando lo studente invia la propria risposta, il backend la interpreta e la confronta con il risultato.

### Requisito fondamentale: equivalenza simbolica

Non si confrontano semplicemente le stringhe. Queste due espressioni, per esempio, rappresentano la stessa derivata:

\[
6x^2+6x \qquad 6x(x+1)
\]

Il sistema deve riconoscere l'equivalenza anche quando le espressioni sono scritte in forme differenti; SymPy lo permette attraverso la manipolazione simbolica. Vanno comunque gestiti con attenzione domini, singolarità, radicali e funzioni composte.

**Sicurezza:** le formule inviate dall'utente vanno interpretate da un parser controllato, senza `eval()` e senza eseguire codice arbitrario, con limiti di complessità e tempi massimi di calcolo.

## 6. Database: PostgreSQL

**PostgreSQL** — database relazionale. **Stato:** proposta architetturale.

Per la versione completa si propone PostgreSQL, che dovrà conservare:

- utenti e ruoli;
- classi e associazioni studente-docente;
- campagna, capitoli e stanze;
- enigmi e relative versioni;
- tentativi e risposte;
- indizi utilizzati;
- progressi e punteggi;
- statistiche didattiche.

Per la prima PoC potrebbe bastare SQLite, soprattutto se l'applicazione è usata inizialmente da pochi tester. Il passaggio a PostgreSQL ha senso quando si introdurranno le classi e l'uso contemporaneo da parte di più utenti: non serve complicare la prima implementazione con un'infrastruttura sovradimensionata.

## 7. Contenuti didattici: approccio data-driven

**Stato:** requisito già discusso — una delle scelte più importanti.

Gli esercizi non vanno codificati direttamente nelle scene del gioco: devono essere descritti da dati strutturati che contengono:

- funzione da derivare;
- dominio e variabile;
- capitolo e stanza di appartenenza;
- livello di difficoltà;
- regole di derivazione coinvolte;
- indizi graduati;
- tipologie di errore previste;
- punteggio.

Esempio:

```json
{
  "id": "c1-r2-e1",
  "function": "3*x^4 - 2*x^2 + 5*x",
  "variable": "x",
  "difficulty": 1,
  "hints": ["Osserva i singoli termini.", "Applica la regola delle potenze."],
  "feedback_profile": "power_rule"
}
```

Il formato definitivo andrà formalizzato e validato dal backend.

### Perché è importante

Il docente deve poter modificare gli esercizi anno per anno senza intervenire sul codice. In prospettiva servirà quindi un editor web dedicato che consenta di:

- creare nuovi esercizi;
- modificare le funzioni;
- cambiare la difficoltà;
- scrivere e modificare gli indizi;
- definire i feedback;
- provare gli esercizi prima della pubblicazione.

Gli esercizi pubblicati devono essere versionati, così le modifiche future non alterano i risultati storici degli studenti.

## 8. Supporto mobile e responsive design

**Stato:** requisito già discusso.

Il gioco deve funzionare su computer desktop, notebook, tablet e smartphone. Priorità precisa: **lo smartphone in verticale è un formato di riferimento**, non una versione ridotta del desktop.

Ne derivano alcune attenzioni:

- scene Phaser adattabili;
- interazioni touch;
- pulsanti sufficientemente grandi;
- MathLive con tastiera virtuale;
- pannello dell'enigma che non copra gli elementi essenziali;
- layout responsive;
- testi leggibili anche su schermi piccoli.

Non è stato scelto un framework CSS specifico: per la PoC si parte da CSS moderno (Grid e Flexbox), senza introdurre subito dipendenze aggiuntive.

## 9. Distribuzione e hosting

**Stato:** da definire.

La distribuzione avviene via web, su un dominio HTTPS. Proposta:

| Componente           | Distribuzione               |
| -------------------- | --------------------------- |
| Frontend             | Hosting statico             |
| Backend              | Servizio Python con FastAPI |
| Database             | PostgreSQL                  |
| Comunicazione        | API REST su HTTPS           |
| Ambiente di sviluppo | Docker Compose              |

Docker Compose può semplificare l'avvio locale di backend e database e rendere riproducibile l'ambiente di sviluppo.

Il provider di hosting non è ancora scelto. La scelta dovrà considerare soprattutto costo ricorrente, semplicità di gestione, backup, localizzazione dei dati e possibilità di migrazione.

Una PWA (Progressive Web App installabile dal browser) può essere valutata in seguito: non è necessaria per rendere il gioco fruibile via web.

## 10. Riepilogo delle tecnologie

| Livello           | Tecnologia                   | Stato       |
| ----------------- | ---------------------------- | ----------- |
| Motore 2D         | Phaser 3                     | Scelta      |
| Base web          | HTML5, CSS, JavaScript       | Scelta      |
| Editor matematico | MathLive                     | Scelta      |
| Backend           | Python + FastAPI             | Scelta      |
| Calcolo simbolico | SymPy                        | Scelta      |
| Database          | PostgreSQL                   | Proposta    |
| Database PoC      | SQLite                       | Alternativa |
| Formato contenuti | JSON validato                | Proposta    |
| Comunicazione     | REST + JSON                  | Proposta    |
| Deployment        | Docker Compose + hosting web | Proposta    |
| CSS               | CSS moderno                  | Proposta    |

## 11. Stack consigliato per la PoC

Per non disperdere energie, la prima versione parte da un insieme contenuto di dipendenze:

| Tecnologia       | Ruolo                                  |
| ---------------- | -------------------------------------- |
| Phaser 3         | Stanze e interazioni 2D                |
| MathLive         | Inserimento delle derivate             |
| Python + FastAPI | API e logica applicativa               |
| SymPy            | Verifica matematica                    |
| SQLite           | Persistenza iniziale, se necessaria    |

Il primo obiettivo tecnico è una singola stanza funzionante nel browser, anche graficamente molto semplice: il giocatore apre un dispositivo, inserisce una derivata con MathLive, FastAPI la passa a SymPy per la verifica e Phaser reagisce al risultato.

Se questo flusso funziona bene sia su desktop sia su smartphone in verticale, il nucleo tecnologico del progetto è validato. Tutto il resto — campagna, grafica, gestione delle classi e statistiche — potrà essere costruito sopra una base già verificata.
