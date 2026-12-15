from pathlib import Path

import pytest

from app.content import load_campaign

# Meccanismi della campagna usati nei test (content/campaign.json).
POLYNOMIAL = "c0-r4"  # 3x² − 5x + 4, la porta delle meridiane
PRODUCT = "c3-r1"  # (x² + 3)(x³ − 1), il calderone che fermenta nel bazar
RADICAL = "c1-r3"  # 3√x + 2x^(3/2), il pozzo delle radici


def verify(client, puzzle_id: str, answer: str, lang: str | None = None):
    payload = {"answer": answer}
    if lang is not None:
        payload["lang"] = lang
    response = client.post(f"/api/puzzles/{puzzle_id}/verify", json=payload)
    assert response.status_code == 200
    assert set(response.json()) == {"status", "message", "feedback_category"}
    return response.json()


def test_health(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_campaign_loads_independently_from_cwd(monkeypatch):
    monkeypatch.chdir(Path(__file__).parent)
    campaign = load_campaign()
    assert campaign.version == "gioco-3"
    # Nove capitoli più le stanze segrete del tesoro e della Madrasa: quattro
    # meccanismi principali e uno segreto ciascuno, ma sette principali nella Camera del
    # Tempo (sei sigilli e la clessidra).
    assert len(campaign.mechanisms) == 58
    assert {POLYNOMIAL, PRODUCT, RADICAL} <= set(campaign.mechanisms)


def test_wrong_declared_derivative_stops_loading(tmp_path):
    broken = tmp_path / "campaign.json"
    broken.write_text(
        '{"version": "x", "rooms": [{"id": "c0", "mechanisms": [{"id": "m", "rule": "Potenza",'
        ' "functionSympy": "x^2", "derivativeSympy": "x"}]}]}',
        encoding="utf-8",
    )
    with pytest.raises(RuntimeError):
        load_campaign(broken)


@pytest.mark.parametrize(
    ("puzzle_id", "answer"),
    [
        ("c2-r2", "-4/x^2+3"),
        ("c3-r3", "(1*(x^2+1)-(x+1)*2x)/(x^2+1)^2"),
        ("c4-r1", "sin(x)+x*cos(x)"),
        ("c4-r2", "3x^2-4(1+tan(x)^2)"),
        ("c4-r2", "3x^2-(4)/(cos ^2(x))"),
        ("c4-r3", "3cos(x)-2sin(x)"),
        ("c4-r4", "1/(1+cos(x))"),
        ("c5-r2", "1/x+5/4*x^(1/4)"),
        ("c5-r2", "(5)/(4)root(4)(x)+1/x"),
        ("c1-r3", "(3)/(2root(())(x))+3root(())(x)"),
        ("c5-r3", "(exp(x)ln(x)-exp(x)/x)/ln(x)^2"),
        ("c6-r4", "6x(x^2+1)^2cos(2x)-2(x^2+1)^3sin(2x)"),
        ("c6-r1", "30x(3x^2+1)^4"),
        ("c7-r4", "2((x^2+1)^3+1)*3(x^2+1)^2*2x"),
        ("c8-s1", "cos(x^2)*2x*exp(sin(x^2))"),
        ("s1-r1", "((2x)(x+1)-(x^2+3))/(x+1)^2"),
        ("s2-r4", "tan(x)+x(1+tan(x)^2)-1/sqrt(1-x^2)"),
        ("s2-r3", "0"),
    ],
)
def test_every_chapter_is_verified_by_sympy(client, puzzle_id, answer):
    result = verify(client, puzzle_id, answer)
    assert result["status"] == "correct"


def test_feedback_comes_from_the_language_catalog(client):
    result = verify(client, POLYNOMIAL, "6x+", lang="it")
    assert result["status"] == "syntax_error"
    assert result["message"] == (
        "La sintassi non è completa: controlla parentesi, operatori e frazioni."
    )


def test_feedback_in_english(client):
    result = verify(client, POLYNOMIAL, "6*x-5", lang="en")
    assert result["status"] == "correct"
    assert result["message"] == "Correct: the mechanism comes back to life!"
    result = verify(client, PRODUCT, "2x*3x^2", lang="en")
    assert result["feedback_category"] == "product_rule"
    assert result["message"].startswith("You multiplied the derivatives")


def test_unknown_language_on_verify_uses_italian(client):
    result = verify(client, POLYNOMIAL, "6*x-5", lang="xx")
    assert result["status"] == "correct"
    assert result["message"] == "Corretto: il meccanismo si riattiva!"


@pytest.mark.parametrize("answer", ["6*x-5", "6x - 5", "-5+6*x"])
def test_polynomial_equivalences(client, answer):
    result = verify(client, POLYNOMIAL, answer)
    assert result["status"] == "correct"
    assert result["feedback_category"] is None


@pytest.mark.parametrize(
    "answer",
    [
        "5*x^4+9*x^2-2*x",
        "2*x*(x^3-1)+3*x^2*(x^2+3)",
        "3x^2(x^2+3)+2x(x^3-1)",
        "(x^3-1)*2*x+(x^2+3)*3*x^2",
    ],
)
def test_product_equivalences(client, answer):
    result = verify(client, PRODUCT, answer)
    assert result["status"] == "correct"


@pytest.mark.parametrize(
    "answer",
    [
        "3/(2*sqrt(x))+3*sqrt(x)",
        "(3+6*x)/(2*sqrt(x))",
        "3*sqrt(x)+3/(2*x^(1/2))",
    ],
)
def test_radical_equivalences(client, answer):
    result = verify(client, RADICAL, answer)
    assert result["status"] == "correct"


@pytest.mark.parametrize(
    "answer",
    [
        # MathLive serializza \frac{3}{2\sqrt{x}} come (3)/(2sqrt(x)): le
        # parentesi in più non devono cambiare l'esito.
        "(3)/(2sqrt(x))+3sqrt(x)",
        "3sqrt(x)+(3)/(2)x^(-1/2)",
        # La stessa derivata scritta con esponenti o coefficienti decimali.
        "3x^0.5+3/(2sqrt(x))",
        "3x^1.5/(x)+3/(2sqrt(x))",
        "(6*x^1.5+3*sqrt(x))/(2*x)",
        "1.5x^(-0.5)+3.0x^(0.5)",
    ],
)
def test_radical_equivalences_with_decimals(client, answer):
    """La derivata della fontana resta corretta in qualunque notazione."""
    result = verify(client, RADICAL, answer)
    assert result["status"] == "correct"
    assert result["feedback_category"] is None


def test_radical_decimal_answer_still_must_be_equivalent(client):
    result = verify(client, RADICAL, "3x^0.5+3/(2sqrt(x))+0.001")
    assert result["status"] == "incorrect"
    assert result["feedback_category"] is None


@pytest.mark.parametrize(
    "answer",
    ["6*x-5^", "6*x-5^{}", "6*x-5^(())", "6*x-5^  "],
)
def test_empty_exponent_is_ignored(client, answer):
    result = verify(client, POLYNOMIAL, answer)
    assert result["status"] == "correct"
    assert result["feedback_category"] is None


def test_incorrect_answer_has_generic_feedback(client):
    result = verify(client, POLYNOMIAL, "6*x+5")
    assert result == {
        "status": "incorrect",
        "message": "La derivata non è equivalente: rivedi la regola applicata e i calcoli.",
        "feedback_category": None,
    }


def test_reliable_product_rule_error_has_specific_feedback(client):
    result = verify(client, PRODUCT, "2x*3x^2")
    assert result["status"] == "incorrect"
    assert result["feedback_category"] == "product_rule"


def test_other_product_error_is_not_overdiagnosed(client):
    result = verify(client, PRODUCT, "6*x^3+1")
    assert result["status"] == "incorrect"
    assert result["feedback_category"] is None


def test_broken_syntax(client):
    result = verify(client, POLYNOMIAL, "6*x+")
    assert result["status"] == "syntax_error"
    assert result["feedback_category"] is None


@pytest.mark.parametrize("answer", ["sec(x)", "x+y", "Derivative(x^2,x)", "Integral(x,x)"])
def test_unsupported_functions_symbols_and_calculus_constructs(client, answer):
    result = verify(client, POLYNOMIAL, answer)
    assert result["status"] == "unsupported_expression"
    assert result["feedback_category"] is None


@pytest.mark.parametrize(
    "answer",
    [
        "__import__('os').system('echo unsafe')",
        "open('demo.json').read()",
        "lambda x: x",
        "x.__class__",
        "[x for x in range(10)]",
        "nan",
        "oo",
        "1/0",
    ],
)
def test_malicious_or_non_finite_inputs_are_controlled(client, answer):
    result = verify(client, POLYNOMIAL, answer)
    assert result["status"] in {"syntax_error", "unsupported_expression"}
    assert result["feedback_category"] is None


@pytest.mark.parametrize("answer", ["", "   \t"])
def test_empty_input_is_a_controlled_syntax_error(client, answer):
    result = verify(client, POLYNOMIAL, answer)
    assert result["status"] == "syntax_error"


def test_overlong_input_returns_422(client):
    response = client.post(
        f"/api/puzzles/{POLYNOMIAL}/verify",
        json={"answer": "1" * 241},
    )
    assert response.status_code == 422


@pytest.mark.parametrize(
    "answer",
    [
        "x^1000",
        "1234567890123",
        "sin(" * 21 + "x" + ")" * 21,
        "x^x",
    ],
)
def test_resource_limits_are_controlled(client, answer):
    result = verify(client, POLYNOMIAL, answer)
    assert result["status"] == "unsupported_expression"


def test_unknown_puzzle_returns_404(client):
    response = client.post("/api/puzzles/inesistente/verify", json={"answer": "x"})
    assert response.status_code == 404
    assert response.json() == {"detail": "Puzzle non trovato."}


def test_vite_development_origin_is_allowed(client):
    response = client.options(
        "/api/health",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "http://localhost:5173"


def test_unrelated_origin_is_not_allowed(client):
    response = client.options(
        "/api/health",
        headers={
            "Origin": "https://example.com",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert response.status_code == 400
    assert "access-control-allow-origin" not in response.headers
