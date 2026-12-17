"""Ombreggia un SVG piatto nello stile delle sale (come il forno della cucina).

Per ogni forma: tinta piena di base, una fascia chiara dal lato della luce e una
scura dal lato opposto, staccate dal bordo e senza contorno; il contorno
`#3a2418` resta solo all'esterno. Fascia = forma spostata di `distacco` meno
forma spostata di `distacco + fascia`, ritagliata sulla forma: segue il profilo
e si assottiglia da sola dove l'oggetto si stringe.

Uso (dalla radice del repository, partendo dall'originale piatto):

    python3 scripts/ombreggia-fasce.py piatto.svg ombreggiato.svg \
        --asse x --distacco 9 --fascia 11 \
        --base '#e0b04a' --luce '#f4d98e' --ombra '#c4923c'

`--asse x`: luce a sinistra, ombra a destra (pezzi verticali);
`--asse y`: luce in alto, ombra in basso (pezzi orizzontali).
Distacco e fascia sono in unità del viewBox dell'SVG.
Legge solo i tracciati `<path d="...">` dell'originale.
"""

import argparse
import pathlib
import re

INK = "#3a2418"


def shift(axis: str, v: float) -> str:
    return f"translate({v} 0)" if axis == "x" else f"translate(0 {v})"


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("src", type=pathlib.Path)
    ap.add_argument("dst", type=pathlib.Path)
    ap.add_argument("--asse", choices=["x", "y"], default="x")
    ap.add_argument("--distacco", type=float, required=True)
    ap.add_argument("--fascia", type=float, required=True)
    ap.add_argument("--base", required=True)
    ap.add_argument("--luce", required=True)
    ap.add_argument("--ombra", required=True)
    ap.add_argument("--tratto", type=float, default=9, help="spessore del contorno esterno")
    o = ap.parse_args()

    s = o.src.read_text()
    m = re.search(r"<svg\b[^>]*>", s)
    if not m:
        raise SystemExit("nessun <svg> nell'originale")
    paths = re.findall(r'<path\b[^>]*\sd="([^"]+)"', s)
    if not paths:
        raise SystemExit("nessun <path d=...> nell'originale")

    a, w, ax = o.distacco, o.fascia, o.asse
    big = 'maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="15000" height="15000"'
    out = [m.group(0), "<defs>"]
    for i, d in enumerate(paths):
        out.append(f'<path id="p{i}" fill-rule="evenodd" d="{d}"/>')
        out.append(f'<clipPath id="c{i}"><use href="#p{i}" clip-rule="evenodd"/></clipPath>')
        out.append(
            f'<mask id="l{i}" {big}><use href="#p{i}" fill="#fff" transform="{shift(ax, a)}"/>'
            f'<use href="#p{i}" fill="#000" transform="{shift(ax, a + w)}"/></mask>'
        )
        out.append(
            f'<mask id="s{i}" {big}><use href="#p{i}" fill="#fff" transform="{shift(ax, -a)}"/>'
            f'<use href="#p{i}" fill="#000" transform="{shift(ax, -a - w)}"/></mask>'
        )
    out.append("</defs><g>")
    for i, _ in enumerate(paths):
        out.append(
            f'<use href="#p{i}" fill="{o.base}"/>'
            f'<g clip-path="url(#c{i})"><use href="#p{i}" fill="{o.luce}" mask="url(#l{i})"/>'
            f'<use href="#p{i}" fill="{o.ombra}" mask="url(#s{i})"/></g>'
        )
    for i, _ in enumerate(paths):
        out.append(
            f'<use href="#p{i}" fill="none" stroke="{INK}" stroke-width="{o.tratto}" '
            'stroke-linejoin="round" stroke-linecap="round"/>'
        )
    out.append("</g>\n</svg>\n")
    o.dst.write_text("\n".join(out))


if __name__ == "__main__":
    main()
