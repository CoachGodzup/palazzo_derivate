"""Risposte scritte male o in forma breve: ognuna ha un esito, mai un errore del server.

I casi segnati `xfail` sono difetti noti, non ancora corretti. Sono `strict`:
quando il codice li risolve il test «fallisce» con XPASS, e il segno va tolto.
"""

import pytest
import sympy as sp

from app.symbolic import ExpressionError, expressions_equivalent, parse_expression

X = sp.Symbol("x", real=True)

EXTRA_CLOSING = pytest.mark.xfail(
    raises=IndexError,
    strict=True,
    reason="una parentesi chiusa di troppo fa fallire SymPy con un IndexError non gestito",
)
MANY_DOTS = pytest.mark.xfail(
    strict=True,
    reason="SymPy spezza «1.2.3» in 1.2 e .3 e li moltiplica",
)
NO_PARENTHESES = pytest.mark.xfail(
    raises=ExpressionError,
    strict=True,
    reason="le funzioni senza parentesi non sono riconosciute; la verifica di prova le accetta",
)


@pytest.mark.parametrize(
    "source",
    [
        "(x",
        "((((",
        ")x(",
        "2x+",
        "+*/",
        "..",
        pytest.param(")", marks=EXTRA_CLOSING),
        pytest.param("x)", marks=EXTRA_CLOSING),
        pytest.param("2x)+1", marks=EXTRA_CLOSING),
        pytest.param("sin(x))", marks=EXTRA_CLOSING),
        pytest.param("1.2.3", marks=MANY_DOTS),
        pytest.param("1.2.3x", marks=MANY_DOTS),
    ],
)
def test_malformed_answer_is_a_syntax_error(source: str) -> None:
    with pytest.raises(ExpressionError) as error:
        parse_expression(source)
    assert error.value.status == "syntax_error"


@EXTRA_CLOSING
def test_extra_parenthesis_gets_a_message_from_the_api(client) -> None:
    response = client.post("/api/puzzles/c0-r1/verify", json={"answer": "2x)", "lang": "it"})
    assert response.status_code == 200
    assert response.json()["status"] == "syntax_error"


@pytest.mark.parametrize(
    ("source", "expected"),
    [
        ("cos ^2x", sp.cos(X) ** 2),
        pytest.param("sin x", sp.sin(X), marks=NO_PARENTHESES),
        # Come lo scrive MathLive.
        pytest.param("s e n x", sp.sin(X), marks=NO_PARENTHESES),
        pytest.param("ln x", sp.log(X), marks=NO_PARENTHESES),
        pytest.param("sqrt x", sp.sqrt(X), marks=NO_PARENTHESES),
        pytest.param("x cos x+sin x", X * sp.cos(X) + sp.sin(X), marks=NO_PARENTHESES),
    ],
)
def test_function_without_parentheses(source: str, expected: sp.Expr) -> None:
    assert expressions_equivalent(parse_expression(source), expected)
