/**
 * Le lingue del gioco (`docs/design/frontend.md`, sezione Lingue): italiano,
 * la lingua d'origine, e inglese.
 *
 * - I testi dell'interfaccia e del racconto stanno nei cataloghi
 *   `content/locales/{it,en}.json`; il backend legge dagli stessi file la
 *   sezione `feedback`.
 * - I contenuti dei capitoli restano in `content/campaign.json`, in italiano;
 *   le altre lingue ne traducono solo i testi in `content/locales/campaign/`,
 *   per id di capitolo e di meccanismo (`localizeCampaign`).
 * - La lingua si sceglie con `?lang=`, poi la scelta salvata, poi la lingua
 *   del browser; altrimenti l'italiano. Cambiarla ricarica la pagina.
 */
import it from "../content/locales/it.json";
import en from "../content/locales/en.json";
import enCampaign from "../content/locales/campaign/en.json";

export const LANGS = ["it", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "it";

export type Catalog = typeof it;

const CATALOGS: Record<Lang, unknown> = { it, en };
const STORAGE_KEY = "palazzo-derivate:lingua";

const isLang = (value: unknown): value is Lang => LANGS.includes(value as Lang);

/** `?lang=`, la scelta salvata, la lingua del browser, l'italiano. */
export function detectLang(): Lang {
  if (typeof window === "undefined") return DEFAULT_LANG;
  const fromQuery = new URLSearchParams(window.location.search).get("lang");
  let stored: string | null = null;
  try {
    stored = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    stored = null;
  }
  const fromBrowser = window.navigator?.language?.split("-")[0];
  for (const candidate of [fromQuery, stored, fromBrowser]) {
    if (!isLang(candidate)) continue;
    // Chi arriva con `?lang=` la ritrova passando di capitolo in capitolo.
    if (candidate === fromQuery && candidate !== stored) saveLang(candidate);
    return candidate;
  }
  return DEFAULT_LANG;
}

function saveLang(lang: Lang): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Senza storage la lingua vale solo per questa pagina.
  }
}

let active: Lang = detectLang();

export const lang = (): Lang => active;

/** Solo per i test: cambia la lingua senza ricaricare. */
export function useLang(next: Lang): void {
  active = next;
}

/** Salva la scelta e ricarica, togliendo un eventuale `?lang=` dall'indirizzo. */
export function setLang(next: Lang): void {
  if (next === active) return;
  saveLang(next);
  const url = new URL(window.location.href);
  url.searchParams.delete("lang");
  window.location.replace(url);
}

function lookup(catalog: unknown, key: string): unknown {
  return key.split(".").reduce<unknown>((value, part) => {
    if (value && typeof value === "object" && part in value) {
      return (value as Record<string, unknown>)[part];
    }
    return undefined;
  }, catalog);
}

/** Il valore di una chiave nella lingua attiva, con l'italiano di riserva. */
export function catalogValue<T>(key: string): T {
  const value = lookup(CATALOGS[active], key) ?? lookup(CATALOGS[DEFAULT_LANG], key);
  if (value === undefined) throw new Error(`[i18n] Testo mancante: ${key}`);
  return value as T;
}

/**
 * Un testo del catalogo, con i segnaposto `{nome}` sostituiti. Una chiave
 * assente in tutte le lingue resta visibile come nome tecnico.
 */
export function t(key: string, params?: Record<string, string | number>): string {
  const value = lookup(CATALOGS[active], key) ?? lookup(CATALOGS[DEFAULT_LANG], key);
  if (typeof value !== "string") {
    console.warn(`[i18n] Testo mancante: ${key}`);
    return key;
  }
  if (!params) return value;
  return value.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

/** Singolare o plurale: `{key}.one` per 1, `{key}.other` per gli altri. */
export function plural(
  key: string,
  count: number,
  params?: Record<string, string | number>,
): string {
  return t(`${key}.${count === 1 ? "one" : "other"}`, { count, ...params });
}

/** Una citazione fra le virgolette della lingua: «…» in italiano, “…” in inglese. */
export function quote(text: string): string {
  return `${t("quote.open")}${text}${t("quote.close")}`;
}

/** Numeri nella forma della lingua: virgola in italiano, punto in inglese. */
export function formatNumber(n: number, maximumFractionDigits = 3): string {
  return n.toLocaleString(active === "en" ? "en-GB" : "it-IT", { maximumFractionDigits });
}

/** Il numero in lettere, per i pochi casi che servono ai pulsanti. */
export function numberWord(n: number): string {
  return catalogValue<string[]>("numbers")[n] ?? String(n);
}

/**
 * Scrive i testi degli elementi annotati: `data-i18n` (testo),
 * `data-i18n-<attributo>` (aria-label, title, content, …).
 */
export function applyStaticTranslations(root: ParentNode = document): void {
  document.documentElement.lang = active;
  for (const element of root.querySelectorAll<HTMLElement>("*")) {
    for (const name of element.getAttributeNames()) {
      if (!name.startsWith("data-i18n")) continue;
      const key = element.getAttribute(name) ?? "";
      if (name === "data-i18n") element.textContent = t(key);
      else element.setAttribute(name.slice("data-i18n-".length), t(key));
    }
  }
}

/** Un oggetto di testi tradotti: ogni campo stringa sostituisce l'originale. */
type Overlay = { [key: string]: string | string[] | Overlay | Overlay[] | undefined };

function merge<T>(base: T, overlay: unknown): T {
  if (overlay === undefined || overlay === null) return base;
  if (typeof base === "string") return (typeof overlay === "string" ? overlay : base) as T;
  if (Array.isArray(base)) {
    if (!Array.isArray(overlay)) return base;
    return (base as unknown[]).map((item, i) => merge(item, (overlay as unknown[])[i])) as T;
  }
  if (base && typeof base === "object") {
    if (typeof overlay !== "object") return base;
    const result: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const [field, value] of Object.entries(base)) {
      result[field] = merge(value, (overlay as Record<string, unknown>)[field]);
    }
    return result as T;
  }
  return base;
}

interface CampaignLike {
  title: string;
  rooms: { id: string; mechanisms: { id: string }[] }[];
}

/** Gli overlay delle lingue diverse dall'italiano, per id. */
const CAMPAIGN_OVERLAYS: Partial<Record<Lang, unknown>> = { en: enCampaign };

/**
 * La campagna nella lingua attiva: struttura, formule e derivate restano
 * quelle di `campaign.json`; i testi tradotti sostituiscono gli italiani,
 * campo per campo. Ciò che manca resta in italiano.
 */
export function localizeCampaign<T extends CampaignLike>(campaign: T, target = active): T {
  const overlay = CAMPAIGN_OVERLAYS[target] as
    | {
        title?: string;
        rooms?: Record<string, Overlay & { mechanisms?: Record<string, Overlay> }>;
      }
    | undefined;
  if (!overlay) return campaign;
  return {
    ...campaign,
    title: overlay.title ?? campaign.title,
    rooms: campaign.rooms.map((room) => {
      const roomOverlay = overlay.rooms?.[room.id];
      if (!roomOverlay) return room;
      const { mechanisms: mechanismOverlays, ...fields } = roomOverlay;
      const localized = merge(room, fields);
      return {
        ...localized,
        mechanisms: room.mechanisms.map((mechanism) =>
          merge(mechanism, mechanismOverlays?.[mechanism.id]),
        ),
      };
    }),
  };
}
