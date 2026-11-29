from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class HealthResponse(BaseModel):
    status: Literal["ok"]


class Mechanism(BaseModel):
    """Dati di un meccanismo che servono alla verifica, da content/campaign.json.

    I testi (nome, consegna, indizi) restano nel file e li legge il gioco: il
    backend non li usa.
    """

    model_config = ConfigDict(extra="ignore", populate_by_name=True)

    id: str = Field(min_length=1, max_length=80, pattern=r"^[a-z0-9-]+$")
    rule: str = Field(min_length=1, max_length=120)
    function_sympy: str = Field(alias="functionSympy", min_length=1, max_length=240, repr=False)
    derivative_sympy: str = Field(
        alias="derivativeSympy", min_length=1, max_length=240, repr=False
    )

    @property
    def product_rule_feedback(self) -> bool:
        """Il feedback su (fg)' = f'g' vale solo dove la regola è il prodotto."""
        return "prodotto" in self.rule.lower()


class Room(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str
    mechanisms: list[Mechanism] = Field(min_length=1)


class Campaign(BaseModel):
    model_config = ConfigDict(extra="ignore")

    version: str = Field(min_length=1, max_length=40)
    rooms: list[Room] = Field(min_length=1)


class VerifyRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    answer: str = Field(max_length=240)
    lang: str = Field(default="it", max_length=10)


class VerifyResponse(BaseModel):
    status: Literal["correct", "incorrect", "syntax_error", "unsupported_expression"]
    message: str
    feedback_category: str | None
