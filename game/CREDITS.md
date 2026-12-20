# Il gioco — Crediti e licenze degli asset

Tutti i file in `game/assets/` sono elencati qui. Sono ammessi asset con
licenza CC0, OFL, CC-BY, CC-BY-SA o GPL verificata (dal 7 dicembre 2026; a
qualità pari si preferisce CC0), più i brani musicali pubblicati dal progetto stesso su Pixabay e il brano del duello, **CC BY 3.0** (sezione Musica), le opere di pubblico dominio in Italia e negli Stati Uniti, con fonte verificata (sezione Prologo), e l'arancio dello stemma di Vespolate (sezione Illustrazione della corte), **CC BY 4.0**, usato su indicazione dell'autore.

## Interfaccia — `assets/ui/`

**UI Pack - Adventure (1.1)** di Kenney (https://www.kenney.nl), licenza
**CC0 1.0**. Pagina: https://kenney.nl/assets/ui-pack-adventure. Archivio
scaricato da https://opengameart.org/content/ui-pack-adventure. Testo della
licenza in `assets/ui/LICENSE-Kenney.txt`.

| File                           | Originale (`PNG/Double/`) | Ritocco                       |
| ------------------------------ | ------------------------- | ----------------------------- |
| `panel_brown.png`              | stesso nome               | nessuno                       |
| `button_brown.png`             | stesso nome               | nessuno                       |
| `round_brown.png`              | stesso nome               | nessuno                       |
| `minimap_icon_star_yellow.png` | stesso nome               | nessuno                       |
| `minimap_icon_star_white.png`  | stesso nome               | nessuno                       |
| `banner_hanging_dark.png`      | `banner_hanging.png`      | scurito (×0,80) per contrasto |
| `button_grey_light.png`        | `button_grey.png`         | schiarito (30 % verso bianco) |

`button_brass.png` (il pulsante principale): **Fantasy UI Borders (1.0)** di
Kenney, licenza **CC0 1.0**. Pagina:
https://opengameart.org/content/fantasy-ui-borders. Originale
`PNG/Double/Panel/panel-022.png` più `PNG/Double/Border/panel-border-022.png`.
Ritocco: fusi in una forma rossa `#9c3a28` con filo d'ottone `#e2b04e`, luce in
alto, ombra in basso e contorno `#3a2418`. Licenza in
`assets/ui/LICENSE-Kenney-fantasy-ui-borders.txt`.

`corner_girih.svg` (gli angoli della tavoletta del duello): **«Islamic
corners»** di ornamentsart, Openclipart 205664
(https://openclipart.org/detail/205664/islamic-corners-ornamentsart), licenza
**CC0 1.0**. Ritocco: tenuto un solo angolo dei quattro (gli altri si ottengono
ruotandolo) e ricolorato in oro `#b8862e`.

`wax_seal.webp` (il sigillo del Visir nell'esito del duello): `WaxStamp2.png` da
**«Medieval wax stamp, letters»** di nia-mi su OpenGameArt
(https://opengameart.org/content/medieval-wax-stamp-letters), licenza **CC0**.
Ritocco: ritagliato al quadrato e ridotto a 192 px (WebP con trasparenza); la
stella d'oro a otto punte sopra è disegnata in codice.

## Font — `assets/fonts/`

**Atkinson Hyperlegible Next** (interfaccia), © The Atkinson Hyperlegible Next
Project Authors, **SIL Open Font License 1.1** (`assets/fonts/OFL-atkinson-next.txt`).
File `atkinson-next-*.woff2`, subset latino, dal pacchetto
`@fontsource/atkinson-hyperlegible-next`.

**IM FELL English** (titoli) e **IM FELL DW Pica** (racconto), © 2010 Igino
Marini, **SIL Open Font License 1.1** (`assets/fonts/OFL-im-fell.txt`). File
`im-fell-*.woff2`, subset latino, dai pacchetti `@fontsource/im-fell-english` e
`@fontsource/im-fell-dw-pica`.

**KaTeX** (formule), © Khan Academy and other contributors, **licenza MIT**
(`assets/fonts/LICENSE-katex.txt`). File `katex-*.woff2`, copiati dal pacchetto
`mathlive`: sono gli stessi font del campo di risposta.

## Torre degli ingranaggi — sprite — `assets/tower/kenney/`

**New Platformer Pack (1.0)** di Kenney (https://www.kenney.nl), licenza
**CC0 1.0**. Archivio scaricato da
https://opengameart.org/content/new-platformer-pack. Testo della licenza in
`assets/tower/kenney/LICENSE-Kenney.txt`. Originali in `Vector/Tiles/` e
`Vector/Backgrounds/`; in tutti il contorno `#353541` è diventato `#3a2418`.

| File                            | Originale               | Altro ritocco    |
| ------------------------------- | ----------------------- | ---------------- |
| `gear_brass.svg`                | `saw.svg`               | grigi → ottone   |
| `gear_copper.svg`               | `saw.svg`               | grigi → rame     |
| `gear_teal.svg`                 | `saw.svg`               | grigi → turchese |
| `sky_clouds.svg`                | `background_clouds.svg` | nessuno          |
| `block_planks.svg`              | stesso nome             | nessuno          |
| `chain.svg`                     | stesso nome             | nessuno          |
| `lever_left.svg`                | stesso nome             | nessuno          |
| `lever_right.svg`               | stesso nome             | nessuno          |
| `star.svg`                      | stesso nome             | nessuno          |
| `terrain_sand_block_center.svg` | stesso nome             | nessuno          |
| `terrain_sand_block_top.svg`    | stesso nome             | nessuno          |
| `weight.svg`                    | stesso nome             | nessuno          |

Le torce a muro (torre e tesoro) sono disegnate in codice (`game/torch.ts`): le torce Kenney sono state sostituite.

## Torre degli ingranaggi — scenario — `assets/tower/arch/`

Viste frontali ortografiche dei modelli del pack **Desert Mosque and Madrasa
Courtyard** ([3dassets.dev](https://3dassets.dev/packs/desert-mosque-and-madrasa-courtyard)),
licenza **CC0 1.0**, già presenti in `demo-4/assets/models/`. Sono immagini PNG
generate una volta sola (200 px per metro): il gioco non carica modelli 3D.
Colori scaldati; contorno `#3a2418` aggiunto dove indicato.

| File         | Modello (`.glb`)          | Ritocco                          |
| ------------ | ------------------------- | -------------------------------- |
| `wall.png`   | `courtyard-wall-bay-*`    | fughe riempite, tinta terracotta |
| `dado.png`   | `tiled-dado-panel-r-333*` | saturazione                      |
| `window.png` | `iron-window-grille-*`    | contorno                         |
| `column.png` | `prayer-hall-column-*`    | contorno                         |

## Torre degli ingranaggi — quadrante e pavimento — `assets/tower/clock/`, `assets/tower/floor/`

Da **Openclipart** (https://openclipart.org), pubblico dominio (CC0 1.0; testo
in `assets/tower/clock/LICENSE-OCAL.txt`).

| File                      | Originale                           | Ritocco                                                                                          |
| ------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------ |
| `clock/clock_back.svg`    | 337142 «Clock Face Graz Clocktower» | ritagliato, colori scaldati (contorno `#3a2418`, vetro crema, anelli in rame)                    |
| `floor/floor_lattice.svg` | 173207 «Moroccan Lattice»           | fondo in cotto, fughe `#5a3422`, bordo chiaro delle piastrelle; nel gioco schiacciato in altezza |

### Ruote dell'orologio sullo sfondo — `assets/tower/gears/`

Le ruote in penombra dietro i meccanismi (`tw-works`, filtrate in codice).

**Cog Sprites** e **Cog Sprites 2** di **Bluce**
(https://opengameart.org/content/cog-sheet,
https://opengameart.org/content/cog-sheet-2;
https://opengameart.org/users/bluce), licenza **CC BY-SA 3.0**
(https://creativecommons.org/licenses/by-sa/3.0/legalcode; nota in
`assets/tower/gears/LICENSE-Bluce.txt`). Le ruote qui sotto sono opere
derivate e restano **CC BY-SA 3.0**, con citazione dell'autore.

| File                        | Originale                                   | Ritocco                                                                                                                                                                    |
| --------------------------- | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ruota_raggi4_ottone.png`   | Cog Sprites 2, ruota grande a 4 razze       | ritagliata dal foglio (PNG 512 px, 64 colori), tolta l'ombra proiettata, gradienti a tinta piena con fasce di luce e ombra, contorno `#3a2418`, tinte d'ottone della torre |
| `pignone_raggi4_rame.png`   | Cog Sprites 2, pignone piccolo a 4 razze    | come sopra, tinte di rame                                                                                                                                                  |
| `ruota_finestre_ottone.png` | Cog Sprites, disco con 8 finestre           | come sopra, tinte d'ottone                                                                                                                                                 |
| `ruota_raggi8_rame.png`     | Cog Sprites, ruota a 8 razze                | come sopra, tinte di rame                                                                                                                                                  |
| `ruota_traversa_ferro.png`  | Cog Sprites 2, ruota a traversa con rivetti | come sopra, tinte di ferro                                                                                                                                                 |

**Raccordi disegnati da zero** (nessun asset libero adatto: ruota di
scappamento, rocchetto a lanterna, ruota a caviglie), CC0 come il resto del
progetto, contorno `#3a2418` e ombreggiatura a fasce con
`scripts/ombreggia-fasce.py`: `ruota_scappamento.svg`, `rocchetto_lanterna.svg`,
`ruota_caviglie_legno.svg`.

Riusati da altre sale: la scala dietro le ante
(`assets/treasure/ladder_mid.svg`) e il secchio dell'argano
(`assets/fountains/bucket.svg`), Kenney. Disegnati in codice, come raccordi:
le travi squadrate del castello di legno e dei meccanismi, i bordi di pietra e
la carpenteria dei meccanismi (montanti con piede e capitello, basamenti, saette, fasce e chiavarde di ferro, puleggia), l'ombra di contatto dei basamenti, il pendolo, l'albero di trasmissione e le cinghie, le
aperture ad arco delle bifore (maschera nel muro, cornice e davanzale), l'alone
di luce attorno al quadrante, le lancette, le manovelle, i mozzi, il
contagiri, le funi, le staffe e la traversa del maglio, gli assi di ferro, la penombra del muro
e l'ombra del pavimento.

## Portale delle sale — `assets/portale/`

`portal.svg`, `door-left.svg` e `door-right.svg` sono disegnati per questo
progetto (script in SVG, nessun asset esterno), sul modello dei portali
dell'Alhambra di Granada: stucco a rombi (sebka), fascia epigrafica, alfiz con
cenefa di maiolica, arco a lobi sopra l'architrave con stelle di lazo,
colonnine binate, zoccolo di alicatado; ante di legno intagliato con stelle a
otto punte e borchie. Stessa misura (616 × 856) e stesso vano della porta del
vecchio `portal.png`, che sostituiscono in tutte le sale.

## Illustrazione della corte

La scena della corte e le icone dei suoi meccanismi sono disegnate per questo
progetto in `scene.ts`; gli unici asset esterni sono il cielo comune
(`rooms/sky.ts`, ora `alba`) e l'arancio dello stemma di Vespolate. La corte è
il Patio de los Naranjos davanti alla Mezquita di Cordova: archi a ferro di
cavallo con conci alternati rossi e bianchi e archi in ombra uno dentro
l'altro, merli a gradini, tetti a capanna della sala di preghiera, minareto con
le tre sfere d'oro, portale con alfiz e archetti ciechi, aranci lungo le
acequie, la meridiana in una vasca di marmo e un fusto di colonna
romana di riuso. Le icone della torre sono gli sprite elencati sopra.

### Arancio dello stemma di Vespolate — `assets/meridiane/`

`arancio-vespolate.svg` è l'albero dello stemma del comune di Vespolate,
disegnato da **Matteo Garza** (CoachGodzup), pubblicato su Wikimedia Commons
(https://commons.wikimedia.org/wiki/File:Vespolate-Stemma.svg) con licenza
**CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/). Il file è
ritagliato sopra le radici, ricolorato con la palette della corte, con i
contorni ispessiti e le arance ingrandite di 1,7 volte; niente altro è
cambiato. Attribuzione richiesta dalla
licenza: «Albero dello stemma di Vespolate di Matteo Garza, CC BY 4.0».

## Le sale del palazzo

Asset delle sale in `game/rooms/`, scaricati da OpenGameArt (autore Kenney,
licenza **CC0 1.0**). Testo della licenza in ogni cartella `assets/<sala>/`.

### Cielo comune — `assets/sky/`

**Background Elements Redux**, **Particle Pack** e **Planets** di Kenney
(https://www.kenney.nl), licenza **CC0 1.0**, scaricati da OpenGameArt. Testo
della licenza in `assets/sky/LICENSE-Kenney.txt`. I gradienti dell'ora, i raggi
di luce e gli aloni sono disegnati in codice (`rooms/sky.ts`), come raccordi.

| File                                                       | Originale                                                                        | Ritocco                                                    |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `cloud1.png`, `cloud2.png`, `cloud3.png`                   | Background Elements Redux, `cloudN.png` (Retina)                                 | nessuno                                                    |
| `cloudN-warm.png`                                          | come sopra                                                                       | moltiplicate per un rosa pesca (tramonto)                  |
| `cloud1-night.png`, `cloud2-night.png`                     | come sopra                                                                       | moltiplicate per un blu lavanda (notte)                    |
| `moon.png`, `moonFull.png`, `sun.png`                      | Background Elements Redux (Retina)                                               | nessuno                                                    |
| `sun-orange.png`                                           | `sun.png`                                                                        | moltiplicato per un arancio                                |
| `skyline-day.png`, `-dusk.png`, `-night.png`               | `towerSmall`, `castleSmall`, `towerSmallAlt`, `tower`, `castleSmallAlt` (Retina) | affiancati e mescolati al colore dell'ora (sagome lontane) |
| `glint-a.png`, `-b.png`, `-c.png`                          | Particle Pack, `star_05`, `star_06`, `star_07`                                   | luminanza usata come trasparenza, tinta crema; 128 px      |
| `glow.png`                                                 | Particle Pack, `flare_01`                                                        | luminanza usata come trasparenza, tinta oro; 128 px        |
| `planet2.png`, `planet5.png`, `planet7.png`, `planet9.png` | Planets, `Planets/planet0N.png`                                                  | ridotti a 256 px                                           |

### Cortile delle fontane — `assets/fountains/`

**New Platformer Pack**, **Fish Pack** (solo le bolle), **Background Elements Redux** e
**Pirate Pack** di Kenney (https://www.kenney.nl), licenza **CC0 1.0**,
scaricati da OpenGameArt. Testo delle licenze (identiche) in
`assets/fountains/LICENSE-Kenney.txt`. Negli SVG il contorno scuro (`#353541`, o
il tono più scuro del pesce) è diventato `#3a2418`. La sala usa anche asset già
presenti: `assets/tower/arch/` (muro, maiolica, colonne, portale e ante),
`assets/tower/kenney/` (cielo della porta) e il cielo di `rooms/sky.ts`.
Disegnati in codice, perché nessun pack li ha: il lastricato di pietra chiara e
la fascia di zellige, le vasche e le cornici di marmo, la lastra inclinata del
salsabil con il velo d'acqua (spento: vetro azzurro opaco, fermo a metà), le
condotte d'ottone con il collettore e i tre volantini, l'acquedotto della noria
(pilone di conci con arco a ghiera di mattoni e pietra, acequia di pietra, trave
di legno), la canaletta incassata nel pavimento, la galleria in ombra
dietro gli archi (cassettoni, stucco, alicatado, porte e lampade), le palme
dietro il tetto del portico (`palm()`), l'acqua nelle coppe, i secchi della noria (cilindri a fasce) e la fascia d'acqua che la sommerge, le
gocce sospese, il riflesso del portale (lo stesso portale rovesciato e accorciato)
e le aperture ad arco a ferro di cavallo nel muro (`fountains.ts`). Niente più
stelline di completamento.
`bucket.svg` e `terrain_sand_horizontal_middle.svg` restano qui perché li usano
anche la torre e altre sale.

Fontanelle, anfore e noria sono clipart **Openclipart**, CC0 1.0 (nessuna
attribuzione richiesta; autori citati per cortesia). Testi delle licenze in
`assets/fountains/License-Openclipart-<id>.txt`. Appiattiti in tinte piene e
ombreggiati a fasce come il forno della Cucina (fascia chiara a sinistra, scura a
destra, staccate dal bordo); contorno `#3a2418`.

| File                                           | Originale                                                                                     | Ritocco                                                                                            |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `calice.svg`                                   | Openclipart 252169 «Birdbath», Technopeasant, https://openclipart.org/detail/252169           | 8 forme su 20, gradienti in marmo pieno, contorno, fasce; l'acqua nella coppa è in codice          |
| `anfora-terracotta.svg`, `anfora-turchese.svg` | Openclipart 170781 «Greek Amphora 2 Remix», Merlin2525, https://openclipart.org/detail/170781 | gradienti in tinte piene (terracotta; invetriata turchese con collarino d'ottone), contorno, fasce |
| `noria-ruota.svg`, `noria-mozzo.svg`           | Openclipart 286911 «Cart or Wagon Wheels», ksrujana96, https://openclipart.org/detail/286911  | una ruota del foglio, legno e ottone, contorno; il mozzo è un livello a parte                      |
| `secchio.svg`                                  | Openclipart 169797 «Wooden bucket», hansendo, https://openclipart.org/detail/169797           | ritagliato sotto la staffa, legno e ferro caldi, tratto `#3a2418`, fasce                           |
| `cavalletto.svg`                               | disegnato per il gioco (raccordo SVG)                                                         | cavalletto ad A di due assi con traversa e blocco del perno                                        |

| File                                 | Originale                                                              | Ritocco                                                                  |
| ------------------------------------ | ---------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `water.svg`, `water_top.svg`         | New Platformer Pack, `Vector/Tiles/` (stesso nome)                     | contorno; acqua e onde della sala                                        |
| `terrain_sand_horizontal_middle.svg` | New Platformer Pack, `Vector/Tiles/` (stesso nome)                     | contorno; usato da altre sale (non da questa)                            |
| `bucket.svg`                         | New Platformer Pack, `Vector/Tiles/weight.svg`                         | contorno; grigi → legno (icona e argano della torre)                     |
| `plank.svg`                          | New Platformer Pack, `Vector/Tiles/terrain_sand_horizontal_middle.svg` | contorno; sabbia → legno (icona del pulsante della noria)                |
| `valve_hub.png`                      | Pirate Pack, `PNG/Retina/Tiles/tile_14.png`                            | grigi → ottone con mappa dei toni dalla luminanza (icona delle condotte) |
| `bubble_ring.svg`, `bubble_dot.svg`  | Fish Pack, `Vector/bubble_c.svg`, `bubble_b.svg`                       | nessuno                                                                  |

Tolti dalla cartella in questa riscrittura (la sala non li usa più):
`bush.svg`, `fish_skeleton.svg`, `terrain_sand_horizontal_left.svg`,
`terrain_sand_horizontal_right.svg`, `pipe_h.png`, `pipe_v.png`.

### Sala del tesoro — `assets/treasure/`

**New Platformer Pack** di Kenney (https://opengameart.org/content/new-platformer-pack),
licenza **CC0 1.0**, scaricato da OpenGameArt; testo in
`assets/treasure/LICENSE-Kenney.txt`. Negli SVG di Kenney il contorno scuro
(`#353541`) è diventato `#3a2418`.

**Forziere**: «FreeArt Treasure Chest» di **spriteattack** (Sprite Attack),
https://opengameart.org/content/treasure-chests, licenza **CC0 1.0**
(https://creativecommons.org/publicdomain/zero/1.0/), verificata il 2026-12-02.
Nota: **licenza dichiarata sulla pagina** di OpenGameArt; l'archivio scaricato
non contiene un file di licenza. Nota in `assets/treasure/LICENSE-spriteattack.txt`.

La sala usa anche asset già presenti: `assets/tower/arch/column.png` (pilastri e
fusto della bilancia), `assets/tower/kenney/` (pavimento, catena, stella, torce)
e il cielo di `rooms/sky.ts`.

| File                                 | Originale                                                                    | Ritocco                                                                                                                                                       |
| ------------------------------------ | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `chest_closed.svg`, `chest_open.svg` | spriteattack, `FreeArt_treasurchest.svg` (primo e terzo forziere del foglio) | un solo forziere per file, tolti riflessi bianchi e stelle, metadati e stili ridondanti, numeri arrotondati (da 53 a 9–15 KB), contorno `#000000` → `#3a2418` |
| `rock_center.svg`                    | New Platformer Pack, `Vector/Tiles/terrain_stone_block_center.svg`           | pietra scaldata: `#CFD5DA→#e0b47a`, `#BBC4CB→#c99a62`, `#A6B2BB→#ad7f4c`                                                                                      |
| `bricks.svg`                         | `Vector/Tiles/bricks_brown.svg`                                              | contorno                                                                                                                                                      |
| `ladder_mid.svg`                     | `Vector/Tiles/ladder_mid.svg`                                                | contorno; legno scurito (`#DE7E4F→#b8683f`, `#BD6341→#9a512f`, `#9F5438→#7f4128`)                                                                             |
| `beam.svg`                           | `Vector/Tiles/bridge.svg`                                                    | contorno (allungato in scena)                                                                                                                                 |
| `gem_rossa/blu/verde/gialla.svg`     | `Vector/Tiles/gem_red/blue/green/yellow.svg`                                 | contorno                                                                                                                                                      |

Disegnati in codice, perché nessun pack li ha o per raccordo (`treasure.ts`):
il pavimento di lastre d'arenaria e i tappeti, i mucchi di monete (un solo
modulo ripetuto con `<use>`), la bilancia del cambiavalute (piatti a mezzaluna,
basamento e ago; il giogo è `beam.svg`, il fusto `column.png`, le catene quelle
della torre), lo scrigno delle radici con il suo lucchetto, la nuvola di polvere
dell'uscita, le nicchie ad arco e la fessura dello spiraglio nella roccia, la
cornice scavata e la crepa dell'uscita, le ombre e i raggi di luce.

### Bazar degli alchimisti — `assets/bazaar/`

`assets/bazaar/mihrab.svg` (portale del bazar) è disegnato per questo progetto in SVG,
sul modello del mihrab della Moschea degli Omayyadi di Damasco (fotografia su
Wikimedia Commons, `File:Mihrab, Umayyad Mosque.jpg`, usata solo come
riferimento visivo: nessun pixel copiato). Di proposito mancano gli elementi
rituali (scrittura, lampada): resta solo il repertorio architettonico di un
portale civile, con fascia geometrica al posto dell'epigrafe). Stesso riquadro 616 × 856 e stesso vano di `portal.svg`.

**Pirate Pack** e **Platformer Pack: Medieval Expansion** di Kenney (https://www.kenney.nl), licenza
**CC0 1.0**, scaricati da OpenGameArt; i testi di licenza sono concatenati in
`assets/bazaar/LICENSE-Kenney.txt` (che contiene anche i testi di pack non più
usati, identici). Le ampolle vengono invece dal set **CC0
Potion Icons** (autore matheod, Openclipart 194632, via OpenGameArt, CC0 1.0 dichiarata
sulla pagina; testo in `assets/bazaar/LICENSE-OCAL.txt`): di quel set restano
solo i tracciati del vetro e del tappo (`rooms/bazaar-paths.ts`), con gradienti
e contorno sottile sostituiti da tinte piene e contorno `#3a2418`. La sala usa
anche asset già presenti: `assets/tower/arch/` (colonne, maiolica, portale e
ante), `assets/tower/kenney/` (`gear_brass.svg` dietro le ante, `star.svg`). Scaffali, libri, calderoni e piastrelle del pavimento vengono da **Openclipart** (https://openclipart.org), dove tutto è dichiarato di
pubblico dominio (CC0 1.0; testo in `assets/bazaar/LICENSE-OCAL.txt`). Il cielo non c'è: la sala è coperta. Disegnati in codice, perché
nessun pack li ha: liquidi e riflessi delle ampolle, bolle, l'intero alambicco
(braciere di bronzo a coppa, caldaia di rame a zucca, cappello col becco,
cassetta del recipiente), ombreggiato a fasce come il forno della cucina, carboni, liquido nei calderoni,
piano d'appoggio del bilancino, mucchietti di polvere, battiscopa e ombra del
pavimento, i quattro tavoli da lavoro (nessun pack ha un tavolo visto di fronte
con il contorno), i sacchi di iuta a terra, i due fermi del calderone, il mortaio (con la bocca ellittica come i calderoni),
soffitto e spiraglio di luce con il suo raggio (`bazaar.ts`).

| File                                                | Originale                                                                                                                      | Ritocco                                                                                                                   |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `sail_red.png`, `sail_saffron.png`, `sail_teal.png` | Pirate Pack, `shipsMiscellaneous_vector.svg` (vela crema)                                                                      | ricolorata in tre tinte, contorno; usata come tenda                                                                       |
| `cabinet.svg`                                       | Openclipart 289376 "Bookshelf Empty" (Mahua_Sarkar)                                                                            | contorno `#3a2418` di 4, riquadro ritagliato                                                                              |
| `books_red.svg`, `books_teal.svg`                   | Openclipart 289377 "Bookshelf with Blue Books" (Mahua_Sarkar)                                                                  | contorno di 3, libri ricolorati (rosso, turchese)                                                                         |
| `cauldron.svg`                                      | Openclipart 245369 "Bubbling Potion" (Astro): manici, corpo, piede, bordo                                                      | solo la sagoma: tinte piene, contorno di 24, niente bolle; ombreggiato a fasce (`scripts/ombreggia-fasce.py --per-forma`) |
| `cauldron_copper.svg`                               | lo stesso calderone                                                                                                            | tinte rame, ombreggiato a fasce; calderoni sui ripiani                                                                    |
| `bilancia-*.svg`, `pestello-legno.svg`              | come nella Cucina delle Spezie (`assets/kitchen/`), ora condivisi con il bazar: bilancia di cactus_cowboy e pestello di glitch | vedi la tabella della Cucina; sostituiscono `bal_*.svg` (Openclipart 249202, Firkin) e `pestle.svg` (17714), rimossi      |
| `floor_tile.svg`                                    | Openclipart 169860 "Moorish glazed earthenware tile pattern 2" (Craftsmanspace)                                                | solo la prima piastrella, fondo crema, terracotta e turchese, contorno                                                    |
| `drop.svg`                                          | disegnato in codice (un percorso, contorno `#3a2418`)                                                                          | nessun pack ha una goccia con contorno                                                                                    |

Le fiamme del braciere sono **disegnate in codice** (`flame` in
`bazaar.ts`): una goccia con contorno `#3a2418` e cuore chiaro, come i bracieri
della Camera del Tempo. Lo shader «HYPER VFX Fire» di GonchoMaster Industries
(MIT) usato in precedenza è stato rimosso perché non si abbinava al resto del gioco.
Dal mortaio acceso sale un fumo di tre colori fatto con lo shader del vapore
dell'Hammam (`steam.ts`), scritto da noi.

Animazioni in `rooms/bazaar.css` (bolle, fiamme, gocce, giogo e piatti,
pestello, ruota).

Il vapore dell'Hammam (pennacchio sulla vasca e foschia sul pavimento) è
**procedurale in WebGL** (`game/steam.ts`): rumore frattale con domain warping,
tecnica classica descritta da Inigo Quilez («warping»); il codice GLSL è scritto
da noi, nessuno shader altrui è stato copiato. Lo shader «Smoke» di
shader-effects-inc (WebGPU compute, Stable Fluids) è stato valutato e scartato.
Le nuvolette CSS restano come riserva per i browser senza WebGL.

### Cucina delle Spezie — `assets/kitchen/`

Tutti gli asset vengono da **Openclipart** (https://openclipart.org), dove sono
dichiarati di pubblico dominio (CC0 1.0; testo in
`assets/kitchen/LICENSE-Openclipart.txt`); nessun asset della sala richiede
attribuzione. La sala usa anche `assets/tower/arch/dado.png` (maiolica),
`assets/sky/cloud2.png` (vapore, fumo e polvere,
tinta con un filtro) già presenti, più il cielo comune `sky("mattina")`. Riferimento
visivo: la tavola di Dulac `assets/tavole/cucina.jpg` (pavimento a scacchi, fornello
tondo, nicchia ad arco acuto con le trecce d'aglio).

| File                                                                                                          | Originale                                                                                                                                              | Ritocco                                                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `forno.svg`                                                                                                   | disegnato per il gioco (raccordo SVG): forno a cupola visto di fronte, con comignolo e basamento, al posto di Openclipart 151315 che era di tre quarti | —                                                                                                                                                                                 |
| `pane-crudo.svg`, `pane-cotto.svg`                                                                            | Openclipart 16974 «bread» (jean_victor_balin), https://openclipart.org/detail/16974                                                                    | due ricolorazioni: pasta pallida e crosta dorata; contorno `#3a2418`                                                                                                              |
| `mortaio.svg`                                                                                                 | Openclipart 17714 «Mortar and Pestle» (johnpwarren), https://openclipart.org/detail/17714                                                              | senza pestello, riquadro ritagliato, riempimento pietra, contorno `#3a2418` di 16                                                                                                 |
| `aglio.svg`                                                                                                   | Openclipart 296638 «Garlic (#2)» (oksmith), https://openclipart.org/detail/296638                                                                      | gradiente → crema, contorno `#3a2418`                                                                                                                                             |
| `peperoncino.svg`                                                                                             | Openclipart 341805 «Red hot chili pepper» (LarryBuster), https://openclipart.org/detail/341805                                                         | contorno `#3a2418`, rosso più caldo                                                                                                                                               |
| `melograno.svg`                                                                                               | Openclipart 178986 «Pomegranate» (darkness3560), https://openclipart.org/detail/178986                                                                 | rosso → granata `#b8323a`, contorno `#3a2418`                                                                                                                                     |
| `legna.svg`                                                                                                   | Openclipart 8744 «Campfires and cooking cranes» (Gerald_G), https://openclipart.org/detail/8744                                                        | contorno `#3a2418`                                                                                                                                                                |
| `pentola.svg`                                                                                                 | Openclipart 245369 «Bubbling Potion» (Astro), già `bazaar/cauldron_copper.svg`                                                                         | ombreggiato a fasce come il calderone                                                                                                                                             |
| `bilancia-fusto.svg`, `bilancia-giogo.svg`, `bilancia-testa.svg`, `bilancia-corde.svg`, `bilancia-piatto.svg` | Openclipart 286612 «scale» (cactus_cowboy, CC0), https://openclipart.org/detail/286612; licenza in `License-Openclipart-286612.txt`                    | scomposta in cinque pezzi (fusto, giogo, pomo, corde, piatto), ottone `#e0b04a`, contorno `#3a2418`, corde a 9 unità; rimontata da `rooms/balance-art.ts` (usata anche dal bazar) |
| `bilancia-icona.svg`                                                                                          | gli stessi cinque pezzi                                                                                                                                | composizione disegnata per il gioco (bilancia intera per l'icona dei pulsanti)                                                                                                    |
| `pestello-legno.svg`                                                                                          | Openclipart 210665 «Tools Mortar And Pestle» (glitch, CC0), https://openclipart.org/detail/210665; licenza in `License-Openclipart-210665.txt`         | solo il pestello e la sua ombra, legno `#c98a4b`, contorno `#3a2418`; il clip sulla bocca del mortaio è nel codice (`kitchen.ts`, `bazaar.ts`)                                    |

Disegnati in codice (`rooms/kitchen.ts`), perché nessun asset li ha: pavimento a
scacchi in prospettiva, muro con le finestre ad arco acuto e la grata, nicchia ad
arco acuto, fornello tondo di terracotta con la bocchetta e la lastra, cupolette
con i camini oltre le finestre, mensole, sbarre e ganci, giare panciute, ciotole
di maiolica, ceppo del mortaio, piedistallo della bilancia, sacco di
farina, mucchietti di spezie e di polvere, pala del forno, bocca del forno (arco di
mattoni, interno buio e fuoco). Le fiamme sono a goccia (`flame` in `kitchen.ts`),
senza shader. Animazioni in `rooms/kitchen.css`.

### Osservatorio delle Stelle — `assets/observatory/`

Direzione artistica in `docs/design/fonti/osservatorio-2026-12-08-direzione-artistica.md`.
Due fonti:

- **Particle Pack** e **New Platformer Pack** di Kenney (https://www.kenney.nl), licenza
  **CC0 1.0**, scaricati da OpenGameArt (testi in `assets/observatory/LICENSE-Kenney.txt`).
- **Openclipart** (https://openclipart.org), pubblico dominio (`assets/observatory/LICENSE-OCAL.txt`):
  la tessera, ricolorata da quella della galleria degli specchi.

Asset già nel gioco: `assets/portale/` (portale e ante, raffreddati con un filtro),
`assets/mirrors/lanterne_on.svg` (le lanterne) e il cielo di `rooms/sky.ts` (`notte-fonda`,
`glow.png`). Disegnati in codice (`observatory.ts`), perché nessun pack li ha nello stile del
gioco: gli archi acuti della loggia, le cupole turchesi, i merli, il pavimento con la linea del
meridiano, l'astrolabio, la sfera armillare, il globo celeste e il quadrante murale. Disegnate a
mano le quattro icone dei pulsanti (`icon_*.svg`), con gli stessi colori.

| File                                                                              | Originale                                                                     | Ritocco                                                                                          |
| --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `tessera.svg`                                                                     | Openclipart 223357 «tile pattern 2» (Lazur), via `assets/mirrors/tessera.svg` | argento-lilla → turchese `#2f9d9a`, argento chiaro → cobalto `#25407e`, crema → avorio `#e9dfc4` |
| `star.svg`                                                                        | New Platformer Pack, `Vector/Tiles/star.svg`                                  | contorno                                                                                         |
| `glint_star05.png`, `glint_star06.png`, `polestar.png`                            | Particle Pack, `star_05.png`, `star_06.png`, `magic_03.png`                   | luminanza → trasparenza, tinta crema/oro                                                         |
| `icon_astrolabe.svg`, `icon_armillary.svg`, `icon_globe.svg`, `icon_quadrant.svg` | disegnate per il gioco                                                        | —                                                                                                |

### Galleria degli specchi — `assets/mirrors/`

Sala **al chiuso** (salone persiano a specchi). Due fonti:

- **Physics Assets**, **Puzzle Pack II** e **Particle Pack** di Kenney (https://www.kenney.nl), licenza **CC0 1.0**, scaricati
  da OpenGameArt. Testi delle licenze in `assets/mirrors/LICENSE-Kenney.txt`. Il
  vetro è ricolorato in ottone: contorno `#A0BDC2` → `#3a2418`, cornice chiara
  `#E9FCFF` → `#f2d48a`, cornice scura `#DCF2F5` → `#c99a4a`. Gli SVG di vetro sono sprite
  isolati dal foglio unico `Vector/vector_materialGlass.svg`.
- **Openclipart** (https://openclipart.org), pubblico dominio (CC0 1.0; testo e autori in
  `assets/mirrors/LICENSE-OCAL.txt`), verificato il 2026-12-08: rosone, tessera di specchio e lanterne.
  Ritocco comune: tinte piene, contorno `#3a2418`, palette argento/ottone/prugna.

Asset già nel gioco: `assets/tower/arch/` (portale e ante, virati con un filtro
`feColorMatrix` in `mirrors.ts`, senza copiare i file), `assets/sky/sun-orange.png` (il sole
riflesso) e il cielo di `rooms/sky.ts` (`tramonto`, visto solo dal rosone). Disegnati in
codice (`mirrors.ts`), come raccordi: le nicchie ad arco acuto con gli specchi storti o
dritti, la fascia di archetti sfalsati (al posto dei muqarnas), lo zoccolo e il pavimento di
marmo con il suo riflesso ribaltato, i fasci di luce, le cornici lisce d'ottone (tonde e
ovale) e il tunnel blu notte dietro le ante. Dal 20 dicembre 2026 il paravento, il tavolino e
i montanti non sono più disegnati in codice: vengono dal pack **Glitch Furniture** di Tiny
Speck (https://opengameart.org/content/glitch-furniture-svg, CC0 dichiarata sulla pagina,
l'archivio non contiene un file di licenza) e da Openclipart, verificati il 2026-12-19.

| File                                        | Originale                                                                                                                                                                        | Ritocco                                                                                                 |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `rosone.svg`                                | Openclipart 84523 «rosette» (Angelo_Gemmi), https://openclipart.org/detail/84523                                                                                                 | metadati tolti, contorno `#000` → `#3a2418` di 9, listelli `#c6912b` → `#d6a64f`                        |
| `tessera.svg`                               | Openclipart 223357 «tile pattern 2» (Lazur), https://openclipart.org/detail/223357                                                                                               | blu → argento-lilla, ciano → argento chiaro, arancio → ottone, nero → `#3a2418`, bianco → crema         |
| `lanterne_on.svg`, `lanterne_off.svg`       | Openclipart 280752 «Lantern Islamic» (nugroho), https://openclipart.org/detail/280752                                                                                            | contorno `#3a2418`, metalli → ottone, vetri ambra/rosa (accese) o prugna (spente); `viewBox` ritagliato |
| `shattered_pane_whole.svg`                  | Physics Assets, lastra di vetro intera 140×220 (`Layer0_30`)                                                                                                                     | vetro in ottone (ritagliata a ellisse nell'ovale)                                                       |
| `shattered_pane_cracked.svg`                | Physics Assets, lastra incrinata (`Layer0_44`, `elementGlass054`)                                                                                                                | vetro in ottone; `viewBox` sulla sola lastra (ritagliata a ellisse; icona)                              |
| `shattered_shard_a.svg`, `_b.svg`, `_c.svg` | Physics Assets, `Debris/debrisGlass_1..3` (`Layer0_46..48`)                                                                                                                      | contorno                                                                                                |
| `echoes_frame_tall.svg`                     | Physics Assets, cornice vuota 140×220 (`Layer0_9`)                                                                                                                               | vetro in ottone (specchio buio e corridoio di cornici)                                                  |
| `icon_facets.svg`, `icon_echoes.svg`        | lastra e cornice di Physics Assets (come sopra)                                                                                                                                  | aggiunto un rettangolo indaco dietro il vetro (icona dei pulsanti)                                      |
| `icon_twin.svg`                             | cornice di Physics Assets, due copie affiancate                                                                                                                                  | fondo prugna e due soli arancio dietro il vetro (icona dei pulsanti)                                    |
| `facets_anta.svg`                           | Glitch Furniture, `furniture_largefrontfloordeco_forest_screen.svg`                                                                                                              | anta centrale isolata e semplificata, disegno tolto, nero → legno e ottone                              |
| `twin_tavolino.webp`                        | Glitch Furniture, `furniture_sidetable_baroque_side_table_pink.svg`                                                                                                              | rosa → legno, crema → ottone, contorno                                                                  |
| `shattered_montante.webp`                   | Openclipart 261050 «Candelabrum 2» (Firkin), https://openclipart.org/detail/261050 (fusto e base) e 303150 «Gong - Colour» (j4p4n), https://openclipart.org/detail/303150 (pomo) | legno e ottone con fasce, contorno                                                                      |
| `shattered_traversa.webp`                   | Openclipart 294463 «Scales 5» (Firkin), https://openclipart.org/detail/294463 (giogo)                                                                                            | grigio → legno, contorno                                                                                |
| `twin_chain.svg`                            | Physics Assets, catena (`Layer0`; ex `sounds_chain.svg`)                                                                                                                         | contorno `#353541` → `#3a2418`; grigi → ottone (catenella fra i due specchi)                            |
| `crest.png`                                 | Puzzle Pack II, `Tiles grey/tileGrey_41.png`                                                                                                                                     | grigi → argento caldo, bordo `#3a2418` (il sigillo sopra il portale)                                    |
| `glint_star8.png`                           | Particle Pack, `particleWhite_6`                                                                                                                                                 | luminanza → trasparenza, tinta crema (luccichii)                                                        |

### L'Hammam delle Soglie — `assets/hammam/`

Le quattro icone dei pulsanti sono **disegnate in SVG semplice** nello stile
della demo-3 (contorno `#3a2418`, colori pieni) e sono opera del progetto,
senza licenza esterna. Cupola, condutture, nicchia, lampada, vapore e raggi
sono disegnati in codice (`rooms/hammam.ts`). La sala riusa inoltre, senza
copiarli, gli asset della torre (`assets/tower/arch/`: muro, colonne, portale,
ante; `assets/tower/kenney/`: pavimento, stella) e
`assets/fountains/terrain_sand_horizontal_middle.svg` (davanzali).

| File            | Origine                                          |
| --------------- | ------------------------------------------------ |
| `dome_star.svg` | disegnato in SVG (stella a otto punte in cupola) |
| `pipe.svg`      | disegnato in SVG (condotta di bronzo ad angolo)  |
| `tablet.svg`    | disegnato in SVG (nicchia con tavola incisa)     |
| `door.svg`      | disegnato in SVG (porta ad arco con stella)      |

Ispirazione architettonica: Baños de Comares (Alhambra) e Bañuelo di Granada.

### La Madrasa delle Geometrie — `assets/madrasa/`

La sala è quasi tutta costruita in codice da pochi moduli ripetuti (peso degli asset
sotto i 50 KB). Asset **CC0 / pubblico dominio** (Openclipart: testo in
`assets/madrasa/LICENSE-Openclipart.txt`; Commons: `LICENSE-Wikimedia-Commons.txt`) e **un solo file CC BY-SA 3.0**, il pannello girih del pavimento (testo della licenza in
`assets/madrasa/LICENSE-CC-BY-SA-3.0.txt`). La sala riusa anche
`assets/tower/arch/wall.png` e `dado.png` (Desert Mosque and Madrasa Courtyard, CC0)
e il cielo comune `sky("mattina")`. I blu degli originali sono portati a turchese o
verde acqua; contorno `#3a2418`.

| File                                                                    | Originale                                                                                                                                                                                      | Ritocco                                                                                                                                                                                                                                                                                                                                                   |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `girih-pannello.svg`                                                    | **«Girih tiles4»** di **Cronholm144**, Wikimedia Commons, https://commons.wikimedia.org/wiki/File:Girih_tiles4.svg, licenza **CC BY-SA 3.0** (https://creativecommons.org/licenses/by-sa/3.0/) | solo le 52 tessere del rettangolo usato, coordinate arrotondate, cinque classi di colore (turchese, oro, verde acqua, terracotta, avorio) assegnate dal codice; **il file ritoccato, e il mosaico del pavimento che ne deriva (tessere ritagliate e messe in prospettiva in `rooms/madrasa.ts`), restano distribuiti con la stessa licenza CC BY-SA 3.0** |
| `astrolabio-madre.svg`, `astrolabio-rete.svg`, `astrolabio-alidada.svg` | Commons «Astrolabe mater / rete / alidade icon» (User:Ulugh, CC0), https://commons.wikimedia.org/wiki/File:Astrolabe_mater_icon.svg                                                            | sagome nere → ottone con contorno `#3a2418`                                                                                                                                                                                                                                                                                                               |
| `calotta.svg`                                                           | Openclipart 223468 «Rainbow Half Dome» (GDJ), https://openclipart.org/detail/223468                                                                                                            | 12 spicchi alterni turchese e verde acqua, contorno `#3a2418`                                                                                                                                                                                                                                                                                             |
| `campanello.svg`                                                        | Openclipart 22885 «Yellow Bell Icon» (chovynz), https://openclipart.org/detail/22885                                                                                                           | giallo → bronzo `#c9953f`, contorno `#3a2418`                                                                                                                                                                                                                                                                                                             |

Disegnati in codice (`rooms/madrasa.ts`), perché nessun asset li ha o per alleggerire:
muro basso con coronamento e fascia, **pishtaq** con l'arco acuto e i pennacchi,
**muqarnas** (sotto la calotta e lungo l'arco), **minareti bassi**, pavimento a maioliche
in prospettiva, cornici, nicchia e basamento dell'astrolabio, piedistalli, dais della cupola,
**retta della pendenza**, onde sonore, catene, la **stella a otto punte** sospesa (due
quadrati ruotati) e la **messa in prospettiva** del mosaico del pavimento a sala completata (pannelli girih ritagliati, da bordo a bordo). Moduli ripetuti: il **reticolo girih**
(una cella 40 × 40 come pattern: fasce, pennacchi, tamburo, portali), la **tessera** del
mosaico (un solo `<symbol>` usato nove volte), il **rosone** a sedici punte del disco
dell'astrolabio e la **scala dei gradi** (cerchi tratteggiati); tamburo e portali sono
ricostruiti da questi moduli, ispirati ai rilievi di Humayun's Tomb di Nina Garman (CC0), ma
non ne usano più i file. Animazioni in `rooms/madrasa.css`.

### Camera del Tempo — `assets/time/`

**Particle Pack**, **Generic Items #1** e **New Platformer Pack** di Kenney
(https://www.kenney.nl), licenza **CC0 1.0**, scaricati da OpenGameArt; testo
delle licenze in `assets/time/LICENSE-Kenney.txt`. La sala riusa inoltre
`assets/tower/` (ruote, casse, pavimento, stella, muro, maiolica, colonne,
portale e ante) e `assets/sky/` (pianeti, alone, sole dell'alba), importandoli
dal loro percorso.

**Sand Clock** (la grande clessidra), autore **sonild**, pubblicata su
OpenGameArt il 29 febbraio 2016: https://opengameart.org/content/sand-clock.
Licenza **CC0 1.0** (https://creativecommons.org/publicdomain/zero/1.0/),
verificata il **2026-12-02**. Nota: la licenza è dichiarata sulla pagina
dell'opera; il download è un SVG singolo, senza archivio né file di licenza
(nota in `assets/time/LICENSE-SandClock.txt`). Lo SVG è stato controllato: niente
script, attributi `on*`, `foreignObject` o riferimenti esterni.

Disegnati in codice, perché nessun pack li ha: il leggio di legno, il gradiente
dell'alba dietro le ante, il disco viola dietro il sigillo, i granelli che
scendono nel collo della clessidra, le ombre sotto gli oggetti e il velo viola
sopra muro e pavimento (`time.ts`). Il Visir non è disegnato: resta il quaderno.

| File             | Originale                                                 | Ritocco                                                                                   |
| ---------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `sandclock.svg`  | Sand Clock di sonild, `Sand clock svg_1.svg`              | `viewBox` stretto; stili in attributi; contorno `#3a2418`; vetro lilla, basi e sabbia oro |
| `lock.svg`       | New Platformer Pack, `Vector/Items/lock_yellow.svg`       | contorno `#353541` → `#3a2418`                                                            |
| `seal-ring.png`  | Particle Pack, `PNG (Transparent)/magic_02.png`           | luminanza come trasparenza, tinta oro, ridotto a 256 px                                   |
| `orbit-arc.png`  | Particle Pack, `twirl_01.png`                             | luminanza come trasparenza, tinta crema `#fff1c8`, ridotto a 256 px                       |
| `orbit-ring.png` | Particle Pack, `circle_02.png`                            | luminanza come trasparenza, tinta crema `#fff1c8`, ridotto a 256 px                       |
| `book.png`       | Generic Items #1, `PNG/Colored/genericItem_color_032.png` | ×2; copertina blu → bordeaux; contorno `#3a2418`                                          |
| `quill.png`      | Generic Items #1, `PNG/Colored/genericItem_color_029.png` | ×2; contorno `#3a2418`                                                                    |

## Prologo — `assets/prologue/`

Tavole di **Edmund Dulac** (1882–1953) per _Stories from the Arabian Nights_,
trad. Laurence Housman, Hodder and Stoughton, 1907. **Pubblico dominio**: in
Italia dal 2024 (70 anni dalla morte dell'autore), negli Stati Uniti perché
pubblicate prima del 1929. File presi da Wikimedia Commons, scansioni
dell'Internet Archive; ritocco comune: ridimensionate a 1200 px sul lato lungo,
JPEG qualità 72.

| File            | Originale su Wikimedia Commons                                      | Soggetto nel prologo  |
| --------------- | ------------------------------------------------------------------- | --------------------- |
| `copertina.jpg` | `File:Stories from the Arabian nights - London 1907 - plate 07.jpg` | il palazzo            |
| `tavola-1.jpg`  | `File:Stories from the Arabian nights - frontipiece.jpg`            | Sherazade             |
| `tavola-2.jpg`  | `File:Stories from the Arabian nights - London 1907 - plate 03.jpg` | il Visir              |
| `tavola-3.jpg`  | composizione (vedi sotto)                                           | il ladro nella loggia |

La copertina torna nell'ultima tavola del finale, l'alba.

`tavola-3.jpg` è una composizione: lo sfondo è una foto dell'autore del
progetto, una loggia moresca, rielaborata con un filtro in stile Dulac
(ChatGPT); il ladro è il ritaglio `assets/personaggi/ladro.webp`, da Dulac
(pubblico dominio), tinto di blu, con ombra e grana, sfumato in basso.

La seconda tavola del prologo, il Meccanismo del Tempo, non è di Dulac:

| File             | Originale                                                                                                                                                                                                                                                                                  | Soggetto nel prologo |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------- |
| `meccanismo.jpg` | «The Elephant Clock», foglio dal _Libro della conoscenza dei congegni meccanici ingegnosi_ di al-Jazari, copia del 1315 (Farrukh ibn ʿAbd al-Latif). The Metropolitan Museum of Art, 57.51.23, Open Access (pubblico dominio, CC0): https://www.metmuseum.org/art/collection/search/451402 | il palazzo-macchina  |

Ridimensionata a 1200 px sul lato lungo, JPEG qualità 72, come le altre.

## Passaggi e finale — `assets/tavole/`

Altre tavole dello stesso libro di Dulac (stessa licenza, fonte e ritocco del
prologo). Ognuna chiude un capitolo insieme all'outro di Sherazade e alla frase
della Voce (`game/prologue.ts`).

| File                 | Originale su Wikimedia Commons                                      | Dove                                                            |
| -------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------- |
| `corte.jpg`          | `File:Stories from the Arabian nights - London 1907 - plate 06.jpg` | fine della corte                                                |
| `cucina.jpg`         | `File:Stories from the Arabian nights - London 1907 - plate 05.jpg` | fine della cucina (la cucina del pescatore e del genio)         |
| `fontane.jpg`        | `File:Stories from the Arabian nights - London 1907 - plate 28.jpg` | fine delle fontane                                              |
| `bazar.jpg`          | `File:Stories from the Arabian nights - London 1907 - plate 23.jpg` | fine del bazar                                                  |
| `torre.jpg`          | `File:Stories from the Arabian nights - London 1907 - plate 12.jpg` | fine della torre                                                |
| `specchi.jpg`        | `File:Stories from the Arabian nights - London 1907 - plate 30.jpg` | fine degli specchi                                              |
| `campane.jpg`        | `File:Stories from the Arabian nights - London 1907 - plate 27.jpg` | fine dell'hammam (da sostituire: tavola dell'ex sala del vento) |
| `osservatorio.jpg`   | `File:Stories from the Arabian nights - London 1907 - plate 10.jpg` | fine dell'osservatorio                                          |
| `visir.jpg`          | `File:Stories from the Arabian nights - London 1907 - plate 17.jpg` | finale, il Visir                                                |
| `maestro.jpg`        | `File:Stories from the Arabian nights - London 1907 - plate 13.jpg` | non usata (era la Voce che si rivela, storia precedente)        |
| `tesoro.jpg`         | `File:Stories from the Arabian nights - London 1907 - plate 18.jpg` | fine della stanza segreta                                       |
| `madrasa.jpg`        | `File:Stories from the Arabian nights - London 1907 - plate 35.jpg` | fine della Madrasa delle Geometrie (stanza segreta)             |
| `finale-acqua.jpg`   | `File:Stories from the Arabian nights - London 1907 - plate 33.jpg` | finale, l'acqua riparte                                         |
| `finale-ombre.jpg`   | `File:Stories from the Arabian nights - London 1907 - plate 36.jpg` | finale, le ombre avanzano                                       |
| `finale-stelle.jpg`  | `File:Stories from the Arabian nights - London 1907 - plate 41.jpg` | finale, le stelle ripartono                                     |
| `finale-destino.jpg` | `File:Stories from the Arabian nights - London 1907 - plate 49.jpg` | finale, il destino del Visir                                    |
| `finale-alba.jpg`    | `File:Stories from the Arabian nights - London 1907 - plate 16.jpg` | finale, il ladro all'alba                                       |

Le tavole `finale-*.jpg` sono state ricompresse con qualità JPEG 55 (le altre 72) per tenerle sotto i 300 KB. Il finale riprende anche `meccanismo.jpg` del
prologo e la copertina.

Il finale ha anche un foglio di al-Jazari, come il prologo:

| File                    | Originale                                                                                                                                                                                                                                                                                                                                                                                                                                       | Soggetto nel finale    |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| `finale-ingranaggi.jpg` | «Design on Each Side for Waterwheel Worked by Donkey Power», foglio dal _Libro della conoscenza dei congegni meccanici ingegnosi_ di al-Jazari, copia del 1315. The Metropolitan Museum of Art, 55.121.11, Open Access (pubblico dominio, CC0); file su Wikimedia Commons: `File:"Design on Each Side for Waterwheel Worked by Donkey Power", Folio from a Book of the Knowledge of Ingenious Mechanical Devices by al-Jazari MET DT221792.jpg` | gli ingranaggi ruotano |

## Personaggi — `assets/personaggi/`

Figure ritagliate dalle tavole di **Edmund Dulac** per _Stories from the Arabian
Nights_ (1907), stessa licenza delle tavole del prologo: **pubblico dominio**.
Originali a piena risoluzione da Wikimedia Commons. Ritaglio: fondo tolto con
BiRefNet (`rembg`, `birefnet-general`, in locale) e, dove il fondo chiaro lo
confondeva, contorno tracciato a mano; ridimensionate a 900 px di altezza al
massimo, rese un po' più nitide e sature (maschera di contrasto, saturazione ×1,3, contrasto ×1,08), WebP qualità 86 con trasparenza. I `ritratto-*.webp` sono il volto della stessa figura, 240×240 px su fondo pergamena, per i quadretti dei dialoghi; `ritratto-ladro-duello.webp` è un ritaglio della stessa figura con il volto al centro, per il medaglione del duello. Servono come figure da visual novel
nei dialoghi (documento di progetto, §8).

| File             | Originale su Wikimedia Commons                                      | Chi                                                               |
| ---------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `sherazade.webp` | `File:Stories from the Arabian nights - frontipiece.jpg`            | Sherazade: mezzo busto, contorno a mano, sfumata in basso         |
| `ladro.webp`     | `File:Stories from the Arabian nights - London 1907 - plate 29.jpg` | il ladro: il ragazzo in basso a destra, con il vassoio in braccio |
| `custode.webp`   | `File:Stories from the Arabian nights - London 1907 - plate 38.jpg` | il Custode: il vecchio con il bastone                             |
| `visir.webp`     | `File:Stories from the Arabian nights - London 1907 - plate 21.jpg` | il Visir: l'uomo con l'alto cappello nero, contorno a mano        |

## Effetti sonori — `assets/audio/sfx/`

Pacchetti di Kenney (https://www.kenney.nl), licenza **CC0 1.0**, scaricati da
OpenGameArt (utente kenney). Testo della licenza in
`assets/audio/sfx/LICENSE-Kenney.txt`. Ogni file è convertito in mp3 mono 96
kbps con volume uniformato (ffmpeg `loudnorm`), senza altri ritocchi.

| File           | Originale              | Pacchetto                                                              |
| -------------- | ---------------------- | ---------------------------------------------------------------------- |
| `click.mp3`    | `select_001.ogg`       | Interface Sounds — https://opengameart.org/content/interface-sounds    |
| `open.mp3`     | `bookFlip3.ogg`        | RPG Sound Pack                                                         |
| `close.mp3`    | `bookFlip3.ogg`        | RPG Sound Pack                                                         |
| `hint.mp3`     | `question_001.ogg`     | Interface Sounds                                                       |
| `wrong.mp3`    | `drop_002.ogg`         | Interface Sounds                                                       |
| `unlock.mp3`   | `confirmation_002.ogg` | Interface Sounds                                                       |
| `page.mp3`     | `bookFlip1.ogg`        | RPG Sound Pack — https://opengameart.org/content/50-rpg-sound-effects  |
| `solved.mp3`   | `jingles_STEEL10.ogg`  | Music Jingles — https://opengameart.org/content/85-short-music-jingles |
| `complete.mp3` | `jingles_STEEL02.ogg`  | Music Jingles                                                          |

## Ambiente — `assets/audio/ambient/`

Registrazioni da OpenGameArt (e una da Pixabay), **CC0 1.0** salvo dove
indicato **CC-BY** (autore da citare), convertite in mp3 mono 64 kbps con volume alzato in modo
uniforme.

| File                 | Originale               | Autore e pagina                                                         | Ritocco                                                 |
| -------------------- | ----------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------- |
| `ambient/spento.mp3` | `dungeon_ambient_1.ogg` | JaggedStone — https://opengameart.org/content/loopable-dungeon-ambience | nessuno (già in loop)                                   |
| `ambient/acceso.mp3` | `birds-isaiah658.ogg`   | isaiah658 — https://opengameart.org/content/ambient-bird-sounds         | loop con dissolvenza incrociata di 3 s fra coda e testa |

`ambient/cucina-acceso.mp3` è un montaggio di 58 s (dissolvenza incrociata di 3 s
fra coda e testa): fuoco e pentola fanno da base, coltello e stoviglie entrano
ogni 5 s circa, con una leggera eco, 5–7 dB sopra la base.

| Parte     | Originale                         | Autore e pagina                                                  | Licenza   |
| --------- | --------------------------------- | ---------------------------------------------------------------- | --------- |
| fuoco     | `fire.wav`                        | PagDev — https://opengameart.org/content/fireplace-sound-loop    | CC0 1.0   |
| pentola   | `cooking_without_cover_01.ogg`    | TinyWorlds — https://opengameart.org/content/boiling-water-loops | CC0 1.0   |
| coltello  | `slow_chops_on_cutting_board.wav` | DavidW — https://opengameart.org/content/kitchen-ambience-sfx    | CC-BY 4.0 |
| stoviglie | `cookware_clatter.wav`            | DavidW — https://opengameart.org/content/kitchen-ambience-sfx    | CC-BY 4.0 |

`ambient/bazar-acceso-strato.mp3` è lo strato del bazar acceso, sopra il fondo
`chiusa`: un montaggio di 58 s (dissolvenza incrociata di 3 s
fra coda e testa): il calderone che ribolle (i due loop di bolle alternati) e il
braciere basso fanno da base; ogni 4–6 s entra un accento asciutto: gocce
dell'alambicco, tintinnii di vetro, bolle singole e due volte il tappo
dell'ampolla che salta; sei volte, dalla libreria, due o tre pagine voltate
di fila e una volta un libro posato.

| Parte     | Originale                                                                 | Autore e pagina                                                                | Licenza   |
| --------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | --------- |
| calderone | `bubbles-loop1-amp.wav`, `bubbles-loop2-amp.wav`, `bubbles-single1–3.wav` | bmaczero — https://opengameart.org/content/bubble-sound-effects                | CC0 1.0   |
| braciere  | `fire.wav`                                                                | PagDev — https://opengameart.org/content/fireplace-sound-loop                  | CC0 1.0   |
| gocce     | `Dripping Water.wav`                                                      | spookymodem — https://opengameart.org/content/dripping-water                   | CC-BY 3.0 |
| vetro     | `glass_bottle_open.mp3`, `glass_bottle_close.mp3`                         | sinny — https://opengameart.org/content/glass-bottle-open-close                | CC0 1.0   |
| tappo     | `cork.flac`                                                               | lamoot — https://opengameart.org/content/cork                                  | CC-BY 3.0 |
| pagine    | `bookFlip1–3.ogg`, `bookPlace1.ogg`                                       | Kenney (RPG Sound Pack) — https://opengameart.org/content/50-rpg-sound-effects | CC0 1.0   |

`ambient/torre-acceso-strato.mp3` è lo strato della torre degli ingranaggi
accesa, sopra il fondo `chiusa`: un montaggio di 58 s (dissolvenza incrociata
di 3 s fra coda e testa). La base è la grande ruota di legno che gira, scurita,
con sotto lo scappamento di un orologio abbassato di tono (orologio di torre);
ogni 4–6,5 s entra un accento: assi e travi in tensione, corde tirate, un
cigolio di legno abbassato di tono, una ruota dentata che scatta di qualche
dente, una carica a molla; due volte il contrappeso che scende. Leggera eco.

| Parte       | Originale                                                                                | Autore e pagina                                                               | Licenza   |
| ----------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | --------- |
| ruota       | `Loop_…_Large Wooden Device Turning.wav`                                                 | JC Sounds — https://opengameart.org/content/jc-sounds-mechanical-pack-vol-1   | CC-BY 4.0 |
| scatti      | `Single_…_Clockwork Gear_Small_01–04.wav`, `Single_…_Clockwork Wind Up_Engage_01–05.wav` | JC Sounds — https://opengameart.org/content/jc-sounds-mechanical-pack-vol-1   | CC-BY 4.0 |
| contrappeso | `Single_…_Large Mechanism Retract_02.wav`                                                | JC Sounds — https://opengameart.org/content/jc-sounds-mechanical-pack-vol-1   | CC-BY 4.0 |
| travi       | `amb_deck_creaks.wav`                                                                    | JC Sounds — https://opengameart.org/content/jc-sounds-pirate-pack-vol-1       | CC-BY 4.0 |
| corde       | `sfx_rope_pull_01–03.wav`                                                                | JC Sounds — https://opengameart.org/content/jc-sounds-pirate-pack-vol-1       | CC-BY 4.0 |
| legno       | `tree_creak.flac`                                                                        | AntumDeluge (da Department64) — https://opengameart.org/content/tree-creaking | CC0 1.0   |
| legno       | `wood_squeak_01–02.ogg`                                                                  | rubberduck — https://opengameart.org/content/100-cc0-metal-and-wood-sfx       | CC0 1.0   |
| orologio    | `ticking_clock.wav`                                                                      | bart — https://opengameart.org/content/ticking-clock                          | CC0 1.0   |

`ambient/specchi-spento-strato.mp3` è lo strato della galleria degli specchi
spenta, sopra il fondo `chiusa`: un montaggio di 58 s, con gli eventi disposti
in cerchio perché il loop si chiuda senza stacco. Quattro camminate caute di
5–7 passi, che si avvicinano e si allontanano, su ghiaia e ghiaccio (filtrati
fra 180 Hz e 7 kHz); su quasi ogni passo lo scricchiolio di cocci di vetro
(pezzi di 0,2–0,3 s presi dopo l'urto, alzati di tono e filtrati sopra 2,2 kHz);
fra una camminata e l'altra quattro cocci che si assestano. Leggera eco,
filtrato sotto 6,5 kHz per la distanza, −31 LUFS. Da acceso tace.

| Parte | Originale                                                                                         | Autore e pagina                                                                                | Licenza |
| ----- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ------- |
| passi | `Corsica_S-Walking_on_snow_covered_gravel_and_ice_01–24.flac`                                     | Corsica_S (estratti da qubodup) — https://opengameart.org/content/42-snow-and-gravel-footsteps | CC0 1.0 |
| cocci | `bfh1_glass_falling_01–04.ogg`, `bfh1_glass_breaking_01/03/05/06.ogg`, `bfh1_glass_hit_01–02.ogg` | rubberduck — https://opengameart.org/content/75-cc0-breaking-falling-hit-sfx                   | CC0 1.0 |

`ambient/chiusa-spento.mp3` è il fondo comune delle sale al chiuso (campo
`"ambient": "chiusa"` in `campaign.json`): il tratto quieto (24–50,5 s, senza le
ondate e i colpi horror) di un'ambienza Pixabay, ripetuto tre volte con
dissolvenze (70,5 s), alleggerito dei bassi; sopra, quattro cigolii di porta
lontani e due camminate di pantofole, filtrati e con una leggera eco.

| Parte | Originale                                          | Autore e pagina                                                                          | Licenza                 |
| ----- | -------------------------------------------------- | ---------------------------------------------------------------------------------------- | ----------------------- |
| fondo | `soundreality-horror-basement-ambience-615155.mp3` | soundreality — https://pixabay.com/sound-effects/horror-horror-basement-ambience-615155/ | Pixabay Content License |
| porte | `creaky_door_hinge.wav`                            | w.forster — https://opengameart.org/content/creaky-door-hinge-spooky                     | CC0 1.0                 |
| porte | `door_open_01.ogg`                                 | rubberduck — https://opengameart.org/content/100-cc0-metal-and-wood-sfx                  | CC0 1.0                 |
| porte | `sfx100v2_door_03.ogg`                             | rubberduck — https://opengameart.org/content/100-cc0-sfx-2                               | CC0 1.0                 |
| passi | `step_cloth1–4.ogg`                                | HaelDB — https://opengameart.org/content/footsteps-leather-cloth-armor                   | CC0 1.0                 |

## Musica — `assets/audio/music/`

Brani pubblicati su Pixabay dall'account del progetto (gritz16), senza Content
ID, compreso il brano del prologo. Per ogni file indicare qui titolo, pagina e capitolo.

| File           | Brano                                                             | Pagina                                                       | Capitolo                                                                                                                 |
| -------------- | ----------------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| `prologo.mp3`  | _Suspended time_, gritz16 (progetto), generato con Suno           | https://pixabay.com/music/suspended-time-647249/             | prologo, passaggi fra i capitoli e finale (185 s, ogni racconto parte da un punto diverso), normalizzato a −18 LUFS      |
| `camera.mp3`   | _The Shadow of the Caliph_, gritz16 (progetto), generato con Suno | https://suno.com/s/8pRzZ3AjGEO7JEJU (Pixabay: da pubblicare) | Capitolo VIII, La Camera del Tempo: lo scontro finale (212 s), normalizzato a −18 LUFS, 128 kbps                         |
| `vittoria.mp3` | _The Triumph of Al-Zahra_, gritz16 (progetto), generato con Suno  | https://suno.com/s/iSjpEZ3PzIx7IaCG (Pixabay: da pubblicare) | Epilogo: la liberazione della Camera del Tempo (219 s), normalizzato a −18 LUFS, 128 kbps; ancora non collegato al gioco |

`duello.mp3` non è del progetto: è _Arabian Epic music_ di **Copyright Free
Music**, licenza **CC BY 3.0** (https://creativecommons.org/licenses/by/3.0/),
da Wikimedia Commons (https://commons.wikimedia.org/wiki/File:Arabian_Epic_music.opus,
importato da YouTube, https://www.youtube.com/watch?v=fH9VM75Ls_A). Modifiche:
estratti 60 s (da 0:50 a 1:50), dissolvenze in entrata e in uscita, normalizzato
a −18 LUFS, convertito in mp3 a 128 kbps. Suona nel duello del bazar, fra il
Capitolo IV e il V (`docs/design/duello-del-bazar.md`).

Prima di _Suspended time_ il prologo usava una trascrizione per pianoforte della
_Shéhérazade_ di Rimsky-Korsakov (CC0, Wikimedia Commons), sostituita perché
si voleva un suono con strumenti arabi.
