# Tre stanze nuove: Hammam, Madrasa, Sala del tesoro

Stato (9 dicembre 2026): **Hammam implementato (sostituisce c5); Madrasa e tesoro da fare**. Si lavora una stanza alla volta, nell'ordine della sezione 5. Il gameplay resta com'è oggi: niente meccanismi nuovi oltre a quelli indicati, gli esercizi si riusano o si adattano.

Vincolo comune: niente estetica da fantasy generico o da videogioco arabeggiante. Si devono riconoscere le fonti architettoniche reali, reinterpretate in chiave illustrativa, con la stessa direzione artistica fiabesca del resto del palazzo.

## 1. L'Hammam delle Soglie (sostituisce `c5`)

**Cosa cambia:** esce «Le Sale del Vento e delle Campane» (`c5`, slug `campane`, scena `bells`, tema `notte`). Entra l'Hammam al suo posto nella sequenza. Esponenziali e logaritmi restano qui; seno e coseno escono e vanno nella Madrasa (sezione 2).

**Contenuti:** esponenziali e logaritmi. Il progetto di `campaign.md` sezione 5 per `c5` va rivisto: la parte di seno e coseno si toglie, quella di eˣ e ln si conserva. Progressione didattica proposta:

| Meccanismo               | Competenza                                                                |
| ------------------------ | ------------------------------------------------------------------------- |
| Aperture della cupola    | derivata di ln(x), condizioni di esistenza                                |
| Condutture nascoste      | derivata di logaritmi con argomenti diversi, dominio (argomento positivo) |
| Nicchie delle iscrizioni | proprietà dei logaritmi (prodotto, quoziente, potenza)                    |
| Porta della camera calda | derivata di logaritmi composti, anche con argomenti non immediati         |

Avvertenza didattica: le proprietà dei logaritmi sono uno strumento di riconoscimento e non devono sostituire gli esercizi di derivazione vera e propria. Gli esponenziali (eˣ) vanno collocati in una delle quattro prove, da decidere in fase di implementazione.

**Fonti:** Baños de Comares (Alhambra), bagni arabi di Granada (Bañuelo): cupole stellate, sale termali, archi e colonne.

**Palette:** marrone pietra · bronzo · sabbia · avorio · verde petrolio · oro caldo. Niente blu acceso, niente SPA moderna.

**Luce e atmosfera:** illuminazione indiretta; aperture stellate in cupola come fonte principale, con fasci di luce che attraversano lentamente il vapore. Vapore leggero e volumetrico, non una nebbia che copre tutto. Pavimenti in pietra con motivi discreti; vasche e condutture come elementi secondari. Silenzio, gocce, riverbero, movimento lento.

**Elemento distintivo:** il soffitto, cupola con aperture a stella (si «accendono» man mano che si risolvono le prove).

**Asset:** effetto vapore e fasci di luce con `shader-smith` (semplice, leggero su mobile); cupola e archi disegnati in proprio nello stile `demo-3` con `room-builder`.

**File toccati (previsti):** nuovo `game/rooms/hammam.ts` e `hammam.css`; `content/campaign.json` (`c5`: nome, slug, scena, tema, testi, meccanismi); `main.ts` (`SCENES`); `style.md`, `audio.md` (slug), `campaign.md`, `narrative.md`; test che nominano `c5`/`campane`.

**Domanda aperta:** tema (`notte` com'era c5, oppure un tema nuovo a lume basso) e musica.

## 2. La Madrasa delle Geometrie (stanza extra)

**Cosa è:** stanza extra, fuori dalla sequenza principale (come le stanze segrete). Dal 10 dicembre 2026 seno e coseno sono nella torre: la Madrasa ospita **tangente e funzioni goniometriche inverse** (`s2`, esercizi in `campaign.md`, sezione 4).

**Problema da risolvere:** la Camera del Tempo (`c7`) è già nei colori veri della madrasa Tilya-Kori (Registan, blu cobalto e oro), con il portale di San Esteban e le nicchie lobate. La Madrasa extra **non deve ripetere quell'immagine**, altrimenti la rivelazione cromatica del finale ne esce indebolita.

**Fonti proposte (da confermare):** Shah-i-Zinda e Bukhara (Kalyan, Chor Minor, mattoni cotti con maioliche) invece del Registan; decorazioni girih, arte timuride, muqarnas.

**Palette proposta (da confermare):** turchese · verde acqua · avorio · terracotta e ocra dei mattoni · oro solo a tocchi. Il cobalto e l'oro dominanti restano della Camera.

**Concept (dal documento di partenza, adattato):** grande cortile centrale, luce diurna, cielo visibile, portali monumentali e cupole che sovrastano il giocatore. Una grande stella geometrica sospesa al centro che ruota lentamente e proietta ombre sulle pareti. Spazi aperti, elementi geometrici in movimento, suoni cristallini e ritmici. Decorazioni con struttura (motivi che si ripetono su portali, archi, cupole, pavimenti), non semplici texture.

**Meccanismi e progressione:**

| Meccanismo            | Competenza                                                                 |
| --------------------- | -------------------------------------------------------------------------- |
| Il mosaico incompleto | derivata di sin(x), segni                                                  |
| La ruota delle stelle | derivata di cos(x), segni e periodicità                                    |
| I portali simmetrici  | sin(ax+b) e cos(ax+b), relazioni e fase                                    |
| La cupola armonica    | derivazione di espressioni goniometriche più articolate, funzioni composte |

Avvertenza: periodicità e simmetria servono a riconoscere, non sostituiscono la derivazione.

**Stato:** concept soltanto. Da decidere: dove si raggiunge (pannello docente, `?stanza=…`, collegamento nel palazzo), tema, musica, id (`s2`?).

## 3. La sala del tesoro dei quaranta ladroni (`s1`, stanza segreta)

Concept completo in `sala-del-tesoro-concept.md`: casa-grotta alla Sacromonte (calce, tufo, rame, tappeti) con corone votive d'oro appese a catene alla Guarrazar. Esercizi e meccanismi invariati. Accesso da decidere: nicchia dell'Hammam oppure solo pannello docente e `?stanza=tesoro`.

## 4. Come si distinguono le tre

|        | Hammam                         | Madrasa                           | Tesoro                       |
| ------ | ------------------------------ | --------------------------------- | ---------------------------- |
| Luogo  | sotterraneo, termale           | cortile aperto, diurno            | grotta abitata, sotterranea  |
| Ritmo  | lento, contemplativo           | ampio, ritmico                    | raccolto, domestico          |
| Luce   | raggi nel vapore               | sole e cielo                      | spiraglio dall'alto, lucerne |
| Colori | pietra, bronzo, verde petrolio | turchese, verde acqua, terracotta | calce, tufo, rame, oro       |
| Suono  | gocce, riverbero               | cristallino, metallico            | ovattato, catene             |

## 5. Ordine di implementazione

1. **Hammam** (sostituisce `c5`, tocca la sequenza e i test).
2. **Sala del tesoro** (rifare la scena; l'accesso dall'Hammam dipende dal punto 1).
3. **Madrasa** (stanza extra, ultima).

Per ogni stanza: concept confermato → asset (`asset-scout`) → scena (`room-builder`) → contenuti → documentazione e test → screenshot mostrato prima di procedere.
