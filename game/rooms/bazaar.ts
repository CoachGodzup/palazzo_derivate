/**
 * Il bazar degli alchimisti (capitolo 4, tramonto).
 *
 * Segnaposto: finché la stanza non è illustrata usa la schermata semplice con i
 * tipi di meccanismo definitivi. Va sostituito dalla scena composta di asset
 * pronti, come `tower.ts`; regole in `docs/design/style.md`, sezione 9.
 */
import { plainScene } from "../plain";

export const BAZAAR = plainScene(["⚗", "⚗", "⚗", "⚗"], ["flask", "still", "essence", "compound"]);
