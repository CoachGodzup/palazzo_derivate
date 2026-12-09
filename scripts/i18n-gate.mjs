#!/usr/bin/env node
/**
 * Gate della localizzazione: la traduzione inglese della campagna non deve
 * perdere pezzi. Confronta `content/campaign.json` (italiano) con
 * `content/locales/campaign/en.json` e segnala:
 *
 * - mancanti: un testo italiano traducibile senza il suo inglese (o vuoto);
 * - orfani: un testo inglese senza più l'italiano (capitolo o meccanismo tolto);
 * - vecchi: un testo italiano cambiato dall'ultima volta che `en.json` è stato
 *   toccato (o dal riferimento dato) il cui inglese è rimasto identico.
 *
 * Uso: `node scripts/i18n-gate.mjs [--since <ref>]`. Senza `--since` il
 * riferimento è l'ultimo commit che ha toccato `en.json`. Esce con 1 se trova
 * qualcosa. Non controlla i cataloghi dell'interfaccia: lo fa
 * `tests/i18n.test.ts`.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import process from "node:process";

const out = (text) => process.stdout.write(`${text}\n`);
const err = (text) => process.stderr.write(`${text}\n`);

const IT = "content/campaign.json";
const EN = "content/locales/campaign/en.json";

const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();

/** I testi traducibili dell'italiano, come `percorso → testo`. */
function italian(campaign) {
  const out = new Map([["title", campaign.title]]);
  for (const room of campaign.rooms) {
    for (const key of ["name", "hour", "intro", "outro", "page", "pageFix"]) {
      if (typeof room[key] === "string") out.set(`rooms.${room.id}.${key}`, room[key]);
    }
    (room.lines ?? []).forEach((line, i) => out.set(`rooms.${room.id}.lines.${i}.text`, line.text));
    for (const [key, value] of Object.entries(room.copy ?? {})) {
      out.set(`rooms.${room.id}.copy.${key}`, value);
    }
    for (const m of room.mechanisms) {
      for (const key of ["name", "prompt", "rule"]) {
        if (typeof m[key] === "string")
          out.set(`rooms.${room.id}.mechanisms.${m.id}.${key}`, m[key]);
      }
      (m.hints ?? []).forEach((hint, i) =>
        out.set(`rooms.${room.id}.mechanisms.${m.id}.hints.${i}`, hint),
      );
    }
  }
  return out;
}

/** Ogni foglia di stringa dell'inglese, come `percorso → testo`. */
function leaves(value, path = "", out = new Map()) {
  if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      leaves(child, path ? `${path}.${key}` : key, out);
    }
  } else if (typeof value === "string") {
    out.set(path, value);
  }
  return out;
}

const args = process.argv.slice(2);
const sinceAt = args.indexOf("--since");
const since =
  sinceAt >= 0 ? args[sinceAt + 1] : git("log", "-1", "--format=%H", "--", EN) || undefined;

const itNow = italian(JSON.parse(readFileSync(IT, "utf8")));
const enNow = leaves(JSON.parse(readFileSync(EN, "utf8")));

const problems = [];
for (const [path, text] of itNow) {
  const en = enNow.get(path);
  if (en === undefined || en.trim() === "") problems.push(["mancante", path, text]);
}
for (const [path, text] of enNow) {
  if (!itNow.has(path)) problems.push(["orfano", path, text]);
}

if (since) {
  let itThen;
  let enThen;
  try {
    itThen = italian(JSON.parse(git("show", `${since}:${IT}`)));
    enThen = leaves(JSON.parse(git("show", `${since}:${EN}`)));
  } catch {
    // Riferimento senza i file: niente confronto storico.
  }
  if (itThen && enThen) {
    for (const [path, text] of itNow) {
      const changed = itThen.has(path) && itThen.get(path) !== text;
      if (changed && enNow.get(path) === enThen.get(path)) {
        problems.push(["vecchio", path, `italiano cambiato: «${text}»`]);
      }
    }
  }
}

if (problems.length === 0) {
  out(
    `i18n gate: ok (${itNow.size} testi italiani, ${enNow.size} inglesi, riferimento ${since?.slice(0, 7) ?? "nessuno"}).`,
  );
  process.exit(0);
}
err(`i18n gate: ${problems.length} problemi (riferimento ${since?.slice(0, 7) ?? "nessuno"}):`);
for (const [kind, path, text] of problems) {
  err(`  - ${kind.padEnd(8)} ${path}  ${String(text).slice(0, 90)}`);
}
process.exit(1);
