/**
 * Verifica di prova, usata quando il backend SymPy non c'è (per esempio online
 * su GitHub Pages).
 *
 * Non è il motore simbolico: confronta la risposta con la derivata attesa su
 * un insieme di punti, accettando forme algebriche equivalenti.
 */
import { t } from "./i18n";

export type VerificationStatus =
  "correct" | "incorrect" | "syntax_error" | "unsupported_expression";

export interface VerificationResult {
  status: VerificationStatus;
  message: string;
}

type Token =
  | { kind: "number"; value: number }
  | { kind: "ident"; value: string }
  | { kind: "op"; value: "+" | "-" | "*" | "/" | "^" }
  | { kind: "paren"; value: "(" | ")" }
  | { kind: "end" };

class ExpressionError extends Error {
  constructor(
    readonly kind: "syntax" | "unsupported",
    message: string,
  ) {
    super(message);
  }
}

const FUNCTIONS: Record<string, (value: number) => number> = {
  sqrt: Math.sqrt,
  sin: Math.sin,
  // In italiano il seno si scrive «sen»: stessa funzione.
  sen: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  // Le inverse come le scrive MathLive (Madrasa delle Geometrie).
  arcsin: Math.asin,
  arccos: Math.acos,
  arctan: Math.atan,
  ln: Math.log,
  log: Math.log10,
  exp: Math.exp,
};

const CONSTANTS: Record<string, number> = {
  e: Math.E,
  pi: Math.PI,
};

const SAMPLE_POINTS = [-3.1, -2.3, -1.7, -1.1, -0.6, -0.2, 0.2, 0.6, 1.1, 1.7, 2.3, 3.1, 4.2];

const SUPERSCRIPTS: Record<string, string> = {
  "⁰": "^0",
  "¹": "^1",
  "²": "^2",
  "³": "^3",
  "⁴": "^4",
  "⁵": "^5",
  "⁶": "^6",
  "⁷": "^7",
  "⁸": "^8",
  "⁹": "^9",
};

/**
 * MathLive scrive la radice con indice come `root(n)(radicando)`: diventa la
 * potenza `((radicando)^(1/(n)))`, che la verifica sa già valutare; con
 * l'indice vuoto è la radice quadrata.
 */
export function expandRoots(source: string): string {
  const group = (text: string, open: number): number => {
    if (text[open] !== "(") return -1;
    let depth = 0;
    for (let index = open; index < text.length; index += 1) {
      if (text[index] === "(") depth += 1;
      else if (text[index] === ")" && (depth -= 1) === 0) return index;
    }
    return -1;
  };
  let text = source;
  for (let start = text.lastIndexOf("root("); start >= 0; start = text.lastIndexOf("root(")) {
    const indexEnd = group(text, start + 4);
    const radicandEnd = indexEnd < 0 ? -1 : group(text, indexEnd + 1);
    if (radicandEnd < 0) return text;
    const index = text.slice(start + 5, indexEnd);
    const radicand = text.slice(indexEnd + 2, radicandEnd);
    // Indice lasciato vuoto (MathLive scrive `root(())(x)`): radice quadrata.
    const power = index.replace(/[()\s]/g, "") ? `1/(${index})` : "1/2";
    text = `${text.slice(0, start)}((${radicand})^(${power}))${text.slice(radicandEnd + 1)}`;
  }
  return text;
}

/**
 * MathLive scrive cos²x come `cos^2(x)` (o `cos^2x`): l'esponente passa dopo
 * l'argomento, `cos(x)^2`, come lo legge la verifica.
 */
export function moveFunctionPowers(source: string): string {
  const head = /(arcsin|arccos|arctan|sin|sen|cos|tan|ln)\^(\d+|\([^()]*\))/g;
  let text = source;
  let match: RegExpExecArray | null;
  while ((match = head.exec(text))) {
    const [whole, name = "", power = ""] = match;
    const argStart = match.index + whole.length;
    let argEnd = -1;
    if (text[argStart] === "(") {
      let depth = 0;
      for (let index = argStart; index < text.length; index += 1) {
        if (text[index] === "(") depth += 1;
        else if (text[index] === ")" && (depth -= 1) === 0) {
          argEnd = index + 1;
          break;
        }
      }
    } else if (text[argStart] === "x") argEnd = argStart + 1;
    if (argEnd < 0) continue;
    const argument = text.slice(argStart, argEnd);
    const wrapped = argument.startsWith("(") ? argument : `(${argument})`;
    const replacement = `${name}${wrapped}^${power}`;
    text = text.slice(0, match.index) + replacement + text.slice(argEnd);
    head.lastIndex = match.index + name.length;
  }
  return text;
}

export function normalizeExpression(input: string): string {
  const normalized = input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[−–—]/g, "-")
    .replace(/[×·⋅∗∙]/g, "*")
    .replace(/÷/g, "/")
    .replace(/\*\*/g, "^")
    .replace(/√/g, "sqrt")
    .replace(/π/g, "pi")
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (digit) => SUPERSCRIPTS[digit] ?? digit);
  return moveFunctionPowers(expandRoots(normalized));
}

/**
 * MathLive scrive i prodotti impliciti senza spazi (`2xsqrt(x)`): una sequenza
 * di lettere va divisa nei nomi noti. Se resta un pezzo sconosciuto, la
 * sequenza rimane intera e risulta non supportata.
 */
function splitIdentifiers(letters: string): string[] {
  const names = ["x", ...Object.keys(FUNCTIONS), ...Object.keys(CONSTANTS)].sort(
    (a, b) => b.length - a.length,
  );
  const parts: string[] = [];
  let rest = letters;
  while (rest) {
    const name = names.find((candidate) => rest.startsWith(candidate));
    if (!name) return [letters];
    parts.push(name);
    rest = rest.slice(name.length);
  }
  return parts;
}

type Operator = Extract<Token, { kind: "op" }>["value"];

const isOperator = (char: string): char is Operator => "+-*/^".includes(char);

/** I caratteri consecutivi che rispettano `allowed`, a partire da `from`. */
function run(source: string, from: number, allowed: RegExp): string {
  let end = from;
  while (end < source.length && allowed.test(source.charAt(end))) end += 1;
  return source.slice(from, end);
}

function parseNumber(digits: string): number {
  const value = Number(digits);
  if (!Number.isFinite(value)) throw new ExpressionError("syntax", "Numero non valido.");
  return value;
}

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let index = 0;
  while (index < source.length) {
    const char = source.charAt(index);
    if (/\s/.test(char)) {
      index += 1;
      continue;
    }
    if (/\d/.test(char) || (char === "." && /\d/.test(source[index + 1] ?? ""))) {
      const digits = run(source, index, /[\d.]/);
      tokens.push({ kind: "number", value: parseNumber(digits) });
      index += digits.length;
      continue;
    }
    if (/[a-z]/.test(char)) {
      const letters = run(source, index, /[a-z]/);
      for (const value of splitIdentifiers(letters)) tokens.push({ kind: "ident", value });
      index += letters.length;
      continue;
    }
    if (isOperator(char)) {
      tokens.push({ kind: "op", value: char });
      index += 1;
      continue;
    }
    if (char === "(" || char === ")") {
      tokens.push({ kind: "paren", value: char });
      index += 1;
      continue;
    }
    throw new ExpressionError("unsupported", `Carattere non supportato: ${char}`);
  }
  tokens.push({ kind: "end" });
  return tokens;
}

class Parser {
  private index = 0;

  constructor(
    private readonly tokens: Token[],
    private readonly variable: number,
  ) {}

  parse(): number {
    const value = this.parseSum();
    if (this.peek().kind !== "end") {
      throw new ExpressionError("syntax", "Espressione incompleta.");
    }
    return value;
  }

  private peek(): Token {
    return this.tokens[this.index] ?? { kind: "end" };
  }

  private take(): Token {
    const token = this.peek();
    this.index += 1;
    return token;
  }

  private parseSum(): number {
    let value = this.parseProduct();
    while (true) {
      const token = this.peek();
      if (token.kind !== "op" || (token.value !== "+" && token.value !== "-")) break;
      this.take();
      const right = this.parseProduct();
      value = token.value === "+" ? value + right : value - right;
    }
    return value;
  }

  private parseProduct(): number {
    let value = this.parseUnary();
    while (true) {
      const token = this.peek();
      if (token.kind === "op" && (token.value === "*" || token.value === "/")) {
        this.take();
        const right = this.parseUnary();
        value = token.value === "*" ? value * right : value / right;
        continue;
      }
      if (this.startsPrimary(token)) {
        value *= this.parseUnary();
        continue;
      }
      break;
    }
    return value;
  }

  private parseUnary(): number {
    const token = this.peek();
    if (token.kind === "op" && (token.value === "+" || token.value === "-")) {
      this.take();
      const value = this.parseUnary();
      return token.value === "-" ? -value : value;
    }
    return this.parsePower();
  }

  private parsePower(): number {
    const base = this.parsePrimary();
    const token = this.peek();
    if (token.kind === "op" && token.value === "^") {
      this.take();
      return Math.pow(base, this.parseUnary());
    }
    return base;
  }

  private parsePrimary(): number {
    const token = this.take();
    if (token.kind === "number") return token.value;
    if (token.kind === "paren" && token.value === "(") {
      const value = this.parseSum();
      const close = this.take();
      if (close.kind !== "paren" || close.value !== ")") {
        throw new ExpressionError("syntax", "Parentesi non chiuse.");
      }
      return value;
    }
    if (token.kind === "ident") {
      if (token.value === "x") return this.variable;
      const constant = CONSTANTS[token.value];
      if (constant !== undefined) return constant;
      const fn = FUNCTIONS[token.value];
      if (!fn) {
        throw new ExpressionError("unsupported", `Funzione non supportata: ${token.value}`);
      }
      const power = this.parseFunctionPower();
      return Math.pow(this.parseArgument(fn), power);
    }
    throw new ExpressionError("syntax", "Espressione incompleta.");
  }

  /**
   * Esponente scritto sul nome della funzione, come in "cos^2(x)". Solo interi
   * positivi: "sin^-1" indicherebbe la funzione inversa, che non è supportata.
   */
  private parseFunctionPower(): number {
    const token = this.peek();
    if (token.kind !== "op" || token.value !== "^") return 1;
    this.take();
    const sign = this.peek();
    if (sign.kind === "op" && sign.value === "-") {
      throw new ExpressionError("unsupported", "Funzione inversa non supportata.");
    }
    const power = this.parsePrimary();
    if (!Number.isInteger(power) || power < 1) {
      throw new ExpressionError("unsupported", "Esponente di funzione non supportato.");
    }
    return power;
  }

  private parseArgument(fn: (value: number) => number): number {
    const token = this.peek();
    if (token.kind === "paren" && token.value === "(") {
      this.take();
      const argument = this.parseSum();
      const close = this.take();
      if (close.kind !== "paren" || close.value !== ")") {
        throw new ExpressionError("syntax", "Parentesi non chiuse.");
      }
      return fn(argument);
    }
    // Forma breve, per esempio "sin x" o "sqrt x".
    return fn(this.parseUnary());
  }

  private startsPrimary(token: Token): boolean {
    if (token.kind === "number" || token.kind === "ident") return true;
    return token.kind === "paren" && token.value === "(";
  }
}

export function compileExpression(source: string): (x: number) => number {
  const normalized = normalizeExpression(source);
  if (!normalized) throw new ExpressionError("syntax", "Espressione vuota.");
  const tokens = tokenize(normalized);
  // Valida subito la grammatica: l'errore di sintassi non deve comparire
  // soltanto al momento del confronto numerico.
  new Parser(tokens, 1).parse();
  return (x: number) => new Parser(tokens, x).parse();
}

function sameValue(expected: number, actual: number): boolean {
  const scale = Math.max(1, Math.abs(expected), Math.abs(actual));
  return Math.abs(expected - actual) <= 1e-7 * scale;
}

/**
 * Confronta due espressioni in x su punti campione. Se una forma non è
 * definita in un punto, il punto viene saltato per entrambe; se la risposta
 * non è definita dove la derivata attesa lo è, la risposta è considerata
 * errata.
 */
export function equivalentExpressions(expected: string, actual: string): boolean {
  const expectedFn = compileExpression(expected);
  const actualFn = compileExpression(actual);
  let compared = 0;
  for (const x of SAMPLE_POINTS) {
    const expectedValue = expectedFn(x);
    if (!Number.isFinite(expectedValue) || Math.abs(expectedValue) > 1e9) continue;
    let actualValue: number;
    try {
      actualValue = actualFn(x);
    } catch {
      return false;
    }
    if (!Number.isFinite(actualValue) || Math.abs(actualValue) > 1e9) return false;
    if (!sameValue(expectedValue, actualValue)) return false;
    compared += 1;
  }
  return compared >= 3;
}

export function verifyDerivative(input: string, expectedDerivative: string): VerificationResult {
  const normalized = normalizeExpression(input);
  if (!normalized) {
    return { status: "syntax_error", message: t("localVerify.empty") };
  }
  try {
    compileExpression(input);
  } catch (error) {
    if (error instanceof ExpressionError) {
      return {
        status: error.kind === "syntax" ? "syntax_error" : "unsupported_expression",
        message: error.kind === "syntax" ? t("localVerify.syntax") : t("localVerify.unsupported"),
      };
    }
    return { status: "syntax_error", message: t("localVerify.invalid") };
  }

  try {
    if (equivalentExpressions(expectedDerivative, input)) {
      return {
        status: "correct",
        message: t("localVerify.correct"),
      };
    }
  } catch {
    return {
      status: "unsupported_expression",
      message: t("localVerify.cannotParse"),
    };
  }

  return {
    status: "incorrect",
    message: t("localVerify.incorrect"),
  };
}
