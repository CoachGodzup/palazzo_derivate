# Demo-3 — Crediti e licenze degli asset

Tutti i file in `demo-3/assets/` sono elencati qui. Sono ammessi solo asset con
licenza CC0 o OFL verificata.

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
| `button_red_dark.png`          | `button_red.png`          | scurito (×0,82) per contrasto |
| `banner_hanging_dark.png`      | `banner_hanging.png`      | scurito (×0,80) per contrasto |
| `button_grey_light.png`        | `button_grey.png`         | schiarito (30 % verso bianco) |

## Font — `assets/fonts/`

**Fredoka**, © The Fredoka Project Authors, **SIL Open Font License 1.1**
(`assets/fonts/OFL.txt`). File `fredoka-500.woff2` e `fredoka-700.woff2`, subset
latino, dal pacchetto `@fontsource/fredoka` (https://fontsource.org/fonts/fredoka).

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
| `torch_off.svg`                 | stesso nome             | nessuno          |
| `torch_on_a.svg`                | stesso nome             | nessuno          |
| `torch_on_b.svg`                | stesso nome             | nessuno          |
| `weight.svg`                    | stesso nome             | nessuno          |

## Torre degli ingranaggi — scenario — `assets/tower/arch/`

Viste frontali ortografiche dei modelli del pack **Desert Mosque and Madrasa
Courtyard** ([3dassets.dev](https://3dassets.dev/packs/desert-mosque-and-madrasa-courtyard)),
licenza **CC0 1.0**, già presenti in `demo-4/assets/models/`. Sono immagini PNG
generate una volta sola (200 px per metro): la demo non carica modelli 3D.
Colori scaldati; contorno `#3a2418` aggiunto dove indicato.

| File             | Modello (`.glb`)          | Ritocco                          |
| ---------------- | ------------------------- | -------------------------------- |
| `wall.png`       | `courtyard-wall-bay-*`    | fughe riempite, tinta terracotta |
| `dado.png`       | `tiled-dado-panel-r-333*` | saturazione                      |
| `window.png`     | `iron-window-grille-*`    | contorno                         |
| `column.png`     | `prayer-hall-column-*`    | contorno                         |
| `portal.png`     | `madrasa-study-cell-*`    | contorno                         |
| `door-left.png`  | `madrasa-study-cell-*`    | anta sinistra ritagliata         |
| `door-right.png` | `madrasa-study-cell-*`    | anta destra ritagliata           |

## Illustrazione della corte

La scena della corte e le icone dei suoi meccanismi sono disegnate per questo
progetto in `scene.ts`: non usano asset esterni. Le icone della torre sono gli
sprite elencati sopra.
