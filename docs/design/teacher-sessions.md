# Accesso docente e sessioni di gioco

Stato: **prossimo passo, non ancora implementato**. Il pannello docente sarà la
seconda parte del prodotto, a `/docente/`, accanto al gioco (`docs/GIOCO.md`).
Richiede un backend ospitato online: GitHub Pages pubblica solo file statici.
I requisiti funzionali sono in
`docs/design/fonti/accesso-docente-e-sessioni.md`; le domande aperte in
`../domande_sessione_di_gioco.md`, fuori dal repository.

## Decisioni confermate

### Terminologia

- **Stanza** = room di gioco, nella gerarchia capitoli → stanze → enigmi.
- **Sessione** = la partita avviata dal docente ("stanza di gioco"), non l'aula
  fisica. Il vincolo di capienza (30 max, 15 attesi) è **per sessione**.
- "Quali livelli sbloccare" va letto come "quali **stanze** sbloccare".

### Ruoli e autenticazione

- Il docente accede con account Google (OAuth); è il solo a possedere un account.
- Gli studenti non hanno account: entrano con link + codice di sessione +
  nickname pseudonimo, coerente con GDD §12 (account pseudonimi, minimizzazione
  dei dati).

### Set di derivate

- Esistono un set di **default** e set alternativi nominati, scelti per
  sessione, con import/export. Coerente con i contenuti data-driven e versionati
  di `fonti/scelte-tecnologiche.md` §7: i set devono essere versionati, così una modifica successiva
  non altera i risultati storici delle sessioni già concluse.

### Formulario

- Il formulario fa parte della **biblioteca personale** del giocatore (GDD §8.2).
- Ha una **parte statica**: tabella delle regole di derivazione, sempre
  consultabile; è questa la parte che il docente può abilitare/disabilitare per
  sessione.
- **Arricchimento (proposta da validare):** stanza dopo stanza il formulario si
  arricchisce del "richiamo teorico" (indizio di livello 2) quando lo studente
  risponde correttamente.
- **Note a mano libera** (annotazioni personali sulle trappole più comuni):
  lasciate libere, senza vincoli per ora.

## Implicazioni sullo schema dati

Il GDD §11.1 non copre la sessione multigiocatore. Servono entità aggiuntive:

- `sessions`: sessione di gioco (codice, config, stato, tempi, docente).
- `session_players`: studente → sessione, con nickname modificabile dal docente.
- `derivative_sets`: set di derivate nominati (incluso "default"), versionati.
- `session_configs` (o campi su `sessions`): stanze sbloccate, suggerimenti e
  formulario abilitati, tempo massimo.
- collegamento `attempts → session` e `attempts → session_player` per il
  monitoraggio "errori per enigma" (il backend espone già `feedback_category`).
- identità docente via OAuth Google, mappata su `users`.

## Sicurezza e privacy (requisiti da dettagliare)

- Il codice di sessione non deve essere banalmente indovinabile: definire
  lunghezza, entropia, scadenza, rigenerazione e unicità tra docenti.
- Servono azioni di moderazione: rimozione/espulsione di un giocatore e
  moderazione dei nickname (oggi il docente può solo rinominare).
- Comportamento al raggiungimento della capienza (30) da definire.
- Dati di minori: retention, cancellazione e visibilità dei dati vanno verificati
  rispetto alle policy dell'istituto (GDD §12).
- Il monitoraggio live richiede tempo reale (WebSocket/SSE o polling): scelta
  tecnica ancora aperta.

## Questioni aperte

- **Podio pubblico:** valutare se la classifica proiettata debba essere
  opzionale o anonimizzabile, in tensione con il principio GDD §10.1 ("il
  punteggio non misura l'apprendimento") e con §9 (progressione non punitiva).
- **Coerenza punteggi:** se il docente disabilita i suggerimenti, il criterio
  "risposta senza indizi" (§9.1) perde significato; da armonizzare.
- **Ciclo di vita:** comportamento alla chiusura per chi sta ancora risolvendo un
  enigma, eventuale pausa/riprendi lato docente.
- **Formato di export:** CSV (come da GDD §12) o JSON; elenco esatto dei campi.

## Meccanismi segreti

`content/campaign.json` conserva un meccanismo segreto per capitolo (`secret:
true`). Il backend li sa già verificare; il gioco per ora li esclude da scena,
punteggio e completamento. Il pannello docente deciderà se attivarli per una
sessione.

Allo stesso modo il docente sceglie, per sessione, se ci sono le **stanze
extra** (tesoro, Madrasa e le prossime): sono facoltative e si aprono dal
meccanismo segreto della sala di cui approfondiscono il tema. Stanze extra e
meccanismi segreti alimentano il bottino del ladro, che si vede solo nel
finale e si misura su quello che la sessione rendeva disponibile
(`campaign.md`, sezione 0). Senza docente, per ora, le stanze extra sono
aperte (decisione del 10 dicembre 2026).

## Duello del bazar (bonus stage)

Il docente sceglie per sessione i parametri del duello del bazar
(`duello-del-bazar.md`), richiesti l'11 dicembre 2026. Nel pannello: una
scheda «Duello del bazar» con tre controlli.

| Controllo                   | Valori                       | Predefinito |
| --------------------------- | ---------------------------- | ----------- |
| Duello                      | acceso / spento              | acceso      |
| Bonus della risposta giusta | facile / normale / difficile | normale     |
| Durata                      | 20 / 30 / 45 secondi         | 45 secondi  |

Accanto al bonus la scheda dice in chiaro cosa serve per vincere,
qualunque sia la durata (più secondi danno solo più tempo per pensare):

- **facile:** tre risposte giuste, anche sparse;
- **normale:** quattro di fila o cinque sparse;
- **difficile:** cinque di fila o sette sparse.

Con il duello spento il finale è quello standard, a mani vuote (decisione
dell'11 dicembre 2026), e negli Specchi il Visir non fa l'eco del duello. Gli
esercizi del duello seguono i temi sbloccati nella sessione.

Il pannello non esiste ancora. Il gioco legge già queste impostazioni
(`game/config/session.ts`) da `localStorage`, chiave `palazzo-derivate:sessione`:

```json
{ "duello": { "attivo": true, "livello": "facile", "secondi": 45 }, "temi": ["monomi"] }
```

Quando ci sarà il pannello, la sessione arriverà dal backend allo stesso
formato. Ogni valore sconosciuto torna al predefinito. Per provare senza
pannello: `?duello=facile` (o `normale`, `difficile`). Le tarature stanno in
`DUEL_LEVELS` (`fighter/duel.ts`).

## Capitoli aperti

Oggi i capitoli si aprono in sequenza e `?stanza=` apre un capitolo anche se è
chiuso (scorciatoia di revisione). Il pannello docente potrà scegliere quali
capitoli sono disponibili in una sessione.
