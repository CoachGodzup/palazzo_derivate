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
  /** Passaggi che la tecnica sa risolvere, in ordine di preferenza. */
  steps: readonly StepKey[];
  /** Dove la tecnica serve, per il messaggio «in attesa». */
  target: string;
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
    steps: ["product"],
    target: "un prodotto",
    description: "Sui prodotti risolve f'·g: a te resta f·g'.",
  },
  quotient_numerator: {
    id: "quotient_numerator",
    name: "Numeratore",
    steps: ["quotient"],
    target: "un quoziente",
    description: "Sui quozienti risolve f'·g e scrive il denominatore: a te resta f·g'.",
  },
  logexp_transform: {
    id: "logexp_transform",
    name: "Trasformazione",
    steps: ["logexp"],
    target: "un ln o un eˣ in un prodotto, quoziente o boss",
    description: "Deriva il fattore ln o eˣ di prodotti e quozienti; sui boss la funzione esterna.",
  },
  inner_derivative: {
    id: "inner_derivative",
    name: "Derivata interna",
    steps: ["inner", "trig"],
    target: "un boss o un seno/coseno in un prodotto o quoziente",
    description:
      "Sui boss calcola u', la derivata interna; nei prodotti e quozienti deriva seno e coseno.",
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
    title: "Signora di ln ed eˣ",
    favoredFamilies: ["logexp"],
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
    favoredFamilies: ["trig", "chain"],
    passiveBonus: 0.15,
    ability: "inner_derivative",
    glyph: "f(g)",
    hue: 265,
    identity: "Goniometria secca e caccia ai boss",
  },
];

export function characterById(id: string): Character {
  const found = CHARACTERS.find((character) => character.id === id);
  if (!found) throw new Error(`Personaggio sconosciuto: ${id}`);
  return found;
}
