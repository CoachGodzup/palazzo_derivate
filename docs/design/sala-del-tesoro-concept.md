# Sala del tesoro dei quaranta ladroni — concept visivo

Stato (9 dicembre 2026): **concept approvato dall'utente** (scelta C, con elementi di B). Cambia solo la messa in scena; esercizi, meccanismi (`chest`, `scale`, `casket`, `sesame`, `secret`) e id restano come in `campaign.md`, «Stanza segreta 1 — Sala del tesoro (invariata)».

## 1. Idea

Sotto il palazzo, dietro una porta che non compare su nessuna mappa, i quaranta ladroni non nascondevano soltanto un bottino: **ci vivevano**. La sala è una casa-grotta scavata nel tufo, imbiancata a calce, con nicchie, panche, tappeti, pentole di rame e, in mezzo, il bottino accatastato senza troppo ordine. Il tono è fiabesco e un po' comico: i ladroni erano gente di casa.

Un solo elemento solenne rompe la domesticità: **corone votive d'oro appese a catene** al soffitto della grotta, sopra l'accatastamento. Sono il vero tesoro, quello che non si porta via.

Il ladro del gioco esce «a mani vuote. Quasi» (outro di `s1`): le corone restano appese, lui prende solo una moneta.

## 2. Fonti reali

| Elemento                                                     | Riferimento                                                                                  |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| Grotta abitata, pareti imbiancate, nicchie, ambienti scavati | Cuevas del Sacromonte (Granada), Museo Cuevas del Sacromonte: casa, stalla, cucina           |
| Corone appese a catene, pendenti, oro e pietre               | Tesoro di Guarrazar (Guadamur, Toledo): corone votive visigote, tra cui quella di Recesvindo |
| Leggenda del tesoro nascosto sotto terra                     | Cueva de Hércules, Toledo (il tesoro di re Rodrigo)                                          |

Vincolo (dalla direzione artistica del palazzo): niente fantasy generico né grotta da videogioco. Si devono riconoscere le fonti, reinterpretate in chiave illustrativa e fiabesca come nelle altre sale.

## 3. Palette e luce

Calce bianco sporco · tufo ocra · terra bruciata · rame · oro caldo · rosso granato (tappeti) · un tocco di verde scuro (vasi).

- Tema: resta `officina` nei contenuti; l'ora è «Stanza segreta» (sottoterra).
- Luce: **solo uno spiraglio caldo in alto** (`style.md`, tabella delle ore), più il riverbero di una lampada a olio nelle nicchie. Un unico raggio sottile scende fino alle corone e le accende una alla volta, lentamente.
- Niente blu. Contrasto netto con la Madrasa (futura) e con l'Hammam: qui tutto è terroso, caldo, domestico.
- Pareti: calce con intonaco irregolare, graffi e segni di fumo sopra le nicchie, non tessere o piastrelle.

## 4. Scenografia

Dal fondo verso il giocatore:

1. **Fondo**: la roccia del sesamo, un grande blocco scavato nel tufo, con sopra l'arco irregolare della grotta. È il meccanismo `sesame`.
2. **Piano intermedio**: il bottino accatastato su una pedana di terra battuta; forzieri (`chest`), la bilancia del cambiavalute (`scale`), lo scrigno delle radici (`casket`).
3. **Soffitto**: volta a botte scavata, bassa; da essa pendono **3-5 corone votive** (non di più, per non diventare decorazione ripetitiva) a catene di lunghezze diverse. Dondolano appena.
4. **Pareti laterali**: nicchie scavate con lucerne, giare, tappeti arrotolati, una panca, una pentola di rame su un fuoco spento.
5. **Primo piano**: tappeto logoro, qualche moneta caduta.

Dettaglio che deve essere riconoscibile: le corone appese, con catenelle e pendenti (le «gocce» di Guarrazar), che catturano il raggio di luce.

## 5. Meccanismi e animazioni (invariati)

| Meccanismo                        | Tipo     | Stato chiuso → aperto               |
| --------------------------------- | -------- | ----------------------------------- |
| Il primo forziere                 | `chest`  | forziere chiuso → le monete salgono |
| La bilancia del cambiavalute      | `scale`  | bilancia ferma → i piatti oscillano |
| Lo scrigno delle radici           | `casket` | scrigno chiuso → gemme              |
| Apriti sesamo                     | `sesame` | roccia chiusa → si apre             |
| Il forziere senza fondo (segreto) | `secret` | invariato                           |

Novità facoltativa, non necessaria al gameplay: a sala risolta le corone **oscillano insieme** e il raggio di luce si allarga. Nessun nuovo esercizio.

## 6. Suono

Ovattato, di pietra: gocce lontane, tintinnio di catene e di metallo, eco corta. Niente musica nuova obbligatoria; se serve, riuso di una traccia calda e raccolta (fonti in `audio.md`).

## 7. Indicazioni per gli asset

- Agente `room-builder` per la scena, stile `demo-3` come per le altre sale (`style.md`).
- Fonti ammesse: Kenney 2D e OpenGameArt (anche CC-BY/SA e GPL dal 7 dicembre 2026); registrare ogni asset in `game/CREDITS.md`.
- Da disegnare in proprio (non esistono pacchetti adatti): le **corone votive** (SVG con catene e pendenti) e la **roccia del sesamo**.
- Da cercare come asset: giare, lucerne, tappeti, pentole di rame, monete, forzieri.
- Effetto di luce (raggio che scende, polvere nel raggio): `shader-smith`, in forma semplice; non deve pesare su mobile.

## 8. Collegamento con l'Hammam delle Soglie

L'Hammam (che sostituisce `c5`) è la sala sotterranea dimenticata del palazzo. L'accesso segreto al tesoro può trovarsi lì: una nicchia che si apre solo a Hammam risolto. Costo: un varco nella scena dell'Hammam e una riga di testo. **Da decidere** (vedi domanda aperta sull'accesso: collegamento con l'Hammam oppure solo pannello docente e `?stanza=tesoro`).

## 9. Da fare

1. Decidere l'accesso (sezione 8).
2. Aggiornare `intro` e `outro` di `s1` solo se serve a nominare la grotta abitata.
3. Rifare la scena in `game/rooms/treasure.ts` / `treasure.css` secondo le sezioni 3-5, con screenshot di verifica prima di procedere.
4. Aggiornare `style.md` (sezione tesoro) e `CREDITS.md`.

## Finale doppio (10 dicembre 2026)

Se la sala del tesoro è completata, la tavola dell'alba del finale cambia: il ladro esce dal palazzo con le tasche piene d'oro invece che a mani vuote (`docs/design/narrative.md`, sezione 6; `treasureFound()` in `game/main.ts`). Perché il finale col tesoro sia raggiungibile giocando serve decidere l'accesso alla sala (domanda aperta sopra): oggi ci si arriva solo con `?stanza=tesoro`.
