"""Tangente e funzioni goniometriche inverse, come le scrive MathLive."""

import pytest
import sympy as sp

from app.symbolic import expressions_equivalent, parse_expression

X = sp.Symbol("x", real=True)


@pytest.mark.parametrize(
    ("source", "expected"),
    [
        ("tan (x)", sp.tan(X)),
        ("tan(x)^2", sp.tan(X) ** 2),
        ("arcsin (x)", sp.asin(X)),
        ("arccos (x)", sp.acos(X)),
        ("arctan (x)", sp.atan(X)),
    ],
)
def test_names_as_mathlive_writes_them(source: str, expected: sp.Expr) -> None:
    assert expressions_equivalent(parse_expression(source), expected)


def test_tangent_forms_are_equivalent() -> None:
    # (tan x)′ si può scrivere 1/cos²x oppure 1 + tan²x.
    assert expressions_equivalent(parse_expression("1+tan(x)^2"), parse_expression("1/cos(x)^2"))
    assert expressions_equivalent(parse_expression("tan(x)^2"), parse_expression("1/cos(x)^2-1"))
