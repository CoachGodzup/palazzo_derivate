import type { Family, StepKey } from "./exercises";

/**
 * Personaggi definiti da dati. Le tecniche speciali sono registrate per
 * identificativo: il motore non conosce i singoli personaggi.
 */

export type AbilityId =
  "product_decomposition" | "quotient_numerator" | "logexp_transform" | "inner_derivative";

export interface Ability {
  id: AbilityId;
  name: string;
  /** Passaggio dell'esercizio che la tecnica risolve. */
  step: StepKey;
  description: string;
}

export interface Character {
  id: string;
  name: string;
  title: string;
  favoredFamilies: readonly Family[];
  passiveBonus: number;
  ability: AbilityId;
  /** Glifo del ritratto provvisorio. */
  glyph: string;
  /** Tinta del ritratto (gradi HSL). */
  hue: number;
  identity: string;
}

export const ABILITIES: Record<AbilityId, Ability> = {
  product_decomposition: {
    id: "product_decomposition",
    name: "Scomposizione",
    step: "product",
    description: "Risolve f'·g nella regola del prodotto: a te resta f·g'.",
  },
  quotient_numerator: {
    id: "quotient_numerator",
    name: "Numeratore",
    step: "quotient",
    description: "Risolve f'·g al numeratore e scrive il denominatore: a te resta f·g'.",
  },
  logexp_transform: {
    id: "logexp_transform",
    name: "Trasformazione",
    step: "logexp",
    description: "Deriva il blocco ln o e^: a te resta il resto della funzione.",
  },
  inner_derivative: {
    id: "inner_derivative",
    name: "Derivata interna",
    step: "inner",
    description: "Calcola u', la derivata della funzione interna: a te la funzione esterna.",
  },
};

export const CHARACTERS: readonly Character[] = [
  {
    id: "leibniz",
    name: "Leibniz",
    title: "Maestro dei prodotti",
    favoredFamilies: ["product"],
    passiveBonus: 0.15,
    ability: "product_decomposition",
    glyph: "f·g",
    hue: 38,
    identity: "Combo regolari e affidabili",
  },
  {
    id: "quotient",
    name: "Quotient",
    title: "Lama dei quozienti",
    favoredFamilies: ["quotient"],
    passiveBonus: 0.15,
    ability: "quotient_numerator",
    glyph: "f/g",
    hue: 350,
    identity: "Esercizi duri, attacchi incisivi",
  },
  {
    id: "logaritmica",
    name: "Logaritmica",
    title: "Signora di ln ed e^x",
    favoredFamilies: ["logarithm", "exponential"],
    passiveBonus: 0.15,
    ability: "logexp_transform",
    glyph: "ln",
    hue: 160,
    identity: "Rapidità e precisione",
  },
  {
    id: "catena",
    name: "Catena",
    title: "Spezzacatene",
    favoredFamilies: ["chain"],
    passiveBonus: 0.15,
    ability: "inner_derivative",
    glyph: "f(g)",
    hue: 265,
    identity: "Versatile sugli esercizi complessi",
  },
];

export function characterById(id: string): Character {
  const found = CHARACTERS.find((character) => character.id === id);
  if (!found) throw new Error(`Personaggio sconosciuto: ${id}`);
  return found;
}
