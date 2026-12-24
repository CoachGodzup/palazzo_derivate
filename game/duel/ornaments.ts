/** Le figure del duello: borsa contesa, cartigli, angoli e sigillo del Visir. */
import ladroAvatar from "../assets/personaggi/ritratto-ladro-duello.webp";
import waxSeal from "../assets/ui/wax_seal.webp";

/** Il volto del ladro al centro: il ritratto dei dialoghi lo tiene di lato. */
export const THIEF_AVATAR = ladroAvatar;

/** La borsa contesa: un sacchetto di cuoio chiuso da un cordino, visto di fronte. */
export const BAG_SVG = `<svg viewBox="0 0 64 64">
  <path d="M22 18 Q32 24 42 18 L40 26 Q56 34 54 50 Q52 60 32 60 Q12 60 10 50 Q8 34 24 26 Z"
    fill="#b0703a" stroke="#3a2418" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M18 44 Q24 52 30 54" fill="none" stroke="#8a5428" stroke-width="2" stroke-linecap="round"/>
  <path d="M24 26 Q32 30 40 26" fill="none" stroke="#e8b84a" stroke-width="3" stroke-linecap="round"/>
  <path d="M22 18 Q26 10 32 14 Q38 10 42 18" fill="#c98547" stroke="#3a2418" stroke-width="2.5"/>
  <circle cx="32" cy="44" r="5" fill="#e8b84a" stroke="#3a2418" stroke-width="2"/>
</svg>`;

/**
 * Il cartiglio polilobato (toranj) che porta il titolo delle tavolette, come
 * nelle testate miniate persiane: il colore viene da `currentColor`.
 */
const TORANJ_SVG = `<svg class="duel-toranj" viewBox="0 0 220 52" preserveAspectRatio="none" aria-hidden="true">
  <path d="M8 26 Q20 6 40 12 Q52 2 70 8 Q90 0 110 6 Q130 0 150 8 Q168 2 180 12 Q200 6 212 26 Q200 46 180 40 Q168 50 150 44 Q130 52 110 46 Q90 52 70 44 Q52 50 40 40 Q20 46 8 26 Z"
    fill="currentColor" stroke="#3a2418" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M22 26 Q32 14 46 18 Q58 10 74 15 Q92 9 110 13 Q128 9 146 15 Q162 10 174 18 Q188 14 198 26 Q188 38 174 34 Q162 42 146 37 Q128 43 110 39 Q92 43 74 37 Q58 42 46 34 Q32 38 22 26 Z"
    fill="none" stroke="#e8b84a" stroke-width="1.5"/>
</svg>`;

/** La stella a otto punte (khatam) del sigillo del Visir. */
const star8 = (radius: number): string => {
  const inner = (radius * Math.cos(Math.PI / 4)) / Math.cos(Math.PI / 8);
  const points = Array.from({ length: 16 }, (_, index) => {
    const angle = -Math.PI / 2 + (index * Math.PI) / 8;
    const r = index % 2 === 0 ? radius : inner;
    return `${(40 + r * Math.cos(angle)).toFixed(1)} ${(40 + r * Math.sin(angle)).toFixed(1)}`;
  });
  return `M${points.join(" L")} Z`;
};

/**
 * Il sigillo del Visir: la ceralacca dipinta (`assets/ui/wax_seal.webp`) con
 * la stella d'oro a otto punte impressa sopra.
 */
export const SEAL_HTML = `<span class="duel-wax" aria-hidden="true"><img alt="" src="${waxSeal}" />
  <svg viewBox="0 0 80 80"><path d="${star8(30)}" fill="#e8b84a" stroke="#5a1a10" stroke-width="1.6" stroke-linejoin="round"/>
  <circle cx="40" cy="40" r="6" fill="#a8372a" stroke="#5a1a10" stroke-width="1.4"/></svg></span>`;

/** Il posto vuoto del sigillo, quando il Visir lo tiene. */
export const SEAL_EMPTY_HTML = `<svg viewBox="0 0 80 80" aria-hidden="true">
  <circle cx="40" cy="40" r="32" fill="none" stroke="#6b4a33" stroke-width="2.5" stroke-dasharray="6 5"/>
  <path d="${star8(18)}" fill="none" stroke="#6b4a33" stroke-width="1.5" stroke-linejoin="round" opacity=".55"/>
</svg>`;

/** I quattro angoli girih della tavoletta (`assets/ui/corner_girih.svg`). */
export const CORNERS = ["tl", "tr", "bl", "br"]
  .map((corner) => `<span class="duel-corner is-${corner}" aria-hidden="true"></span>`)
  .join("");

/** La cornice della tavoletta: cartiglio con il titolo, poi il contenuto. */
export const banner = (text: string, extra = ""): string =>
  `<p class="duel-banner ${extra}">${TORANJ_SVG}<span>${text}</span></p>`;
