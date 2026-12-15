"""Derivator: gli esercizi passano dal motore simbolico del Palazzo.

`content/fighter.json` è generato da `scripts/fighter_content.py`; qui si
controlla che ogni derivata e ogni passaggio delle tecniche speciali sia
corretto, che nessuna tecnica risolva da sola l'esercizio e che le regole
restino «secche»: una sola regola per esercizio, e le funzioni composte
(con funzione interna lineare) solo nei boss.
"""

import json
from pathlib import Path

import pytest
import sympy as sp

from app.symbolic import expected_derivative, expressions_equivalent, parse_expression

CONTENT = Path(__file__).resolve().parents[2] / "content" / "fighter.json"
EXERCISES = json.loads(CONTENT.read_text(encoding="utf-8"))["exercises"]
FAMILIES = {"power", "product", "quotient", "trig", "logexp"}
SINGLE_TERM = {"power", "trig", "logexp"}
BOSS = "chain"
DIFFICULTIES = {"easy": 100, "medium": 150, "hard": 220}
X = sp.Symbol("x", real=True)


def is_elementary(expression: sp.Expr) -> bool:
    """x, x^n, sin x, cos x, e^x, ln x, eventualmente per una costante: niente composte."""
    _, factor = expression.as_coeff_Mul()
    if factor == X:
        return True
    if isinstance(factor, sp.Pow):
        return factor.base == X and factor.exp.is_Number
    if isinstance(factor, (sp.sin, sp.cos, sp.exp, sp.log)):
        return factor.args[0] == X
    return False


def is_duel_trig(expression: sp.Expr) -> bool:
    """Solo nel duello col Visir: c·tan x, oppure 1/sin x, 1/cos x, cos x/sin x."""
    _, factor = expression.as_coeff_Mul()
    if isinstance(factor, sp.tan):
        return factor.args[0] == X
    numerator, denominator = sp.fraction(factor)
    trig = (sp.sin(X), sp.cos(X))
    return denominator in trig and (numerator == 1 or numerator in trig)


def is_simple(expression: sp.Expr) -> bool:
    """Ogni funzione trascendente ha per argomento x stesso."""
    return all(
        function.args[0] == X
        for function in expression.atoms(sp.sin, sp.cos, sp.tan, sp.exp, sp.log)
    )


@pytest.mark.parametrize("exercise", EXERCISES, ids=lambda exercise: exercise["id"])
def test_derivative_and_steps(exercise: dict) -> None:
    assert exercise["primaryFamily"] in FAMILIES | {BOSS}
    assert exercise["basePoints"] == DIFFICULTIES[exercise["difficulty"]]

    expression = parse_expression(exercise["expression"])
    derivative = expected_derivative(exercise["expression"])
    assert expressions_equivalent(parse_expression(exercise["derivative"]), derivative)

    for name, step in exercise["steps"].items():
        reveal = parse_expression(step["ascii"])
        # Regola didattica: la tecnica aiuta su un passaggio, non risolve tutto.
        assert not expressions_equivalent(reveal, derivative), name

    family = exercise["primaryFamily"]
    if family == BOSS:
        assert exercise["difficulty"] == "hard"
        assert "inner" in exercise["steps"]
        inner = parse_expression(exercise["steps"]["inner"]["ascii"])
        assert inner.is_number, "boss con funzione interna lineare: u' è una costante"
        return
    assert is_simple(expression), "fuori dai boss niente funzioni composte"
    if family in SINGLE_TERM:
        # Un termine solo, al massimo con un coefficiente: la regola è una.
        # Il duello col Visir ammette anche tangente e goniometriche fratte.
        assert is_elementary(expression) or (
            exercise.get("duel") and family == "trig" and is_duel_trig(expression)
        )
        assert not exercise["steps"], "su un termine solo il passaggio sarebbe la soluzione"
    if family == "product":
        factors = sp.Mul.make_args(expression)
        assert len(factors) == 2 and all(is_elementary(f) for f in factors)
        assert "product" in exercise["steps"]
    if family == "quotient":
        numerator, denominator = sp.fraction(expression)
        for part in (numerator, denominator):
            terms = sp.Add.make_args(part)
            assert len(terms) <= 2 and all(is_elementary(t) or t.is_number for t in terms)
        assert "quotient" in exercise["steps"]


def test_families_and_difficulties_are_covered() -> None:
    by_family: dict[str, int] = {}
    by_difficulty: dict[str, int] = {}
    for exercise in EXERCISES:
        by_family[exercise["primaryFamily"]] = by_family.get(exercise["primaryFamily"], 0) + 1
        if exercise["primaryFamily"] != BOSS:
            key = exercise["difficulty"]
            by_difficulty[key] = by_difficulty.get(key, 0) + 1
    for family in FAMILIES:
        assert by_family.get(family, 0) >= 6, family
    for difficulty in DIFFICULTIES:
        assert by_difficulty.get(difficulty, 0) >= 9, difficulty
    assert by_family.get(BOSS, 0) >= 6
