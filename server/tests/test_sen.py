"""In italiano il seno si scrive «sen»: il parser lo tratta come «sin»."""

import pytest
import sympy as sp

from app.symbolic import ExpressionError, expressions_equivalent, parse_expression

X = sp.Symbol("x", real=True)


@pytest.mark.parametrize(
    "source",
    ["sen(x)", "sin(x)", "s e n(x)", "s e n (x)", "sen(x)*1"],
)
def test_sen_is_sin(source: str) -> None:
    assert expressions_equivalent(parse_expression(source), sp.sin(X))


def test_sen_with_coefficient_as_mathlive_writes_it() -> None:
    assert expressions_equivalent(parse_expression("3s e n(x)"), 3 * sp.sin(X))
    assert expressions_equivalent(parse_expression("-2s e n (x)"), -2 * sp.sin(X))


def test_sen_squared_and_inside_a_derivative() -> None:
    assert expressions_equivalent(parse_expression("sen(x)^2"), sp.sin(X) ** 2)
    assert expressions_equivalent(parse_expression("cos(x)+sen(x)"), sp.cos(X) + sp.sin(X))


@pytest.mark.parametrize("source", ["sin e n(x)", "s n(x)", "sec(x)", "senh(x)", "s e(x)"])
def test_other_names_stay_rejected(source: str) -> None:
    with pytest.raises(ExpressionError):
        parse_expression(source)
