"""Genera `content/fighter.json`, gli esercizi di Deriv Fighter.

Regole semplici (decisione dell'8 dicembre 2026): polinomi con al massimo tre
termini, prodotti di due fattori elementari, quozienti semplici, goniometriche
e logaritmi/esponenziali «secchi». Le funzioni composte compaiono solo come
boss, inviati dagli attacchi più forti.

Le funzioni sono scritte qui a mano; derivate, LaTeX e passaggi delle tecniche
speciali li calcola il motore del Palazzo (`server/app/symbolic.py`), così la
matematica ha una sola fonte di verità. Il file generato va rigenerato dopo
ogni modifica a questa lista:

    UV_PROJECT_ENVIRONMENT=.venv uv run --project server python scripts/fighter_content.py

`server/tests/test_fighter_content.py` ricontrolla il file con SymPy.
"""

from __future__ import annotations

import json
import sys
from dataclasses import dataclass
from pathlib import Path

import sympy as sp

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "server"))

from app.symbolic import expected_derivative, parse_expression

X = sp.Symbol("x", real=True)
BASE_POINTS = {"easy": 100, "medium": 150, "hard": 220}


@dataclass
class Spec:
    id: str
    family: str
    difficulty: str
    expression: str
    product: tuple[str, str] | None = None
    quotient: tuple[str, str] | None = None
    # Parte goniometrica o log/esp dell'espressione, derivata dalla tecnica speciale.
    trig: str | None = None
    logexp: str | None = None
    # Solo per i boss: funzione interna u della composizione.
    inner: str | None = None


def ex(id: str, family: str, difficulty: str, expression: str, **kw: object) -> Spec:
    return Spec(id, family, difficulty, expression, **kw)  # type: ignore[arg-type]


SPECS: list[Spec] = [
    # --- Polinomi, al massimo tre termini ------------------------------------
    ex("polynomial_e1", "polynomial", "easy", "x^2+3*x"),
    ex("polynomial_e2", "polynomial", "easy", "4*x^3-x"),
    ex("polynomial_e3", "polynomial", "easy", "x^2-5*x+2"),
    ex("polynomial_m1", "polynomial", "medium", "2*x^3-5*x^2+x"),
    ex("polynomial_m2", "polynomial", "medium", "x^4+3*x^2-6"),
    ex("polynomial_m3", "polynomial", "medium", "5*x^3-2*x+4"),
    ex("polynomial_h1", "polynomial", "hard", "3*x^5-4*x^3+2*x"),
    ex("polynomial_h2", "polynomial", "hard", "2*x^7-x^4+9"),
    ex("polynomial_h3", "polynomial", "hard", "6*x^5+x^4-3*x^2"),
    # --- Prodotti di due fattori elementari ----------------------------------
    ex(
        "product_e1",
        "product",
        "easy",
        "x*sin(x)",
        product=("x", "sin(x)"),
        trig="sin(x)",
    ),
    ex(
        "product_e2",
        "product",
        "easy",
        "x*exp(x)",
        product=("x", "exp(x)"),
        logexp="exp(x)",
    ),
    ex(
        "product_e3",
        "product",
        "easy",
        "x*cos(x)",
        product=("x", "cos(x)"),
        trig="cos(x)",
    ),
    ex(
        "product_e4",
        "product",
        "easy",
        "x*ln(x)",
        product=("x", "ln(x)"),
        logexp="ln(x)",
    ),
    ex(
        "product_m1",
        "product",
        "medium",
        "x^2*cos(x)",
        product=("x^2", "cos(x)"),
        trig="cos(x)",
    ),
    ex(
        "product_m2",
        "product",
        "medium",
        "x^3*ln(x)",
        product=("x^3", "ln(x)"),
        logexp="ln(x)",
    ),
    ex(
        "product_m3",
        "product",
        "medium",
        "x^2*exp(x)",
        product=("x^2", "exp(x)"),
        logexp="exp(x)",
    ),
    ex(
        "product_h1",
        "product",
        "hard",
        "sin(x)*cos(x)",
        product=("sin(x)", "cos(x)"),
        trig="sin(x)",
    ),
    ex(
        "product_h2",
        "product",
        "hard",
        "exp(x)*sin(x)",
        product=("exp(x)", "sin(x)"),
        trig="sin(x)",
        logexp="exp(x)",
    ),
    ex(
        "product_h3",
        "product",
        "hard",
        "ln(x)*cos(x)",
        product=("ln(x)", "cos(x)"),
        trig="cos(x)",
        logexp="ln(x)",
    ),
    # --- Quozienti semplici ---------------------------------------------------
    ex("quotient_e1", "quotient", "easy", "x/(x+1)", quotient=("x", "x+1")),
    ex("quotient_e2", "quotient", "easy", "(x+2)/(x-1)", quotient=("x+2", "x-1")),
    ex("quotient_e3", "quotient", "easy", "(2*x)/(x-3)", quotient=("2*x", "x-3")),
    ex(
        "quotient_m1",
        "quotient",
        "medium",
        "sin(x)/x",
        quotient=("sin(x)", "x"),
        trig="sin(x)",
    ),
    ex(
        "quotient_m2",
        "quotient",
        "medium",
        "ln(x)/x",
        quotient=("ln(x)", "x"),
        logexp="ln(x)",
    ),
    ex(
        "quotient_m3",
        "quotient",
        "medium",
        "exp(x)/x",
        quotient=("exp(x)", "x"),
        logexp="exp(x)",
    ),
    ex("quotient_h1", "quotient", "hard", "x^2/(x^2+1)", quotient=("x^2", "x^2+1")),
    ex(
        "quotient_h2",
        "quotient",
        "hard",
        "cos(x)/x^2",
        quotient=("cos(x)", "x^2"),
        trig="cos(x)",
    ),
    ex(
        "quotient_h3",
        "quotient",
        "hard",
        "exp(x)/(x+1)",
        quotient=("exp(x)", "x+1"),
        logexp="exp(x)",
    ),
    # --- Goniometriche secche -------------------------------------------------
    ex("trig_e1", "trig", "easy", "sin(x)+x^2", trig="sin(x)"),
    ex("trig_e2", "trig", "easy", "2*cos(x)+x", trig="2*cos(x)"),
    ex("trig_e3", "trig", "easy", "3*sin(x)-x", trig="3*sin(x)"),
    ex("trig_m1", "trig", "medium", "2*sin(x)-3*cos(x)", trig="2*sin(x)"),
    ex("trig_m2", "trig", "medium", "4*cos(x)+x^3", trig="4*cos(x)"),
    ex("trig_m3", "trig", "medium", "5*sin(x)+2*x^2", trig="5*sin(x)"),
    ex("trig_h1", "trig", "hard", "3*sin(x)-2*cos(x)+x^2", trig="3*sin(x)-2*cos(x)"),
    ex("trig_h2", "trig", "hard", "4*cos(x)-sin(x)+5*x", trig="4*cos(x)-sin(x)"),
    ex("trig_h3", "trig", "hard", "2*sin(x)+3*cos(x)-x^3", trig="2*sin(x)+3*cos(x)"),
    # --- Logaritmi ed esponenziali secchi ------------------------------------
    ex("logexp_e1", "logexp", "easy", "ln(x)+x^2", logexp="ln(x)"),
    ex("logexp_e2", "logexp", "easy", "exp(x)-3*x", logexp="exp(x)"),
    ex("logexp_e3", "logexp", "easy", "2*ln(x)+x", logexp="2*ln(x)"),
    ex("logexp_m1", "logexp", "medium", "3*ln(x)-2*exp(x)", logexp="3*ln(x)"),
    ex("logexp_m2", "logexp", "medium", "exp(x)+4*ln(x)", logexp="exp(x)"),
    ex("logexp_m3", "logexp", "medium", "x^3+5*exp(x)", logexp="5*exp(x)"),
    ex(
        "logexp_h1", "logexp", "hard", "2*exp(x)+5*ln(x)-x^3", logexp="2*exp(x)+5*ln(x)"
    ),
    ex("logexp_h2", "logexp", "hard", "4*ln(x)-exp(x)+x^2", logexp="4*ln(x)-exp(x)"),
    ex(
        "logexp_h3", "logexp", "hard", "3*exp(x)-2*ln(x)+x^4", logexp="3*exp(x)-2*ln(x)"
    ),
    # --- Boss: funzioni composte ---------------------------------------------
    ex("chain_b1", "chain", "hard", "sin(3*x)", inner="3*x"),
    ex("chain_b2", "chain", "hard", "exp(2*x)", inner="2*x"),
    ex("chain_b3", "chain", "hard", "ln(x^2+1)", inner="x^2+1"),
    ex("chain_b4", "chain", "hard", "(2*x+1)^3", inner="2*x+1"),
    ex("chain_b5", "chain", "hard", "cos(x^2)", inner="x^2"),
    ex("chain_b6", "chain", "hard", "sqrt(x^2+1)", inner="x^2+1"),
    ex("chain_b7", "chain", "hard", "exp(x^2)", inner="x^2"),
    ex("chain_b8", "chain", "hard", "ln(3*x+1)", inner="3*x+1"),
]


def latex(expression: sp.Expr) -> str:
    return sp.latex(expression, ln_notation=True)


def authored(source: str) -> sp.Expr:
    """La funzione come è scritta qui, senza riordinare i termini: serve solo a mostrarla.

    Il testo è di questo file, non di un utente; il calcolo passa sempre da
    `parse_expression`, con la whitelist del Palazzo.
    """
    names = {
        "x": X,
        "ln": sp.log,
        "exp": sp.exp,
        "sin": sp.sin,
        "cos": sp.cos,
        "sqrt": sp.sqrt,
    }
    return sp.parse_expr(source.replace("^", "**"), local_dict=names, evaluate=False)


def shown(source: str) -> str:
    return sp.latex(authored(source), ln_notation=True, order="none")


def top_level_terms(source: str) -> list[str]:
    """Divide la funzione nei termini della somma, con il loro segno, nell'ordine scritto."""
    terms: list[str] = []
    depth, current = 0, ""
    for char in source:
        depth += (char == "(") - (char == ")")
        if char in "+-" and depth == 0 and current:
            terms.append(current)
            current = ""
        current += char
    terms.append(current)
    return terms


def term_by_term(source: str) -> str | None:
    """Derivata di una somma scritta termine per termine, nell'ordine dell'autore."""
    terms = top_level_terms(source)
    if len(terms) < 2:
        return None
    text = ""
    for term in terms:
        derivative = sp.diff(parse_expression(term), X)
        if derivative == 0:
            continue
        text += latex(derivative) if not text else signed(derivative, "+")
    return text


def ascii(expression: sp.Expr) -> str:
    """Forma che leggono la verifica di prova del Palazzo e SymPy."""
    return str(expression).replace("**", "^").replace("log(", "ln(")


def grouped(expression: sp.Expr) -> str:
    text = latex(expression)
    return (
        rf"\left({text}\right)"
        if isinstance(expression, sp.Add) or text.startswith("-")
        else text
    )


def signed(term: sp.Expr, sign: str) -> str:
    """Accoda un termine con il segno giusto, senza «+ (-…)» né «- (-…)»."""
    if term.could_extract_minus_sign():
        return (" + " if sign == "-" else " - ") + grouped(-term)
    return f" {sign} " + grouped(term)


def step(label: str, reveal: sp.Expr, prefill: str | None) -> dict[str, object]:
    return {
        "label": label,
        "ascii": ascii(reveal),
        "latex": latex(reveal),
        "prefill": prefill,
    }


def part_step(expression: sp.Expr, source: str) -> dict[str, object]:
    """Deriva una parte dell'espressione (termini o fattore goniometrico/log/esp).

    Se la parte è una somma di termini dell'espressione, la risposta parte già
    con la sua derivata e un segnaposto per il resto.
    """
    part = parse_expression(source)
    reveal = sp.diff(part, X)
    reveal_text = term_by_term(source) or latex(reveal)
    rest = sp.expand(expression - part)
    is_terms = (
        isinstance(expression, sp.Add)
        and rest != 0
        and not rest.has(*part.atoms(sp.Function))
    )
    result = step(
        rf"\left({shown(source)}\right)'",
        reveal,
        rf"{reveal_text}+\placeholder{{}}" if is_terms else None,
    )
    result["latex"] = reveal_text
    return result


def build(spec: Spec) -> dict[str, object]:
    expression = parse_expression(spec.expression)
    derivative = expected_derivative(spec.expression)
    solution = (
        latex(sp.factor(derivative))
        if spec.family == "chain"
        else term_by_term(spec.expression) or latex(derivative)
    )
    steps: dict[str, object] = {}

    if spec.product:
        f, g = (parse_expression(part) for part in spec.product)
        left = sp.diff(f, X) * g
        right = f * sp.diff(g, X)
        solution = latex(left) + signed(right, "+")
        steps["product"] = step(r"f'\cdot g", left, rf"{latex(left)}+\placeholder{{}}")
    if spec.quotient:
        f, g = (parse_expression(part) for part in spec.quotient)
        left = sp.diff(f, X) * g
        right = f * sp.diff(g, X)
        denominator = latex(g**2)
        solution = rf"\frac{{{latex(left)}{signed(right, '-')}}}{{{denominator}}}"
        steps["quotient"] = step(
            r"f'\cdot g \text{ (numeratore)}",
            left,
            rf"\frac{{{latex(left)}-\placeholder{{}}}}{{{denominator}}}",
        )
    if spec.trig:
        steps["trig"] = part_step(expression, spec.trig)
    if spec.logexp:
        steps["logexp"] = part_step(expression, spec.logexp)
    if spec.inner:
        # Boss: u' per Catena; per ln ed e^ anche la derivata esterna per Logaritmica.
        u = parse_expression(spec.inner)
        du = sp.diff(u, X)
        steps["inner"] = step(
            rf"u' \text{{ con }} u={latex(u)}",
            du,
            rf"\placeholder{{}}\cdot{grouped(du)}",
        )
        if expression.func in (sp.log, sp.exp):
            t = sp.Symbol("t")
            outer = sp.diff(expression.func(t), t).subs(t, u)
            rule = (
                r"(\ln u)'=\tfrac{1}{u}\,u'"
                if expression.func == sp.log
                else r"(e^u)'=e^u\,u'"
            )
            steps["logexp"] = step(
                rule, outer, rf"{grouped(outer)}\cdot\placeholder{{}}"
            )

    return {
        "id": spec.id,
        "expression": spec.expression,
        "latex": shown(spec.expression),
        "derivative": ascii(derivative),
        "derivativeLatex": solution,
        "primaryFamily": spec.family,
        "difficulty": spec.difficulty,
        "basePoints": BASE_POINTS[spec.difficulty],
        "steps": steps,
    }


def main() -> None:
    exercises = [build(spec) for spec in SPECS]
    ids = [exercise["id"] for exercise in exercises]
    assert len(ids) == len(set(ids)), "id duplicati"
    output = ROOT / "content" / "fighter.json"
    payload = {"version": 1, "exercises": exercises}
    output.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(f"{len(exercises)} esercizi scritti in {output.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
