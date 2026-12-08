"""Deriv Fighter: gli esercizi passano dal motore simbolico del Palazzo.

`content/fighter.json` è generato da `scripts/fighter_content.py`; qui si
controlla che ogni derivata e ogni passaggio delle tecniche speciali sia
corretto e che nessuna tecnica risolva da sola l'esercizio.
"""

import json
from pathlib import Path

import pytest

from app.symbolic import expected_derivative, expressions_equivalent, parse_expression

CONTENT = Path(__file__).resolve().parents[2] / "content" / "fighter.json"
EXERCISES = json.loads(CONTENT.read_text(encoding="utf-8"))["exercises"]
FAMILIES = {"product", "quotient", "logarithm", "exponential", "chain"}
DIFFICULTIES = {"easy": 100, "medium": 150, "hard": 220}


@pytest.mark.parametrize("exercise", EXERCISES, ids=lambda exercise: exercise["id"])
def test_derivative_and_steps(exercise: dict) -> None:
    assert exercise["primaryFamily"] in FAMILIES
    assert set(exercise["secondaryFamilies"]) <= FAMILIES
    assert exercise["basePoints"] == DIFFICULTIES[exercise["difficulty"]]

    derivative = expected_derivative(exercise["expression"])
    assert expressions_equivalent(parse_expression(exercise["derivative"]), derivative)

    assert exercise["steps"], "ogni esercizio deve offrire almeno un passaggio"
    for name, step in exercise["steps"].items():
        reveal = parse_expression(step["ascii"])
        # Regola didattica: la tecnica aiuta su un passaggio, non risolve tutto.
        assert not expressions_equivalent(reveal, derivative), name


def test_every_family_has_every_difficulty() -> None:
    cells: dict[tuple[str, str], int] = {}
    for exercise in EXERCISES:
        key = (exercise["primaryFamily"], exercise["difficulty"])
        cells[key] = cells.get(key, 0) + 1
    for family in FAMILIES:
        for difficulty in DIFFICULTIES:
            # Almeno tre per casella: i due giocatori non ricevono lo stesso esercizio.
            assert cells.get((family, difficulty), 0) >= 3, (family, difficulty)
