"""Genera `content/fighter.json`, gli esercizi di Derivator.

Una regola secca per esercizio (decisione dell'8 dicembre 2026): una potenza,
una funzione goniometrica, un ln o un'esponenziale con al massimo un
coefficiente, oppure una sola regola del prodotto o del quoziente su fattori
elementari. Le funzioni composte compaiono solo come boss, con funzione
interna lineare, inviati dagli attacchi più forti.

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
    # Solo per il duello col Visir (15 dicembre 2026), non per la demo di Derivator.
    duel: bool = False
    # LaTeX della soluzione scritto a mano, quando quello di SymPy è scomodo
    # (tan²x + 1 al posto di 1/cos²x).
    solution: str | None = None


def ex(id: str, family: str, difficulty: str, expression: str, **kw: object) -> Spec:
    return Spec(id, family, difficulty, expression, **kw)  # type: ignore[arg-type]


SPECS: list[Spec] = [
    # --- Potenze: x^n con un coefficiente -------------------------------------
    # I monomi con esponente intero positivo sono la demo «solo monomi»
    # (10 dicembre 2026): l'esponente va da 1 a 8 e cresce con la difficoltà.
    ex("power_e1", "power", "easy", "x^5"),
    ex("power_e2", "power", "easy", "3*x^4"),
    ex("power_e3", "power", "easy", "7*x"),
    ex("power_e4", "power", "easy", "-2*x^3"),
    ex("power_e5", "power", "easy", "x^2"),
    ex("power_e6", "power", "easy", "x^3"),
    ex("power_e7", "power", "easy", "2*x^2"),
    ex("power_e8", "power", "easy", "5*x"),
    ex("power_e9", "power", "easy", "x^4"),
    ex("power_e10", "power", "easy", "-x^2"),
    ex("power_m4", "power", "medium", "6*x^3"),
    ex("power_m5", "power", "medium", "-4*x^5"),
    ex("power_m6", "power", "medium", "x^6"),
    ex("power_m7", "power", "medium", "5*x^4"),
    ex("power_m8", "power", "medium", "-3*x^4"),
    ex("power_m9", "power", "medium", "8*x^2"),
    ex("power_m10", "power", "medium", "x^7"),
    ex("power_h4", "power", "hard", "9*x^5"),
    ex("power_h5", "power", "hard", "-7*x^6"),
    ex("power_h6", "power", "hard", "x^8"),
    ex("power_h7", "power", "hard", "12*x^4"),
    ex("power_h8", "power", "hard", "-5*x^7"),
    ex("power_h9", "power", "hard", "6*x^8"),
    ex("power_h10", "power", "hard", "-10*x^3"),
    # Iperbole c/x nel roster della demo (11 dicembre 2026): solo 1/x con un
    # coefficiente, mai altre potenze negative.
    ex("power_e11", "power", "easy", "1/x"),
    ex("power_e12", "power", "easy", "-1/x"),
    ex("power_m2", "power", "medium", "3/x"),
    ex("power_m11", "power", "medium", "-2/x"),
    ex("power_h11", "power", "hard", "-6/x"),
    ex("power_h12", "power", "hard", "8/x"),
    ex("power_m1", "power", "medium", "sqrt(x)"),
    ex("power_m3", "power", "medium", "4/x^2"),
    ex("power_h1", "power", "hard", "1/sqrt(x)"),
    ex("power_h2", "power", "hard", "x^(2/3)"),
    ex("power_h3", "power", "hard", "2/x^3"),
    # --- Goniometriche secche -------------------------------------------------
    ex("trig_h1", "trig", "hard", "7*sin(x)"),
    ex("trig_h2", "trig", "hard", "-6*cos(x)"),
    ex("trig_e1", "trig", "easy", "sin(x)"),
    ex("trig_e2", "trig", "easy", "cos(x)"),
    ex("trig_e3", "trig", "easy", "-sin(x)"),
    ex("trig_m1", "trig", "medium", "3*sin(x)"),
    ex("trig_m2", "trig", "medium", "-2*cos(x)"),
    ex("trig_m3", "trig", "medium", "5*cos(x)"),
    # Tangente e goniometriche fratte, solo nel duello col Visir, che dal
    # 19 dicembre 2026 viene dopo la Galleria degli Specchi.
    ex(
        "trig_e4",
        "trig",
        "easy",
        "tan(x)",
        duel=True,
        solution=r"\frac{1}{\cos^{2}(x)}",
    ),
    ex(
        "trig_e5",
        "trig",
        "easy",
        "-tan(x)",
        duel=True,
        solution=r"-\frac{1}{\cos^{2}(x)}",
    ),
    ex(
        "trig_m4",
        "trig",
        "medium",
        "3*tan(x)",
        duel=True,
        solution=r"\frac{3}{\cos^{2}(x)}",
    ),
    ex("trig_m5", "trig", "medium", "1/cos(x)", duel=True),
    ex(
        "trig_m6",
        "trig",
        "medium",
        "-2*tan(x)",
        duel=True,
        solution=r"-\frac{2}{\cos^{2}(x)}",
    ),
    ex("trig_h3", "trig", "hard", "1/sin(x)", duel=True),
    ex(
        "trig_h4",
        "trig",
        "hard",
        "cos(x)/sin(x)",
        duel=True,
        solution=r"-\frac{1}{\sin^{2}(x)}",
    ),
    ex(
        "trig_h5",
        "trig",
        "hard",
        "5*tan(x)",
        duel=True,
        solution=r"\frac{5}{\cos^{2}(x)}",
    ),
    # --- Logaritmi ed esponenziali secchi ------------------------------------
    ex("logexp_h1", "logexp", "hard", "9*exp(x)"),
    ex("logexp_h2", "logexp", "hard", "-5*exp(x)"),
    ex("logexp_e1", "logexp", "easy", "exp(x)"),
    ex("logexp_e2", "logexp", "easy", "ln(x)"),
    ex("logexp_e3", "logexp", "easy", "-exp(x)"),
    ex("logexp_m1", "logexp", "medium", "4*exp(x)"),
    ex("logexp_m2", "logexp", "medium", "3*ln(x)"),
    ex("logexp_m3", "logexp", "medium", "-2*ln(x)"),
    # ln x con un coefficiente nel roster della demo (11 dicembre 2026).
    ex("logexp_e4", "logexp", "easy", "-ln(x)"),
    ex("logexp_m4", "logexp", "medium", "5*ln(x)"),
    ex("logexp_h3", "logexp", "hard", "-7*ln(x)"),
    ex("logexp_h4", "logexp", "hard", "10*ln(x)"),
    # --- Prodotti: una regola del prodotto, fattori elementari ---------------
    ex(
        "product_e1",
        "product",
        "easy",
        "x*exp(x)",
        product=("x", "exp(x)"),
        logexp="exp(x)",
    ),
    ex(
        "product_e2",
        "product",
        "easy",
        "x*sin(x)",
        product=("x", "sin(x)"),
        trig="sin(x)",
    ),
    ex(
        "product_e3",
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
        "x^2*sin(x)",
        product=("x^2", "sin(x)"),
        trig="sin(x)",
    ),
    ex(
        "product_m2",
        "product",
        "medium",
        "x^2*exp(x)",
        product=("x^2", "exp(x)"),
        logexp="exp(x)",
    ),
    ex(
        "product_m3",
        "product",
        "medium",
        "x*cos(x)",
        product=("x", "cos(x)"),
        trig="cos(x)",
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
        "exp(x)*cos(x)",
        product=("exp(x)", "cos(x)"),
        trig="cos(x)",
        logexp="exp(x)",
    ),
    # --- Quozienti: una regola del quoziente ---------------------------------
    ex("quotient_e1", "quotient", "easy", "x/(x+1)", quotient=("x", "x+1")),
    ex("quotient_e2", "quotient", "easy", "x/(x-2)", quotient=("x", "x-2")),
    ex("quotient_e3", "quotient", "easy", "(x+1)/x", quotient=("x+1", "x")),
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
        "exp(x)/x",
        quotient=("exp(x)", "x"),
        logexp="exp(x)",
    ),
    ex(
        "quotient_m3",
        "quotient",
        "medium",
        "ln(x)/x",
        quotient=("ln(x)", "x"),
        logexp="ln(x)",
    ),
    ex(
        "quotient_h1",
        "quotient",
        "hard",
        "cos(x)/x",
        quotient=("cos(x)", "x"),
        trig="cos(x)",
    ),
    ex(
        "quotient_h2",
        "quotient",
        "hard",
        "exp(x)/(x+1)",
        quotient=("exp(x)", "x+1"),
        logexp="exp(x)",
    ),
    ex("quotient_h3", "quotient", "hard", "x^2/(x+1)", quotient=("x^2", "x+1")),
    # --- Boss: composte con funzione interna lineare -------------------------
    ex("chain_b1", "chain", "hard", "sin(3*x)", inner="3*x"),
    ex("chain_b2", "chain", "hard", "exp(2*x)", inner="2*x"),
    ex("chain_b3", "chain", "hard", "cos(4*x)", inner="4*x"),
    ex("chain_b4", "chain", "hard", "(2*x+1)^3", inner="2*x+1"),
    ex("chain_b5", "chain", "hard", "ln(2*x+1)", inner="2*x+1"),
    ex("chain_b6", "chain", "hard", "exp(-3*x)", inner="-3*x"),
    ex("chain_b7", "chain", "hard", "sqrt(2*x+1)", inner="2*x+1"),
    ex("chain_b8", "chain", "hard", "(3*x-1)^4", inner="3*x-1"),
]


def italian(text: str) -> str:
    """In italiano il seno si scrive «sen»: solo nel LaTeX mostrato, mai nelle formule da verificare."""
    return text.replace(r"\sin", r"\operatorname{sen}")


def latex(expression: sp.Expr) -> str:
    return italian(sp.latex(expression, ln_notation=True))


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
        "tan": sp.tan,
        "sqrt": sp.sqrt,
    }
    return sp.parse_expr(source.replace("^", "**"), local_dict=names, evaluate=False)


def shown(source: str) -> str:
    text = italian(sp.latex(authored(source), ln_notation=True, order="none"))
    # Senza valutazione SymPy scrive 1/x come «1 · 1/x».
    return text.removeprefix("1 ") if text.startswith(r"1 \frac") else text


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


def is_monomial(expression: sp.Expr) -> bool:
    """c·xⁿ con n intero positivo: l'unico tipo di esercizio della demo «solo monomi»."""
    coefficient, factor = expression.as_coeff_Mul()
    if not coefficient.is_Number:
        return False
    if factor == X:
        return True
    return bool(
        isinstance(factor, sp.Pow)
        and factor.base == X
        and factor.exp.is_Integer
        and factor.exp > 0
    )


def is_demo(expression: sp.Expr) -> bool:
    """Roster della demo: un monomio, oppure 1/x, sin x, cos x, eˣ, ln x con un coefficiente."""
    if is_monomial(expression):
        return True
    coefficient, factor = expression.as_coeff_Mul()
    if not coefficient.is_Number:
        return False
    if factor == 1 / X:
        return True
    return bool(
        isinstance(factor, (sp.sin, sp.cos, sp.exp, sp.log)) and factor.args[0] == X
    )


def theme(spec: Spec, expression: sp.Expr) -> str:
    """Tema dell'esercizio, con i nomi del pannello docente e della campagna.

    Serve al duello del bazar (`docs/design/duello-del-bazar.md`): escono solo
    esercizi dei temi già visti nella campagna e sbloccati dal docente.
    """
    if spec.family in ("product", "quotient"):
        return {"product": "prodotto", "quotient": "quoziente"}[spec.family]
    if spec.family == "chain":
        return "catena"
    if spec.family == "trig":
        return "goniometriche"
    if spec.family == "logexp":
        return "logaritmi" if expression.has(sp.log) else "esponenziali"
    if len(top_level_terms(spec.expression)) > 1:
        return "polinomi"
    _, factor = expression.as_coeff_Mul()
    power = factor.exp if isinstance(factor, sp.Pow) else sp.Integer(1)
    if not power.is_Integer:
        return "radicali"
    return "potenze-negative" if power < 0 else "monomi"


def build(spec: Spec) -> dict[str, object]:
    expression = parse_expression(spec.expression)
    derivative = expected_derivative(spec.expression)
    solution = (
        latex(sp.factor(derivative))
        if spec.family == "chain"
        else term_by_term(spec.expression) or latex(derivative)
    )
    if spec.solution:
        solution = italian(spec.solution)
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
        "theme": theme(spec, expression),
        "difficulty": spec.difficulty,
        "basePoints": BASE_POINTS[spec.difficulty],
        "monomial": is_monomial(expression),
        "demo": is_demo(expression),
        "duel": spec.duel,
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
