# Audio

Decisioni su musica, suoni d'ambiente ed effetti sonori del gioco (`game/`). Codice in `game/audio/`, file in `game/assets/audio/`, licenze in `game/CREDITS.md`.

> Fino al 30 novembre 2026 la demo-1 aveva una musica procedurale (Web Audio, scala Hijaz, oud simulato), archiviata con il tag `archivio-demo-1-2-4` in `client/audio/AmbientMusic.ts`. Il gioco ora usa file audio veri; quel codice resta recuperabile se servisse una musica senza file.

## Fonti e licenze (decise il 2 dicembre 2026)

- **Effetti sonori**: pacchetti CC0 di Kenney presi da OpenGameArt (Interface Sounds, RPG Sound Pack, Music Jingles).
- **Ambiente**: registrazioni da OpenGameArt, CC0 (JaggedStone, isaiah658, PagDev, TinyWorlds, rubberduck, HaelDB, w.forster, bmaczero, sinny) e CC-BY con autore citato (DavidW, spookymodem, lamoot); il fondo delle sale chiuse viene da Pixabay (soundreality).
- **Musica**: brani pubblicati su Pixabay dall'account del progetto (gritz16), senza Content ID, così un docente che registra la lezione non riceve reclami.
- Formato **mp3** (lo leggono tutti i browser); `.ogg` è accettato in alternativa, ma a parità di nome vince l'mp3.
- Ogni file va elencato in `game/CREDITS.md`: un test lo controlla per gli effetti.

## Effetti

| Nome       | Quando suona                                                                                                               |
| ---------- | -------------------------------------------------------------------------------------------------------------------------- |
| `click`    | pulsanti grandi (entra, verifica, prosegui, conferme), scelta della tastiera, ricomincia la stanza, riaccensione dei suoni |
| `open`     | si apre un enigma                                                                                                          |
| `close`    | si chiude un enigma con × o Esc                                                                                            |
| `page`     | ingresso nella stanza, taccuino delle regole, mappa                                                                        |
| `hint`     | si rivela un indizio                                                                                                       |
| `wrong`    | risposta sbagliata o vuota: suono morbido, mai punitivo                                                                    |
| `solved`   | un meccanismo si riattiva                                                                                                  |
| `unlock`   | l'uscita si sblocca (poco dopo `solved`)                                                                                   |
| `complete` | si apre il riepilogo di fine capitolo                                                                                      |

Per cambiare un effetto basta sostituire `game/assets/audio/sfx/<nome>.mp3`; il volume relativo di ciascuno è in `SFX_GAIN` (`game/audio/`). Un file mancante non dà errori: quell'effetto tace.

## Musica

Il brano di un capitolo si cerca in `game/assets/audio/music/` in quest'ordine:

1. `<slug>.mp3`, lo slug del capitolo (`corte`, `fontane`, `bazar`, `torre`, `specchi`, `hammam`, `osservatorio`, `camera`, più la stanza segreta `tesoro`);
2. `<tema>.mp3`, il tema del capitolo (`fiaba-solare`, `officina`, `tramonto`, `notte`);
3. `palazzo.mp3`, il brano comune.

Il prologo ha un brano suo, `music/prologo.mp3`, che `game/story/prologue.ts` suona da sé con una dissolvenza propria, sempre rispettando le scelte di musica del taccuino. Senza nessuno di questi file il capitolo è senza musica. Il brano va in loop, entra con una dissolvenza di 2,5 s e resta basso (`MUSIC_VOLUME`) per non coprire gli effetti. Vale anche per il libro e per i dialoghi a tutto schermo (`storyMusic` in `game/story/book.ts`): il racconto parte da un punto avanzato del brano, e chi legge piano non deve restare in silenzio.

**Perché `<audio loop>` e non un buffer** (24 dicembre 2026). Il buffer Web Audio usato per l'ambiente toglie lo stacco fra fine e inizio, ma tiene il brano tutto decodificato in memoria: tre minuti stereo sono circa 65–75 MB, troppi per un telefono. `<audio>` suona mentre scarica e ne occupa pochissima. Lo stacco non si sente perché ogni brano finisce sfumando: un brano nuovo che si interrompe di netto va sfumato prima di aggiungerlo. Indicazioni per i brani: strumenti acustici (oud, qanun, ney, percussioni a cornice), niente voce, loop senza stacco, 1–3 minuti, mp3 128 kbps.

## Ambiente

Ogni stanza ha un loop d'ambiente che segue il suo stato:

- **spento**, finché la stanza non è completata: vento basso e gocce d'acqua, il palazzo addormentato;
- **acceso**, quando l'ultimo meccanismo riaccende la stanza: uccelli all'aperto.

Il passaggio è una dissolvenza incrociata di 4 s, che parte quando la scena si riaccende (1,5 s dopo la risposta giusta). Ricominciare la stanza torna allo spento; una stanza già completata riparte dall'acceso. I loop suonano da un buffer Web Audio, senza lo stacco che `<audio loop>` lascia negli mp3, e saltano i 30 ms di silenzio che l'encoder aggiunge ai due capi.

I file si cercano in `game/assets/audio/ambient/` come la musica: `<slug>-<stato>.mp3`, poi il fondo condiviso della stanza `<fondo>-<stato>.mp3` (campo `ambient` in `campaign.json`; se manca quello dello stato vale `<fondo>-spento.mp3`), poi `<tema>-<stato>.mp3`, poi `<stato>.mp3` (`spento.mp3`, `acceso.mp3`). Sopra il fondo può suonare uno **strato tematico** della stanza, `<slug>-<stato>-strato.mp3`, un secondo loop con le stesse dissolvenze; un loop che resta uguale nei due stati continua senza interruzioni. Così si possono dare in seguito suoni propri a una stanza (ingranaggi nella torre) o a un tema (grilli per la notte). Volume in `AMBIENT_VOLUME`, sotto la musica.

Suoni propri già dati (dal 17 dicembre 2026, gli uccelli non stanno bene in una stanza chiusa):

- **fondo `chiusa`, spento** (`chiusa-spento.mp3`), per le sale al chiuso (cucina, bazar, torre, specchi, hammam, camera, tesoro): una stanza solitaria, non un sotterraneo; tono di stanza quieto (da un'ambienza Pixabay, tolte le parti horror e i bassi cupi), quattro cigolii di porta lontani e due camminate di pantofole in distanza; niente vento né gocce; loop di 70,5 s. Vale anche da acceso finché la sala non ha un loop suo (dal 18 dicembre 2026): lo stesso loop continua senza stacco quando la stanza si riaccende, al posto degli uccelli. Corte, fontane, osservatorio e madrasa sono all'aperto e restano sul fondo comune.
- **cucina, acceso** (`cucina-acceso.mp3`): fuoco del forno e pentola che bolle, con coltello sul tagliere e stoviglie ogni 5 s circa per rompere la monotonia; loop di 58 s. Lo spento è il fondo `chiusa`.
- **bazar, acceso** (`bazar-acceso-strato.mp3`, dal 18 dicembre 2026): uno strato sopra il fondo `chiusa`, che continua dallo spento senza stacco, così la stanza vuota si sente ancora; dentro, il calderone che ribolle e il braciere basso dell'alambicco, con gocce, tintinnii di vetro, bolle singole e due volte il tappo che salta ogni 4–6 s, e dalla libreria qualche pagina voltata; loop di 58 s, 3 dB sotto la cucina perché sotto resti la stanza.
- **torre, acceso** (`torre-acceso-strato.mp3`, dal 18 dicembre 2026): anche qui uno strato sopra il fondo `chiusa`, che da spenta resta la stanza vuota standard. Dentro, il meccanismo del campanile che riparte: la grande ruota di legno che gira piano e lo scappamento grave di un orologio di torre; ogni 4–6,5 s un accento, travi in tensione, corde tirate, un cigolio di legno, una ruota dentata che scatta di qualche dente, una carica a molla; due volte il contrappeso che scende; loop di 58 s, alla pari col bazar (−26 LUFS).
- **specchi, spento** (`specchi-spento-strato.mp3`, dal 19 dicembre 2026): uno strato sopra il fondo `chiusa`, che resta la stanza vuota standard. Dentro, qualcuno che cammina piano su vetri infranti: quattro camminate di 5–7 passi che si avvicinano e si allontanano, con lo scricchiolio dei cocci sotto il piede, e fra l'una e l'altra qualche coccio che si assesta; loop di 58 s, lontano (−31 LUFS). Quando la sala si riaccende lo strato sfuma e resta il fondo `chiusa`.

## Controlli e accessibilità

- Pulsante `♪` (`#audio-button`) nell'HUD: spegne e riaccende tutti i suoni; barrato quando sono spenti. `aria-pressed` riflette lo stato.
- Nel taccuino delle regole: caselle separate per **Musica**, **Ambiente** ed **Effetti sonori**.
- Scelte salvate in `localStorage`: `palazzo-derivate:audio` (generale), `palazzo-derivate:audio:musica`, `palazzo-derivate:audio:ambiente`, `palazzo-derivate:audio:effetti`, valori `on` / `off`. Default: tutto attivo.
- L'audio parte al primo gesto del giocatore (clic o tasto), come chiedono i browser. Se il contesto audio non è disponibile, il gioco resta muto senza errori.
- Con la scheda in secondo piano l'audio si sospende e riprende al ritorno.
- Il volume della musica passa da un nodo Web Audio, perché su iOS `audio.volume` non ha effetto.

## Vincoli

- Nessun suono serve per capire l'esito: feedback testuale e visivo restano completi (`gameplay.md`).
- L'audio non blocca mai input, focus o lettura del testo.
- Peso contenuto: effetti sotto i 100 KB in tutto, ambiente circa 1 MB (mono 64 kbps); musica e ambiente si caricano solo nel capitolo che li usa, il loop acceso solo dopo il primo gesto. Quando la sala ha finito di caricare i suoi suoni, `gameAudio.prefetch` scarica a bassa priorità quelli che verranno (racconto del passaggio, duello o finale, sala successiva). A musica spenta nessun brano si scarica.
