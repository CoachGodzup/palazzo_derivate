from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.content import get_campaign
from app.i18n import message, resolve_locale
from app.schemas import HealthResponse, VerifyRequest, VerifyResponse
from app.symbolic import (
    ExpressionError,
    expected_derivative,
    expressions_equivalent,
    is_product_rule_error,
    parse_expression,
)


@asynccontextmanager
async def lifespan(_: FastAPI):
    # Carica e controlla subito tutta la campagna: un errore nei contenuti
    # ferma l'avvio invece di comparire alla prima risposta di uno studente.
    get_campaign()
    yield


app = FastAPI(title="Le Mille e Una Derivata API", version="gioco-1", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
    max_age=600,
)


@app.get("/api/health", response_model=HealthResponse)
def health() -> HealthResponse:
    return HealthResponse(status="ok")


@app.post("/api/puzzles/{puzzle_id}/verify", response_model=VerifyResponse)
def verify_answer(puzzle_id: str, request: VerifyRequest) -> VerifyResponse:
    lang = resolve_locale(request.lang)
    puzzle = get_campaign().mechanisms.get(puzzle_id)
    if puzzle is None:
        raise HTTPException(status_code=404, detail=message("puzzleNotFound", lang))

    try:
        answer = parse_expression(request.answer)
    except ExpressionError as error:
        return VerifyResponse(
            status=error.status,
            message=message(error.key, lang),
            feedback_category=None,
        )

    expected = expected_derivative(puzzle.function_sympy)
    if expressions_equivalent(answer, expected):
        return VerifyResponse(
            status="correct",
            message=message("correct", lang),
            feedback_category=None,
        )

    if puzzle.product_rule_feedback and is_product_rule_error(
        answer, puzzle.function_sympy
    ):
        return VerifyResponse(
            status="incorrect",
            message=message("productRule", lang),
            feedback_category="product_rule",
        )

    return VerifyResponse(
        status="incorrect",
        message=message("incorrect", lang),
        feedback_category=None,
    )
