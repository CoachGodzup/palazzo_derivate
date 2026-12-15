import re
import tokenize
from functools import lru_cache
from typing import Literal

import sympy as sp
from sympy.core.sympify import SympifyError
from sympy.parsing.sympy_parser import (
    convert_xor,
    implicit_multiplication,
    parse_expr,
    standard_transformations,
)

MAX_EXPRESSION_LENGTH = 240
MAX_NODES = 100
MAX_PARENTHESES_DEPTH = 20
MAX_LITERAL_DIGITS = 12
MAX_ABS_EXPONENT = 20
MAX_EXPONENT_DENOMINATOR = 20
MAX_ABS_NUMBER = 10**12

_ALLOWED_CHARACTERS = re.compile(r"[A-Za-z0-9+\-*/^(). \t]+\Z")
# Un esponente lasciato vuoto (x^, x^{}, x^(()) dal segnaposto di MathLive)
# equivale all'assenza dell'esponente, non a un errore di sintassi.
_EMPTY_EXPONENT = re.compile(r"\^(?:\s*(?:\{[^{}]*\}|\(\s*[()\s]*\))\s*|\s*(?=\Z))")
# In italiano il seno si scrive «sen»: stessa funzione di «sin».
_ALLOWED_NAMES = {
    "x",
    "sqrt",
    "exp",
    "ln",
    "sin",
    "sen",
    "cos",
    "tan",
    "arcsin",
    "arccos",
    "arctan",
}
# MathLive scrive le lettere di «sen» separate («s e n(x)»): nessun nome valido
# contiene una «s» da sola, quindi la sequenza si ricompone senza ambiguità.
_SEN_LETTERS = re.compile(r"s\s*e\s*n(?![A-Za-z])")
_NAME = re.compile(r"[A-Za-z]+")
_NUMBER = re.compile(r"(?:\d+(?:\.\d*)?|\.\d+)")
_TRANSFORMATIONS = standard_transformations + (convert_xor, implicit_multiplication)
_X = sp.Symbol("x", real=True)

# I costruttori numerici servono al parser; la whitelist lessicale impedisce
# all'utente di invocarli direttamente. Non viene ereditato il namespace di SymPy.
_LOCAL_DICT = {
    "x": _X,
    "sqrt": sp.sqrt,
    "exp": sp.exp,
    "ln": sp.log,
    "sin": sp.sin,
    "sen": sp.sin,
    "cos": sp.cos,
    # Tangente e funzioni goniometriche inverse (Madrasa delle Geometrie):
    # MathLive le scrive come «tan», «arcsin», «arccos», «arctan».
    "tan": sp.tan,
    "arcsin": sp.asin,
    "arccos": sp.acos,
    "arctan": sp.atan,
    "Integer": sp.Integer,
    "Float": sp.Float,
    "Rational": sp.Rational,
    "Symbol": sp.Symbol,
}
_ALLOWED_FUNCTIONS = {sp.sin, sp.cos, sp.tan, sp.asin, sp.acos, sp.atan, sp.exp, sp.log}


class ExpressionError(ValueError):
    """Errore con una chiave di testo, tradotta dal livello API."""

    def __init__(
        self,
        status: Literal["syntax_error", "unsupported_expression"],
        key: str,
    ):
        super().__init__(key)
        self.status = status
        self.key = key


def _unsupported(key: str) -> ExpressionError:
    return ExpressionError("unsupported_expression", key)


def _group_end(text: str, open_at: int) -> int:
    """Indice della parentesi che chiude quella in `open_at`, oppure -1."""
    if open_at >= len(text) or text[open_at] != "(":
        return -1
    depth = 0
    for index in range(open_at, len(text)):
        depth += (text[index] == "(") - (text[index] == ")")
        if depth == 0:
            return index
    return -1


def _expand_roots(source: str) -> str:
    """MathLive scrive la radice con indice come `root(n)(radicando)`.

    Diventa la potenza `((radicando)^(1/(n)))`; se le parentesi non tornano il
    testo resta com'è e la whitelist lo respinge.
    """
    text = source
    start = text.rfind("root(")
    while start >= 0:
        index_end = _group_end(text, start + 4)
        radicand_end = -1 if index_end < 0 else _group_end(text, index_end + 1)
        if radicand_end < 0:
            return text
        index = text[start + 5 : index_end]
        radicand = text[index_end + 2 : radicand_end]
        # Indice lasciato vuoto («root(())(x)»): radice quadrata.
        power = f"1/({index})" if index.strip("() ") else "1/2"
        text = f"{text[:start]}(({radicand})^({power})){text[radicand_end + 1 :]}"
        start = text.rfind("root(")
    return text


# MathLive scrive cos²x come «cos ^2(x)» o «cos ^2x».
_FUNCTION_POWER = re.compile(
    r"(arcsin|arccos|arctan|sin|sen|cos|tan|ln)\s*\^\s*(\d+|\([^()]*\))\s*"
)


def _move_function_powers(source: str) -> str:
    """Sposta l'esponente dopo l'argomento: «cos^2(x)» diventa «cos(x)^2»."""
    text = source
    position = 0
    while match := _FUNCTION_POWER.search(text, position):
        name, power = match.group(1), match.group(2)
        start = match.end()
        if start < len(text) and text[start] == "(":
            end = _group_end(text, start) + 1
        elif start < len(text) and text[start] == "x":
            end = start + 1
        else:
            end = 0
        if end <= 0:
            position = match.end()
            continue
        argument = text[start:end]
        if not argument.startswith("("):
            argument = f"({argument})"
        text = f"{text[: match.start()]}{name}{argument}^{power}{text[end:]}"
        position = match.start() + len(name)
    return text


def _normalize_source(source: str) -> str:
    source = _SEN_LETTERS.sub("sen", _EMPTY_EXPONENT.sub("", source))
    return _move_function_powers(_expand_roots(source))


def _check_source(source: str) -> None:
    if not source.strip():
        raise ExpressionError("syntax_error", "emptyInput")
    if len(source) > MAX_EXPRESSION_LENGTH:
        raise _unsupported("tooLong")
    if _ALLOWED_CHARACTERS.fullmatch(source) is None:
        raise _unsupported("invalidCharacters")

    for match in _NAME.finditer(source):
        if match.group() not in _ALLOWED_NAMES:
            raise _unsupported("invalidNames")

    for match in _NUMBER.finditer(source):
        digits = match.group().replace(".", "")
        if len(digits) > MAX_LITERAL_DIGITS:
            raise _unsupported("numberTooLong")

    depth = 0
    for character in source:
        if character == "(":
            depth += 1
            if depth > MAX_PARENTHESES_DEPTH:
                raise _unsupported("parenthesesDepth")
        elif character == ")":
            depth -= 1
            if depth < 0:
                break


def _check_expression(expression: object) -> sp.Expr:
    if not isinstance(expression, sp.Expr):
        raise _unsupported("notExpression")
    if expression.free_symbols - {_X}:
        raise _unsupported("extraSymbols")
    if expression.has(sp.nan, sp.oo, -sp.oo, sp.zoo):
        raise _unsupported("nonFinite")

    nodes = 0
    for _ in sp.preorder_traversal(expression):
        nodes += 1
        if nodes > MAX_NODES:
            raise _unsupported("tooComplex")

    for function in expression.atoms(sp.Function):
        if function.func not in _ALLOWED_FUNCTIONS:
            raise _unsupported("unsupportedFunction")

    for number in expression.atoms(sp.Number):
        if isinstance(number, sp.Float) and not number.is_finite:
            raise _unsupported("nonFiniteNumber")
        try:
            if abs(number) > MAX_ABS_NUMBER:
                raise _unsupported("numberTooLong")
        except TypeError as error:
            raise _unsupported("unsupportedNumber") from error

    for power in expression.atoms(sp.Pow):
        exponent = power.exp
        if exponent.free_symbols or not exponent.is_number:
            raise _unsupported("exponentNotConstant")
        if exponent.is_Integer:
            if abs(exponent) > MAX_ABS_EXPONENT:
                raise _unsupported("exponentTooLarge")
        elif exponent.is_Rational:
            if (
                abs(exponent.p) > MAX_ABS_EXPONENT
                or exponent.q > MAX_EXPONENT_DENOMINATOR
            ):
                raise _unsupported("fractionExponentTooLarge")
        elif exponent.is_Float:
            if not exponent.is_finite or abs(exponent) > MAX_ABS_EXPONENT:
                raise _unsupported("decimalExponentTooLarge")
        else:
            raise _unsupported("unsupportedExponent")

    return expression


def parse_expression(source: str) -> sp.Expr:
    """Interpreta AsciiMath semplice senza importare un namespace globale."""
    source = _normalize_source(source)
    _check_source(source)
    try:
        expression = parse_expr(
            source,
            global_dict={},
            local_dict=_LOCAL_DICT,
            transformations=_TRANSFORMATIONS,
            evaluate=True,
        )
    except (SyntaxError, tokenize.TokenError, IndentationError) as error:
        raise ExpressionError("syntax_error", "syntaxIncomplete") from error
    except (
        SympifyError,
        NameError,
        TypeError,
        ValueError,
        AttributeError,
        ArithmeticError,
        NotImplementedError,
        RecursionError,
    ) as error:
        raise _unsupported("unsupportedConstruct") from error
    return _check_expression(expression)


@lru_cache(maxsize=32)
def original_expression(source: str) -> sp.Expr:
    return parse_expression(source)


@lru_cache(maxsize=32)
def expected_derivative(source: str) -> sp.Expr:
    """La derivata attesa viene sempre calcolata dalla funzione originale."""
    return sp.diff(original_expression(source), _X)


def _is_zero(expression: sp.Expr) -> bool:
    return expression == sp.S.Zero or expression.is_zero is True


def _exact_literals(expression: sp.Expr) -> sp.Expr:
    """Riporta i letterali decimali alla frazione esatta che rappresentano.

    ``0.5`` e ``1.5`` sono scritture di ``1/2`` e ``3/2``: senza questa
    normalizzazione SymPy le tiene come ``Float`` e non le riconduce a
    ``sqrt(x)``, così una risposta corretta ma scritta con esponenti o
    coefficienti decimali verrebbe rifiutata. La conversione parte dalla
    rappresentazione decimale del letterale, quindi non introduce tolleranze
    né campionamenti.
    """
    replacements: dict[sp.Float, sp.Rational] = {}
    for number in expression.atoms(sp.Float):
        if not number.is_finite:
            continue
        try:
            replacements[number] = sp.Rational(str(number))
        except (TypeError, ValueError):
            continue
    return expression.xreplace(replacements) if replacements else expression


def expressions_equivalent(left: sp.Expr, right: sp.Expr) -> bool:
    """Confronto simbolico, senza campionamento né semplificazioni force."""
    difference = _exact_literals(left) - _exact_literals(right)
    simplifiers = [sp.expand, sp.cancel, sp.radsimp, sp.ratsimp]
    if difference.has(sp.sin, sp.cos, sp.tan):
        simplifiers.append(lambda value: sp.trigsimp(sp.expand(value)))
    simplifiers.append(sp.simplify)

    for simplifier in simplifiers:
        try:
            if _is_zero(simplifier(difference)):
                return True
        except (ValueError, TypeError, ArithmeticError, NotImplementedError, RecursionError):
            continue
    return False


def is_product_rule_error(answer: sp.Expr, source: str) -> bool:
    """Riconosce soltanto il caso inequivocabile (fg)' = f'g'."""
    original = original_expression(source)
    if not isinstance(original, sp.Mul) or len(original.args) != 2:
        return False
    first, second = original.args
    if not first.has(_X) or not second.has(_X):
        return False
    product_of_derivatives = sp.diff(first, _X) * sp.diff(second, _X)
    return expressions_equivalent(answer, product_of_derivatives)
