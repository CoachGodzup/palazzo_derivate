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

Con `--per-forma` (oggetti a più tinte, come i calderoni) ogni tracciato tiene
la sua tinta, la sua trasformazione e il suo contorno, nell'ordine originale;
fascia chiara e scura si ricavano dalla tinta (`--schiarisci`, `--scurisci`).
I tracciati senza contorno (l'interno di una bocca) restano piatti:

    python3 scripts/ombreggia-fasce.py piatto.svg ombreggiato.svg \
        --per-forma --distacco 30 --fascia 40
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
    ap.add_argument("--base")
    ap.add_argument("--luce")
    ap.add_argument("--ombra")
    ap.add_argument("--per-forma", action="store_true", help="ogni tracciato tiene la sua tinta")
    ap.add_argument("--schiarisci", type=float, default=0.3, help="verso il bianco, 0–1")
    ap.add_argument("--scurisci", type=float, default=0.25, help="verso il nero, 0–1")
    ap.add_argument("--tratto", type=float, default=9, help="spessore del contorno esterno")
    o = ap.parse_args()
    if o.per_forma:
        per_forma(o)
        return
    if not (o.base and o.luce and o.ombra):
        raise SystemExit("servono --base, --luce e --ombra (oppure --per-forma)")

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


def mix(color: str, target: int, t: float) -> str:
    """Mescola la tinta verso il bianco (255) o il nero (0)."""
    c = color.lstrip("#")
    rgb = [int(c[i : i + 2], 16) for i in (0, 2, 4)]
    return "#" + "".join(f"{round(v + (target - v) * t):02x}" for v in rgb)


def attr(tag: str, name: str) -> str | None:
    m = re.search(rf'\s{name}="([^"]*)"', tag)
    return m.group(1) if m else None


def per_forma(o: argparse.Namespace) -> None:
    s = o.src.read_text()
    m = re.search(r"<svg\b[^>]*>", s)
    if not m:
        raise SystemExit("nessun <svg> nell'originale")
    tags = re.findall(r"<path\b[^>]*>", s)
    if not tags:
        raise SystemExit("nessun <path> nell'originale")
    a, w, ax = o.distacco, o.fascia, o.asse
    big = 'maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="15000" height="15000"'
    defs, body = [], []
    for i, tag in enumerate(tags):
        d, fill = attr(tag, "d"), attr(tag, "fill") or "#000000"
        tr = attr(tag, "transform")
        stroke, sw = attr(tag, "stroke"), attr(tag, "stroke-width") or str(o.tratto)
        t = f' transform="{tr}"' if tr else ""
        defs.append(f'<path id="p{i}" fill-rule="evenodd"{t} d="{d}"/>')
        body.append(f'<use href="#p{i}" fill="{fill}"/>')
        if not stroke or stroke == "none":
            continue
        defs.append(f'<clipPath id="c{i}"><use href="#p{i}" clip-rule="evenodd"/></clipPath>')
        for name, sign in (("l", 1), ("s", -1)):
            defs.append(
                f'<mask id="{name}{i}" {big}><use href="#p{i}" fill="#fff" transform="{shift(ax, sign * a)}"/>'
                f'<use href="#p{i}" fill="#000" transform="{shift(ax, sign * (a + w))}"/></mask>'
            )
        body.append(
            f'<g clip-path="url(#c{i})"><use href="#p{i}" fill="{mix(fill, 255, o.schiarisci)}" mask="url(#l{i})"/>'
            f'<use href="#p{i}" fill="{mix(fill, 0, o.scurisci)}" mask="url(#s{i})"/></g>'
        )
        body.append(
            f'<use href="#p{i}" fill="none" stroke="{stroke}" stroke-width="{sw}" '
            'stroke-linejoin="round" stroke-linecap="round"/>'
        )
    o.dst.write_text("\n".join([m.group(0), "<defs>", *defs, "</defs><g>", *body, "</g>\n</svg>\n"]))


if __name__ == "__main__":
    main()
