import type { Family, StepKey } from "./exercises";
import pitagoraUrl from "./assets/portraits/pitagora.jpg";
import euclideUrl from "./assets/portraits/euclide.jpg";
import archimedeUrl from "./assets/portraits/archimede.jpg";
import fibonacciUrl from "./assets/portraits/fibonacci.jpg";
import newtonUrl from "./assets/portraits/newton.jpg";
import leibnizUrl from "./assets/portraits/leibniz.jpg";
import eulerUrl from "./assets/portraits/euler.jpg";
import noetherUrl from "./assets/portraits/noether.jpg";
import germainUrl from "./assets/portraits/germain.jpg";
import agnesiUrl from "./assets/portraits/agnesi.jpg";
import kovalevskayaUrl from "./assets/portraits/kovalevskaya.jpg";
import khwarizmiUrl from "./assets/portraits/khwarizmi.jpg";
import khayyamUrl from "./assets/portraits/khayyam.jpg";
import haythamUrl from "./assets/portraits/haytham.jpg";
import biruniUrl from "./assets/portraits/biruni.png";
import hypatiaUrl from "./assets/portraits/hypatia.jpg";
import tabiriUrl from "./assets/portraits/tabiri.jpg";
import johnsonUrl from "./assets/portraits/johnson.jpg";
import blackwellUrl from "./assets/portraits/blackwell.jpg";
import robinsonUrl from "./assets/portraits/robinson.jpg";
import liuhuiUrl from "./assets/portraits/liuhui.jpg";
import zuUrl from "./assets/portraits/zu.jpg";
import chenUrl from "./assets/portraits/chen.jpg";
import ramanujanUrl from "./assets/portraits/ramanujan.jpg";

/**
 * Personaggi definiti da dati: matematici di tutto il mondo, con il ritratto
 * di Wikipedia. Le tecniche speciali sono registrate per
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
  /** Anni di vita, come testo (a volte approssimati). */
  years: string;
  place: string;
  /** Area del mondo, per raggruppare e colorare. */
  region: string;
  /** Tinta dell'area (gradi HSL), usata per i bordi e il pannello. */
  hue: number;
  /** Ritratto da Wikimedia Commons: crediti in `CREDITS.md`. */
  portrait: string;
  /** Breve descrizione mostrata nella selezione. */
  bio: string;
  /**
   * Poteri: nessun personaggio ne ha, per ora (decisione del 9 dicembre 2026).
   * Il motore li supporta ancora, quando sono presenti: la barra speciale e il
   * bonus sulla famiglia favorita compaiono solo per chi li definisce.
   */
  favoredFamilies?: readonly Family[];
  passiveBonus?: number;
  ability?: AbilityId;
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

const portraits: Record<string, string> = {
  pitagora: pitagoraUrl,
  euclide: euclideUrl,
  archimede: archimedeUrl,
  fibonacci: fibonacciUrl,
  newton: newtonUrl,
  leibniz: leibnizUrl,
  euler: eulerUrl,
  noether: noetherUrl,
  germain: germainUrl,
  agnesi: agnesiUrl,
  kovalevskaya: kovalevskayaUrl,
  khwarizmi: khwarizmiUrl,
  khayyam: khayyamUrl,
  haytham: haythamUrl,
  biruni: biruniUrl,
  hypatia: hypatiaUrl,
  tabiri: tabiriUrl,
  johnson: johnsonUrl,
  blackwell: blackwellUrl,
  robinson: robinsonUrl,
  liuhui: liuhuiUrl,
  zu: zuUrl,
  chen: chenUrl,
  ramanujan: ramanujanUrl,
};

export const CHARACTERS: readonly Character[] = [
  {
    id: "pitagora",
    name: "Pitagora",
    years: "c. 570–495 a.C.",
    place: "Samo e Crotone (Magna Grecia)",
    region: "Europa",
    hue: 38,
    portrait: portraits["pitagora"],
    bio: "Fondò a Crotone una scuola in cui tutto era numero; al suo nome è legato il teorema sul triangolo rettangolo.",
  },
  {
    id: "euclide",
    name: "Euclide",
    years: "III secolo a.C.",
    place: "Alessandria d'Egitto (Grecia)",
    region: "Europa",
    hue: 38,
    portrait: portraits["euclide"],
    bio: "Negli «Elementi» ordinò la geometria in definizioni e dimostrazioni: un libro studiato per oltre duemila anni. Il ritratto è di fantasia.",
  },
  {
    id: "archimede",
    name: "Archimede",
    years: "c. 287–212 a.C.",
    place: "Siracusa (Grecia)",
    region: "Europa",
    hue: 38,
    portrait: portraits["archimede"],
    bio: "Calcolò aree e volumi con il metodo di esaustione, un antenato dell'integrale, e trovò la legge della spinta nei liquidi.",
  },
  {
    id: "fibonacci",
    name: "Leonardo Fibonacci",
    years: "c. 1170–1250",
    place: "Pisa (Italia)",
    region: "Europa",
    hue: 38,
    portrait: portraits["fibonacci"],
    bio: "Portò in Europa le cifre indo-arabiche con il «Liber abaci»; la sua successione 1, 1, 2, 3, 5, 8… è famosa.",
  },
  {
    id: "newton",
    name: "Isaac Newton",
    years: "1642–1727",
    place: "Inghilterra",
    region: "Europa",
    hue: 38,
    portrait: portraits["newton"],
    bio: "Inventò il calcolo infinitesimale insieme a Leibniz: le derivate le chiamava «flussioni».",
  },
  {
    id: "leibniz",
    name: "Gottfried Wilhelm Leibniz",
    years: "1646–1716",
    place: "Germania",
    region: "Europa",
    hue: 38,
    portrait: portraits["leibniz"],
    bio: "Inventò il calcolo in modo indipendente e ci lasciò la notazione dy/dx che usiamo ancora.",
  },
  {
    id: "euler",
    name: "Leonhard Euler",
    years: "1707–1783",
    place: "Svizzera",
    region: "Europa",
    hue: 38,
    portrait: portraits["euler"],
    bio: "Il matematico più prolifico della storia: dobbiamo a lui la notazione f(x) e la lettera e.",
  },
  {
    id: "noether",
    name: "Emmy Noether",
    years: "1882–1935",
    place: "Germania",
    region: "Europa",
    hue: 38,
    portrait: portraits["noether"],
    bio: "Fondò l'algebra astratta moderna; il suo teorema lega le simmetrie alle leggi di conservazione.",
  },
  {
    id: "germain",
    name: "Sophie Germain",
    years: "1776–1831",
    place: "Francia",
    region: "Europa",
    hue: 38,
    portrait: portraits["germain"],
    bio: "Studiò sotto pseudonimo maschile per farsi prendere sul serio; lavorò sull'ultimo teorema di Fermat.",
  },
  {
    id: "agnesi",
    name: "Maria Gaetana Agnesi",
    years: "1718–1799",
    place: "Italia",
    region: "Europa",
    hue: 38,
    portrait: portraits["agnesi"],
    bio: "Scrisse un manuale completo di calcolo differenziale e integrale, le «Istituzioni analitiche».",
  },
  {
    id: "kovalevskaya",
    name: "Sofja Kovalevskaja",
    years: "1850–1891",
    place: "Russia",
    region: "Europa",
    hue: 38,
    portrait: portraits["kovalevskaya"],
    bio: "Una delle prime donne con un dottorato in matematica; insegnò a Stoccolma e studiò le equazioni alle derivate parziali.",
  },
  {
    id: "khwarizmi",
    name: "Al-Khwarizmi",
    years: "c. 780–850",
    place: "Baghdad (Persia)",
    region: "Mondo islamico",
    hue: 172,
    portrait: portraits["khwarizmi"],
    bio: "Dal suo nome viene «algoritmo»; il titolo del suo libro, al-jabr, ha dato il nome all'algebra.",
  },
  {
    id: "khayyam",
    name: "Omar Khayyam",
    years: "1048–1131",
    place: "Persia",
    region: "Mondo islamico",
    hue: 172,
    portrait: portraits["khayyam"],
    bio: "Poeta e matematico: classificò le equazioni di terzo grado e le risolse con le coniche.",
  },
  {
    id: "haytham",
    name: "Ibn al-Haytham",
    years: "c. 965–1040",
    place: "Basra e Il Cairo",
    region: "Mondo islamico",
    hue: 172,
    portrait: portraits["haytham"],
    bio: "Padre dell'ottica: studiò la visione con gli esperimenti e calcolò volumi sommando potenze.",
  },
  {
    id: "biruni",
    name: "Al-Biruni",
    years: "973–1048",
    place: "Khwarezm (Asia centrale)",
    region: "Mondo islamico",
    hue: 172,
    portrait: portraits["biruni"],
    bio: "Misurò il raggio della Terra con la trigonometria, partendo dall'altezza di una montagna.",
  },
  {
    id: "hypatia",
    name: "Ipazia",
    years: "c. 360–415",
    place: "Alessandria d'Egitto",
    region: "Africa",
    hue: 95,
    portrait: portraits["hypatia"],
    bio: "Matematica e astronoma, guidò la scuola di Alessandria. Il ritratto è un'immagine tradizionale, non un volto documentato.",
  },
  {
    id: "tabiri",
    name: "Angela Tabiri",
    years: "vivente",
    place: "Ghana",
    region: "Africa",
    hue: 95,
    portrait: portraits["tabiri"],
    bio: "Matematica ghanese di oggi: si occupa di algebra e incoraggia le ragazze africane a studiare matematica.",
  },
  {
    id: "johnson",
    name: "Katherine Johnson",
    years: "1918–2020",
    place: "Stati Uniti",
    region: "Americhe",
    hue: 215,
    portrait: portraits["johnson"],
    bio: "Alla NASA calcolò le traiettorie dei primi voli spaziali americani e controllò a mano l'orbita di John Glenn.",
  },
  {
    id: "blackwell",
    name: "David Blackwell",
    years: "1919–2010",
    place: "Stati Uniti",
    region: "Americhe",
    hue: 215,
    portrait: portraits["blackwell"],
    bio: "Statistico e studioso di teoria dei giochi, primo afroamericano nell'Accademia nazionale delle scienze.",
  },
  {
    id: "robinson",
    name: "Julia Robinson",
    years: "1919–1985",
    place: "Stati Uniti",
    region: "Americhe",
    hue: 215,
    portrait: portraits["robinson"],
    bio: "Contribuì alla soluzione del decimo problema di Hilbert; fu la prima donna presidente della Società matematica americana.",
  },
  {
    id: "liuhui",
    name: "Liu Hui",
    years: "III secolo",
    place: "Cina",
    region: "Asia",
    hue: 350,
    portrait: portraits["liuhui"],
    bio: "Commentò i «Nove capitoli sull'arte matematica» e stimò π con poligoni a 96 lati.",
  },
  {
    id: "zu",
    name: "Zu Chongzhi",
    years: "429–500",
    place: "Cina",
    region: "Asia",
    hue: 350,
    portrait: portraits["zu"],
    bio: "Calcolò π tra 3,1415926 e 3,1415927: un record rimasto imbattuto per quasi mille anni.",
  },
  {
    id: "chen",
    name: "Chen Jingrun",
    years: "1933–1996",
    place: "Cina",
    region: "Asia",
    hue: 350,
    portrait: portraits["chen"],
    bio: "Il suo teorema è il passo più vicino alla congettura di Goldbach: ogni pari grande è un primo più un quasi-primo.",
  },
  {
    id: "ramanujan",
    name: "Srinivasa Ramanujan",
    years: "1887–1920",
    place: "India",
    region: "Asia",
    hue: 295,
    portrait: portraits["ramanujan"],
    bio: "Autodidatta di Madras: scrisse a Hardy, a Cambridge, con formule su serie, frazioni continue e π.",
  },
];

export function characterById(id: string): Character {
  const found = CHARACTERS.find((character) => character.id === id);
  if (!found) throw new Error(`Personaggio sconosciuto: ${id}`);
  return found;
}
