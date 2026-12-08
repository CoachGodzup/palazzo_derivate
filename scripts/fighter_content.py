"""Genera `content/fighter.json`, gli esercizi di Deriv Fighter.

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
from dataclasses import dataclass, field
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
    secondary: list[str] = field(default_factory=list)
    product: tuple[str, str] | None = None
    quotient: tuple[str, str] | None = None
    # Funzione interna u della composizione (regola della catena).
    inner: str | None = None
    # Blocco ln(u) o exp(u) contenuto nell'espressione.
    block: str | None = None


def ex(id: str, family: str, difficulty: str, expression: str, **kw: object) -> Spec:
    return Spec(id, family, difficulty, expression, **kw)  # type: ignore[arg-type]


SPECS: list[Spec] = [
    # --- Prodotti -------------------------------------------------------------
    ex("product_e1", "product", "easy", "x^2*sin(x)", product=("x^2", "sin(x)")),
    ex("product_e2", "product", "easy", "x*cos(x)", product=("x", "cos(x)")),
    ex(
        "product_e3",
        "product",
        "easy",
        "x^3*exp(x)",
        product=("x^3", "exp(x)"),
        secondary=["exponential"],
        block="exp(x)",
    ),
    ex(
        "product_e4",
        "product",
        "easy",
        "x*ln(x)",
        product=("x", "ln(x)"),
        secondary=["logarithm"],
        block="ln(x)",
    ),
    ex(
        "product_m1",
        "product",
        "medium",
        "(x^2+1)*ln(x)",
        product=("x^2+1", "ln(x)"),
        secondary=["logarithm"],
        block="ln(x)",
    ),
    ex(
        "product_m2", "product", "medium", "(2*x+1)*sin(x)", product=("2*x+1", "sin(x)")
    ),
    ex(
        "product_m3",
        "product",
        "medium",
        "sqrt(x)*cos(x)",
        product=("sqrt(x)", "cos(x)"),
    ),
    ex(
        "product_m4",
        "product",
        "medium",
        "(x^2-3*x)*exp(x)",
        product=("x^2-3*x", "exp(x)"),
        secondary=["exponential"],
        block="exp(x)",
    ),
    ex(
        "product_h1",
        "product",
        "hard",
        "(x^2+1)*sin(2*x)",
        product=("x^2+1", "sin(2*x)"),
        secondary=["chain"],
        inner="2*x",
    ),
    ex(
        "product_h2",
        "product",
        "hard",
        "x^3*ln(x^2+1)",
        product=("x^3", "ln(x^2+1)"),
        secondary=["logarithm", "chain"],
        inner="x^2+1",
        block="ln(x^2+1)",
    ),
    ex(
        "product_h3",
        "product",
        "hard",
        "sqrt(x)*exp(3*x)",
        product=("sqrt(x)", "exp(3*x)"),
        secondary=["exponential", "chain"],
        inner="3*x",
        block="exp(3*x)",
    ),
    # --- Quozienti ------------------------------------------------------------
    ex("quotient_e1", "quotient", "easy", "x/(x+1)", quotient=("x", "x+1")),
    ex("quotient_e2", "quotient", "easy", "x^2/(x-2)", quotient=("x^2", "x-2")),
    ex("quotient_e3", "quotient", "easy", "(2*x+3)/(x-1)", quotient=("2*x+3", "x-1")),
    ex("quotient_m1", "quotient", "medium", "sin(x)/x", quotient=("sin(x)", "x")),
    ex(
        "quotient_m2",
        "quotient",
        "medium",
        "ln(x)/x",
        quotient=("ln(x)", "x"),
        secondary=["logarithm"],
        block="ln(x)",
    ),
    ex(
        "quotient_m3",
        "quotient",
        "medium",
        "(x^2+1)/(x^2-1)",
        quotient=("x^2+1", "x^2-1"),
    ),
    ex(
        "quotient_m4",
        "quotient",
        "medium",
        "exp(x)/(x+1)",
        quotient=("exp(x)", "x+1"),
        secondary=["exponential"],
        block="exp(x)",
    ),
    ex(
        "quotient_h1",
        "quotient",
        "hard",
        "sin(x)/(x^2+1)",
        quotient=("sin(x)", "x^2+1"),
    ),
    ex(
        "quotient_h2",
        "quotient",
        "hard",
        "ln(x)/(x^2+1)",
        quotient=("ln(x)", "x^2+1"),
        secondary=["logarithm"],
        block="ln(x)",
    ),
    ex(
        "quotient_h3",
        "quotient",
        "hard",
        "exp(2*x)/(x^2+1)",
        quotient=("exp(2*x)", "x^2+1"),
        secondary=["exponential", "chain"],
        inner="2*x",
        block="exp(2*x)",
    ),
    ex(
        "quotient_h4",
        "quotient",
        "hard",
        "sin(x^2)/x",
        quotient=("sin(x^2)", "x"),
        secondary=["chain"],
        inner="x^2",
    ),
    # --- Logaritmi ------------------------------------------------------------
    ex(
        "logarithm_e1",
        "logarithm",
        "easy",
        "ln(3*x)",
        inner="3*x",
        block="ln(3*x)",
        secondary=["chain"],
    ),
    ex("logarithm_e2", "logarithm", "easy", "ln(x)+x^2", block="ln(x)"),
    ex("logarithm_e3", "logarithm", "easy", "3*ln(x)-2*x", block="ln(x)"),
    ex(
        "logarithm_m1",
        "logarithm",
        "medium",
        "ln(x^2+1)",
        inner="x^2+1",
        block="ln(x^2+1)",
        secondary=["chain"],
    ),
    ex(
        "logarithm_m2",
        "logarithm",
        "medium",
        "ln(sin(x))",
        inner="sin(x)",
        block="ln(sin(x))",
        secondary=["chain"],
    ),
    ex(
        "logarithm_m3",
        "logarithm",
        "medium",
        "ln(2*x^3+5)",
        inner="2*x^3+5",
        block="ln(2*x^3+5)",
        secondary=["chain"],
    ),
    ex(
        "logarithm_h1",
        "logarithm",
        "hard",
        "ln(x)^2",
        inner="ln(x)",
        block="ln(x)",
        secondary=["chain"],
    ),
    ex(
        "logarithm_h2",
        "logarithm",
        "hard",
        "ln(exp(x)+x)",
        inner="exp(x)+x",
        block="ln(exp(x)+x)",
        secondary=["chain", "exponential"],
    ),
    ex(
        "logarithm_h3",
        "logarithm",
        "hard",
        "ln(x^2+3*x)/x",
        quotient=("ln(x^2+3*x)", "x"),
        inner="x^2+3*x",
        block="ln(x^2+3*x)",
        secondary=["quotient", "chain"],
    ),
    # --- Esponenziali ---------------------------------------------------------
    ex(
        "exponential_e1",
        "exponential",
        "easy",
        "exp(2*x)",
        inner="2*x",
        block="exp(2*x)",
        secondary=["chain"],
    ),
    ex("exponential_e2", "exponential", "easy", "exp(x)+x^3", block="exp(x)"),
    ex("exponential_e3", "exponential", "easy", "5*exp(x)-x^2", block="exp(x)"),
    ex(
        "exponential_e4",
        "exponential",
        "easy",
        "exp(-x)",
        inner="-x",
        block="exp(-x)",
        secondary=["chain"],
    ),
    ex(
        "exponential_m1",
        "exponential",
        "medium",
        "exp(x^2)",
        inner="x^2",
        block="exp(x^2)",
        secondary=["chain"],
    ),
    ex(
        "exponential_m2",
        "exponential",
        "medium",
        "exp(3*x+1)",
        inner="3*x+1",
        block="exp(3*x+1)",
        secondary=["chain"],
    ),
    ex(
        "exponential_m3",
        "exponential",
        "medium",
        "exp(sin(x))",
        inner="sin(x)",
        block="exp(sin(x))",
        secondary=["chain"],
    ),
    ex(
        "exponential_h1",
        "exponential",
        "hard",
        "exp(sqrt(x))",
        inner="sqrt(x)",
        block="exp(sqrt(x))",
        secondary=["chain"],
    ),
    ex(
        "exponential_h2",
        "exponential",
        "hard",
        "exp(x*ln(x))",
        inner="x*ln(x)",
        block="exp(x*ln(x))",
        secondary=["chain", "product", "logarithm"],
    ),
    ex(
        "exponential_h3",
        "exponential",
        "hard",
        "x^2*exp(x^2)",
        product=("x^2", "exp(x^2)"),
        inner="x^2",
        block="exp(x^2)",
        secondary=["product", "chain"],
    ),
    # --- Funzioni composte ----------------------------------------------------
    ex("chain_e1", "chain", "easy", "sin(3*x)", inner="3*x"),
    ex("chain_e2", "chain", "easy", "(2*x+1)^3", inner="2*x+1"),
    ex("chain_e3", "chain", "easy", "cos(5*x)", inner="5*x"),
    ex("chain_m1", "chain", "medium", "sqrt(x^2+1)", inner="x^2+1"),
    ex("chain_m2", "chain", "medium", "sin(x^2)", inner="x^2"),
    ex("chain_m3", "chain", "medium", "(x^2-1)^4", inner="x^2-1"),
    ex("chain_m4", "chain", "medium", "cos(x)^3", inner="cos(x)"),
    ex("chain_h1", "chain", "hard", "sqrt(sin(x))", inner="sin(x)"),
    ex("chain_h2", "chain", "hard", "sin(sqrt(x))", inner="sqrt(x)"),
    ex("chain_h3", "chain", "hard", "cos(x^2+1)^2", inner="cos(x^2+1)"),
    ex(
        "chain_h4",
        "chain",
        "hard",
        "sqrt(1+exp(2*x))",
        inner="1+exp(2*x)",
        block="exp(2*x)",
        secondary=["exponential"],
    ),
]


def latex(expression: sp.Expr) -> str:
    return sp.latex(expression, ln_notation=True)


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


def build(spec: Spec) -> dict[str, object]:
    expression = parse_expression(spec.expression)
    derivative = expected_derivative(spec.expression)
    solution = (
        latex(sp.factor(derivative)) if spec.family == "chain" else latex(derivative)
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
    if spec.inner:
        u = parse_expression(spec.inner)
        du = sp.diff(u, X)
        whole = (
            spec.family in {"chain", "logarithm", "exponential"}
            and not spec.product
            and not spec.quotient
            and expression.has(u)
        )
        steps["inner"] = step(
            rf"u' \text{{ con }} u={latex(u)}",
            du,
            rf"\placeholder{{}}\cdot{grouped(du)}" if whole else None,
        )
    if spec.block:
        block = parse_expression(spec.block)
        (u,) = block.args
        outer = sp.Symbol("t")
        outer_function = block.func(outer)
        reveal = sp.diff(outer_function, outer).subs(outer, u)
        is_whole = sp.simplify(block - expression) == 0
        rule = (
            r"(\ln u)'=\tfrac{1}{u}\,u'" if block.func == sp.log else r"(e^u)'=e^u\,u'"
        )
        steps["logexp"] = step(
            rule if u != X else rf"\left({latex(block)}\right)'",
            reveal,
            rf"{grouped(reveal)}\cdot\placeholder{{}}" if is_whole and u != X else None,
        )

    return {
        "id": spec.id,
        "expression": spec.expression,
        "latex": latex(expression),
        "derivative": ascii(derivative),
        "derivativeLatex": solution,
        "primaryFamily": spec.family,
        "secondaryFamilies": spec.secondary,
        "difficulty": spec.difficulty,
        "basePoints": BASE_POINTS[spec.difficulty],
        "composite": len(spec.secondary) > 0,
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
