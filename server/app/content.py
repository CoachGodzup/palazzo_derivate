import json
from functools import lru_cache
from pathlib import Path

from app.schemas import Campaign, Mechanism
from app.symbolic import expected_derivative, expressions_equivalent, parse_expression

CONTENT_PATH = Path(__file__).resolve().parents[2] / "content" / "campaign.json"


class LoadedCampaign:
    def __init__(self, campaign: Campaign) -> None:
        self.version = campaign.version
        self.mechanisms: dict[str, Mechanism] = {}
        for room in campaign.rooms:
            for mechanism in room.mechanisms:
                if mechanism.id in self.mechanisms:
                    raise ValueError(f"Meccanismo duplicato: {mechanism.id!r}.")
                self.mechanisms[mechanism.id] = mechanism


def load_campaign(path: Path = CONTENT_PATH) -> LoadedCampaign:
    """Carica la campagna e controlla con SymPy ogni derivata dichiarata."""
    try:
        campaign = Campaign.model_validate(json.loads(path.read_text(encoding="utf-8")))
        loaded = LoadedCampaign(campaign)
        for mechanism in loaded.mechanisms.values():
            calculated = expected_derivative(mechanism.function_sympy)
            declared = parse_expression(mechanism.derivative_sympy)
            if not expressions_equivalent(declared, calculated):
                raise ValueError(
                    f"La derivata configurata per {mechanism.id!r} non coincide con la funzione."
                )
        return loaded
    except (OSError, json.JSONDecodeError, ValueError) as error:
        raise RuntimeError(f"Contenuto della campagna non valido: {path}") from error


@lru_cache(maxsize=1)
def get_campaign() -> LoadedCampaign:
    return load_campaign()
