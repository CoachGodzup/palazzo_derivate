"""Deriv Fighter: gli esercizi passano dal motore simbolico del Palazzo.

`content/fighter.json` è generato da `scripts/fighter_content.py`; qui si
controlla che ogni derivata e ogni passaggio delle tecniche speciali sia
corretto, che nessuna tecnica risolva da sola l'esercizio e che le regole
restino «secche»: le funzioni composte compaiono solo nei boss.
"""

import json
from pathlib import Path

import pytest
import sympy as sp

from app.symbolic import expected_derivative, expressions_equivalent, parse_expression

CONTENT = Path(__file__).resolve().parents[2] / "content" / "fighter.json"
EXERCISES = json.loads(CONTENT.read_text(encoding="utf-8"))["exercises"]
FAMILIES = {"polynomial", "product", "quotient", "trig", "logexp"}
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


def is_simple(expression: sp.Expr) -> bool:
    """Ogni funzione trascendente ha per argomento x stesso."""
    return all(
        function.args[0] == X for function in expression.atoms(sp.sin, sp.cos, sp.exp, sp.log)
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
        assert not is_simple(expression) or isinstance(expression, sp.Pow)
        return
    assert is_simple(expression), "fuori dai boss niente funzioni composte"
    if family == "polynomial":
        assert expression.is_polynomial(X)
        assert len(sp.Add.make_args(expression)) <= 3
    else:
        assert exercise["steps"], "serve almeno un passaggio per le tecniche"
    if family == "product":
        factors = sp.Mul.make_args(expression)
        assert len(factors) == 2 and all(is_elementary(f) for f in factors)
    if family in {"trig", "logexp"}:
        assert len(sp.Add.make_args(expression)) <= 3


def test_every_family_has_every_difficulty() -> None:
    cells: dict[tuple[str, str], int] = {}
    for exercise in EXERCISES:
        key = (exercise["primaryFamily"], exercise["difficulty"])
        cells[key] = cells.get(key, 0) + 1
    for family in FAMILIES:
        for difficulty in DIFFICULTIES:
            # Almeno tre per casella: i due giocatori non ricevono lo stesso esercizio.
            assert cells.get((family, difficulty), 0) >= 3, (family, difficulty)
    assert cells.get((BOSS, "hard"), 0) >= 6
