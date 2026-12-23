/**
 * Gate di coerenza della storia (`docs/design/narrative.md`, sezione 11).
 *
 * Legge il documento di progetto (`docs/design/fonti/progetto-2026-12-07-ladro.md`)
 * e controlla che i testi del gioco lo rispettino: le decisioni confermate, le
 * battute chiave del copione, nessuna battuta alterata (i dialoghi si possono
 * accorciare togliendo battute, non riscrivendole), le parole di Sherazade,
 * i nomi dei luoghi, il ritmo dei dialoghi e l'assenza dei residui delle storie
 * precedenti. Se il documento cambia, il gate segue il documento.
 *
 * Il controllo di ciò che una regola non può vedere (tono, caratteri, ordine
 * delle scene) è compito dell'agente `story-keeper` (`.claude/agents/`).
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import campaign from "../content/campaign.json";
import itCatalog from "../content/locales/it.json";

const read = (path: string): string => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const squash = (text: string): string => text.replace(/\s+/g, " ").trim();

const SOURCE = read("docs/design/fonti/progetto-2026-12-07-ladro.md");

type Who = "racconto" | "ladro" | "custode" | "visir" | "voce";
interface Line {
  who: Who;
  when?: string;
  text: string;
  revealed?: boolean;
}
interface Room {
  slug: string;
  name: string;
  secret?: boolean;
  intro: string;
  outro: string;
  page?: string;
  lines?: Line[];
}
const rooms = (campaign as { rooms: Room[] }).rooms;
const chapters = rooms.filter((room) => !room.secret);

/** Le battute dell'arrivo, dal catalogo italiano (`story.arrival`). */
const arrival = itCatalog.story.arrival.lines as Line[];

/** Tutti i testi del racconto di Sherazade nel catalogo italiano (`story`). */
const strings = (value: unknown): string[] => {
  if (typeof value === "string") return [value];
  return value && typeof value === "object" ? Object.values(value).flatMap(strings) : [];
};
const prologue = strings(itCatalog.story).join("\n");

/** Tutto ciò che il gioco racconta, per cercarvi i testi della fonte. */
const told = squash(
  [
    ...rooms.flatMap((room) => [
      room.intro,
      room.outro,
      room.page ?? "",
      ...(room.lines ?? []).map((l) => l.text),
    ]),
    ...arrival.map((l) => l.text),
    prologue,
  ].join("\n"),
);

const SPEAKER: Record<string, Who> = {
  LADRO: "ladro",
  CUSTODE: "custode",
  VISIR: "visir",
  VOCE: "voce",
  "VOCE DEL PALAZZO": "voce",
};

/** Le battute del copione: `**LADRO:** «…»`, anche su più righe. */
const script = [...SOURCE.matchAll(/\*\*([A-Z ]+):\*\*\s*«([^»]+)»/g)].map(([, who, text]) => ({
  who: SPEAKER[who!.trim()],
  text: squash(text!),
}));

/** Le citazioni in blocco (`> «…»`): Sherazade e il motivo della Voce. */
const quotes = [...SOURCE.matchAll(/^> «([\s\S]+?)»/gm)].map(([, text]) =>
  squash(text!.replace(/^> ?/gm, "")),
);

const spoken = [...rooms.flatMap((room) => room.lines ?? []), ...arrival];

/** Tutte le frasi fra «» della fonte, comprese le battute d'esempio (§4–§6). */
const sourceQuotes = new Set(
  [...SOURCE.matchAll(/«([^»]+)»/g)].map(([, text]) => squash(text!.replace(/^> ?/gm, ""))),
);

/**
 * Le battute che reggono la storia: i dialoghi si possono accorciare, ma queste
 * restano (§7, §9, §10, §11).
 */
const KEY = [
  "Fermati! Chi sei?",
  "Uno che cerca l'uscita.",
  "Il Visir.",
  "Quattro meccanismi. Devi riattivarli.",
  "Non tutte le porte si aprono con una chiave.",
  "Ha funzionato! E senza grimaldello!",
  "Chi osa disturbare il silenzio del mio palazzo?",
  "La prima porta è aperta. Ma non tutte le uscite conducono alla libertà.",
  "Un laboratorio! Magari qui trasformano il piombo in oro.",
  "Presto ogni cosa sarà immobile. Nessuno potrà opporsi alla mia volontà!",
  "Non desidero il tuo potere. Desidero soltanto una porta aperta!",
  "Ce l'hai fatta! Sei libero!",
  "Hai imparato che ogni cosa cambia. Comprendere il cambiamento è una forma di libertà.",
  "Bellissimo. Ora posso andare?",
];

/**
 * I raccordi: battute scritte da noi dove la fonte non ne ha
 * (`docs/design/narrative.md`, sezione 7). Ogni battuta nuova va aggiunta qui,
 * di proposito.
 */
const RACCORDI = new Set([
  // Il duello del bazar (11 dicembre 2026, `duello-del-bazar.md`): la
  // preparazione agli Ingranaggi (dal 15 dicembre 2026) e l'eco negli Specchi.
  "Attento: il Visir passa spesso di qui. Porta sempre alla cintura il sigillo del suo tesoro.",
  "E qualcuno mi trovi il mio sigillo! Dove l'ho messo?",
  "Hai provato a guardare negli specchi?",
  "La tua borsa sta benissimo nelle mie stanze.",
  "Salutamela.",
  "Ascolta.",
  "Io conoscevo il costruttore di questo palazzo. Ho provato a fermare il Visir.",
  "E me lo dici adesso?",
  "Qui il costruttore guardava il cielo. Dal moto degli astri copiò il ritmo del Meccanismo del Tempo.",
  "Nessuna ruota gira da sola.",
  "Ciò che appare non è ciò che è. Guarda dentro.",
  "Anche ciò che non vedi sta cambiando.",
  "Ogni palazzo ha stanze che nessuno ti mostra. Questa l'hai trovata da te.",
  // Riordino per temi del 2026-12-10: la catena passa all'Hammam e il Custode
  // ricorda le ruote della torre (campaign.md, sezione 0).
  "Come le ruote della torre: ogni condotto spinge quello che lo contiene.",
  // La Cucina delle Spezie, capitolo aggiunto il 2026-12-10 (campaign.md, sezione 0).
  "Più ospiti ci sono, meno ce n'è per ciascuno. Ecco perché lavoro da solo.",
  // La Madrasa delle Geometrie, stanza segreta aggiunta il 2026-12-11.
  "Una scuola? Speravo in un'altra cucina.",
  "Qui il costruttore insegnava. Chi entrava non ne usciva uguale.",
  "Basta che ne esca con le tasche piene.",
  "Ogni angolo ha la sua misura. Anche quello che non vedi.",
  // Il Visir nella Camera del Tempo (docs/design/camera-del-tempo-finale.md).
  "Una crepa non è una porta, ladruncolo.",
  "Per un ladro, una crepa è già un ottimo inizio.",
  "Fermati! Ogni granello che cade è un granello che mi rubi.",
  "Rubare è il mio mestiere. Almeno stavolta è per una buona causa.",
  "Il fuoco ardeva per me! Chi ti ha dato il permesso di cambiarne il colore?",
  "Nessuno. È il bello del mio mestiere.",
  "Il cielo si muove... No! Il Tempo deve restare fermo!",
  "Lo dici a un ladro? Io non sto fermo nemmeno quando dormo.",
  "Il Tempo... mi sfugge!",
  // L'epilogo: la porta si apre (game/story/prologue.ts, showFinale).
  "Pensare che ho sempre usato il grimaldello.",
  // La rivelazione della Voce, alter ego del Visir (decisione del 2026-12-10).
  "Quella voce... La conosco...",
  "...È la mia.",
  // La spiegazione del Visir, scritta dall'utente.
  "Non sapevo accettare che lo stato delle cose cambiasse. E ciò mi ha consumato: volevo bloccare il tempo, fermarlo in un istante perfetto, in modo tale che non si consumasse.",
  "Ma alla fine, come i più bei fiori appassiscono, anche lo stato delle cose cambia, per diventare qualcosa di nuovo e altrettanto bello.",
  "La tua, sì. Di quando eri giovane, e guardavi il tempo scorrere senza volerlo fermare.",
  "Fammi capire: per tutto questo tempo mi ha aiutato il mio nemico?",
  "Sono ciò che hai lasciato fuori, quando hai fermato il Tempo.",
]);

/**
 * Le varianti d'autore: battute che l'autore ha riscritto o aggiunto nel gioco,
 * con la battuta della fonte che sostituiscono (`null` se è nuova). Una
 * variante tiene il posto della battuta chiave che sostituisce.
 */
const VARIANTI = new Map<string, string | null>([
  ["Ah. Padroni di casa poco socievoli.", "Ah. Ospiti poco socievoli."],
  ["Capisco. E chi è il responsabile?", "Capisco. E dov'è il responsabile?"],
  ["Naturalmente!", null],
  ["Bene, hai quattro meccanismi. Devi riattivarli.", "Quattro meccanismi. Devi riattivarli."],
  // Revisione dei dialoghi dei capitoli 0–5 del 15 dicembre 2026
  // (`Dialoghi_corretti_cap1_5.docx`): la battuta corretta e quella che sostituisce.
  [
    "Tra tutte le case, dovevo proprio scegliere la casa del capitano delle guardie?",
    "Per tutti i geni della lampada! Dovevo proprio scegliere quella casa?",
  ],
  [
    "Per tutti i geni della lampada! Un palazzo deserto. Mi nasconderò qui.",
    "Magnifico! Un palazzo deserto. Mi nascondo qui.",
  ],
  ["Poche storie. Vuoi uscire di qui?", null],
  ["Hai capito ciò che regola il movimento.", "Hai capito come varia il movimento."],
  [
    "Non hai ancora liberato il Tempo.",
    "Non hai restituito al mondo il tempo. Hai soltanto compreso come stava cambiando.",
  ],
  [
    "Sciocco! Il Tempo mi appartiene. Tutto obbedisce alla mia volontà!",
    "Sciocco! Presto il Tempo sarà mio. Tutto obbedirà alla mia volontà!",
  ],
  [
    "Quasi quasi faccio un tuffo...",
    "Se qualcuno mi avesse detto che un giorno avrei camminato sull'acqua, avrei chiesto un compenso!",
  ],
  [
    "Un problema? Basta trovare qualcuno che lo risolva!",
    "Un problema? Nessun problema. Basta trovare qualcun altro che lo risolva!",
  ],
  [
    "L'acqua non è mai la stessa, solo la fontana resta.",
    "L'acqua non è mai la stessa, eppure la fontana resta.",
  ],
  [
    "Una cucina! Allora in questo palazzo qualcuno mi ascolta!",
    "Una cucina! Allora in questo palazzo qualcuno mi ascolta.",
  ],
  ["Non toccare niente. Qui ogni dose è contata.", "Non toccare niente. Qui ogni dose è misurata."],
  [
    "Contare è il mio forte. Soprattutto i denari nelle borse altrui!",
    "Misurare è il mio forte. Soprattutto le borse degli altri.",
  ],
  ["Qui tutto si divide fra molti.", "Ciò che si divide fra molti cambia per ciascuno."],
  [
    "Nemmeno un assaggio. Questo palazzo è crudele.",
    "E nemmeno un boccone. Questo palazzo è crudele.",
  ],
  ["Buono a saperlo!", "Utile saperlo."],
  ["Ciò che si mescola non si modifica insieme.", "Ciò che si mescola cambia insieme."],
]);

/**
 * Le frasi di Sherazade riscritte dall'autore nella stessa revisione: la
 * citazione della fonte e il testo che ora la sostituisce nel gioco.
 */
const RACCONTO_RIVISTO = new Map<string, string>([
  [
    "Molte sono le storie di ladri astuti e tesori nascosti. Poche, però, raccontano di un ladro che cercò una borsa d'oro e finì per perdere persino la strada di casa...",
    "Ci sono tante storie che hanno come protagonisti ladri astuti in cerca di tesori nascosti. Questa però vi stupirà.",
  ],
  [
    "Il giovane ladro osservò il misterioso congegno. Aveva affrontato serrature complicate, guardie sospettose e cani affamati. Ma mai una serratura che chiedesse di calcolare una derivata.",
    "Il giovane ladro osservò il misterioso congegno. Nella sua carriera aveva affrontato serrature complicate, guardie sospettose e cani affamati. Ma mai una serratura che chiedesse di calcolare una derivata.",
  ],
  [
    "E così il giovane ladro lasciò la Corte delle Meridiane. Credeva di aver superato la parte più difficile. Non sapeva ancora quante porte e spiacevoli sorprese lo attendessero...",
    "E così il giovane ladro lasciò la Corte delle Meridiane. Credeva di aver superato la parte più difficile. Non sapeva ancora quali avventure lo attendessero...",
  ],
]);

describe("gate di coerenza con il documento di progetto", () => {
  it("legge il copione dalla fonte", () => {
    expect(script.length).toBeGreaterThan(40);
    expect(script.every((line) => line.who)).toBe(true);
    expect(quotes.length).toBeGreaterThanOrEqual(5);
  });

  it("rispetta le decisioni confermate (§2, §15)", () => {
    expect((campaign as { title: string }).title).toBe("Le mille e una derivata");
    expect(itCatalog.story.title).toBe("Le mille e una derivata");
    expect(read("game/index.html")).toContain("<title>Le mille e una derivata</title>");
    // Il protagonista è il ladro, e parla.
    expect(spoken.some((line) => line.who === "ladro")).toBe(true);
    // Sherazade resta la narratrice, e racconta al Sultano.
    expect(prologue).toContain("mio Sultano");
  });

  it.each(KEY.map((text) => [text]))("tiene la battuta chiave «%s»", (text) => {
    const source = script.find((line) => line.text === text);
    expect(source, `non è nel copione della fonte: «${text}»`).toBeDefined();
    const match = spoken.find((line) => {
      const spokenText = squash(line.text);
      return spokenText === text || VARIANTI.get(spokenText) === text;
    });
    expect(match, `manca nel gioco: «${text}»`).toBeDefined();
    expect(match!.who).toBe(source!.who);
  });

  it("non altera le battute: ognuna è della fonte, alla lettera, o un raccordo dichiarato", () => {
    for (const line of spoken.filter((l) => l.who !== "racconto")) {
      const text = squash(line.text);
      const scripted = script.find((s) => s.text === text);
      if (scripted) {
        expect(scripted.who, `«${text}» è di ${scripted.who}, non di ${line.who}`).toBe(line.who);
        continue;
      }
      const ok = sourceQuotes.has(text) || RACCORDI.has(text) || VARIANTI.has(text);
      expect(ok, `battuta né della fonte né tra i raccordi dichiarati: «${text}»`).toBe(true);
    }
  });

  it.each(quotes.map((text) => [text]))("racconta alla lettera: «%s»", (text) => {
    expect(told).toContain(RACCONTO_RIVISTO.get(text) ?? text);
  });

  it("chiama i luoghi come la fonte (§10)", () => {
    const names = [...SOURCE.matchAll(/^### Capitolo [IVX]+ -- (.+)$/gm)].map(([, name]) =>
      name!.trim(),
    );
    expect(names).toHaveLength(8);
    // Dal 9 dicembre 2026 l'Hammam delle Soglie sostituisce le Sale del Vento e
    // delle Campane (docs/design/tre-stanze-nuove.md): variazione dichiarata.
    const renamed = new Map([["Sale del Vento e delle Campane", "Hammam delle Soglie"]]);
    // Dal 10 dicembre 2026 la Cucina delle Spezie è un capitolo in più, fra le
    // fontane e il bazar (campaign.md, sezione 0): aggiunta dichiarata.
    const added = new Set(["cucina"]);
    expect(
      chapters
        .filter((room) => !added.has(room.slug))
        .map((room) => room.name.replace(/^(La|Il|Le|L') ?/, "")),
    ).toEqual(
      names.map((name) => {
        const bare = name.replace(/^(La|Il|Le|L') ?/, "");
        return renamed.get(bare) ?? bare;
      }),
    );
  });

  it("non lascia residui delle storie precedenti", () => {
    const files = [
      "content/campaign.json",
      "content/locales/it.json",
      "game/index.html",
      "game/story/prologue.ts",
      "game/story/arrival.ts",
      "game/story/dialogue.ts",
      "game/story/tangent.ts",
    ];
    const residues = [
      /apprendist/i,
      /Maestro delle Ore/i,
      /pagina bianca/i,
      /quaderno/i,
      /Palazzo delle Derivate/i,
      /mille-e-unesima/i,
      // Il taccuino si chiama ancora «del viaggiatore» (§8); il protagonista no.
      /(?<!taccuino del )viaggiatore/i,
    ];
    for (const file of files) {
      const text = read(file);
      for (const residue of residues) {
        expect(text, `${file} contiene ${residue}`).not.toMatch(residue);
      }
    }
  });

  it("tiene i dialoghi veloci (§2, §14)", () => {
    const groups = [
      arrival,
      ...rooms.flatMap((room) => {
        const byWhen = new Map<string, Line[]>();
        for (const line of room.lines ?? []) {
          byWhen.set(line.when!, [...(byWhen.get(line.when!) ?? []), line]);
        }
        return [...byWhen.values()];
      }),
    ];
    for (const group of groups) {
      group.forEach((line, i) => {
        const words = line.text.split(/\s+/).length;
        expect(words, `battuta troppo lunga: «${line.text}»`).toBeLessThanOrEqual(30);
        // Niente monologhi: mai tre battute di fila della stessa persona.
        if (i >= 2 && line.who !== "racconto") {
          const run = group.slice(i - 2, i + 1).every((other) => other.who === line.who);
          expect(run, `monologo di ${line.who}: «${line.text}»`).toBe(false);
        }
      });
    }
  });

  it("dà a ogni capitolo una chiusa di Sherazade e una presenza del ladro", () => {
    for (const room of chapters) {
      expect(room.outro.length, room.slug).toBeGreaterThan(0);
      const thief =
        /ladro/i.test(room.intro + room.outro) ||
        (room.lines ?? []).some((line) => line.who === "ladro");
      expect(thief, `${room.slug}: il ladro non compare`).toBe(true);
    }
  });

  it("lascia segreta l'identità della Voce fino al finale (§6)", () => {
    // Si rivela solo nel dialogo finale della Camera: è un alter ego del Visir.
    const finale = rooms.find((room) => room.slug === "camera")!.lines!;
    const revealIndex = finale.findIndex((l) => l.who === "voce" && l.revealed);
    expect(revealIndex, "manca la rivelazione della Voce").toBeGreaterThan(-1);
    expect(finale[revealIndex]!.when).toBe("complete");
    const before = spoken.filter((l) => l.who === "voce" && !l.revealed);
    for (const line of before) {
      expect(line.text).not.toMatch(/\b(ero|sono) (il|la) |\bsono ciò\b|\bVisir\b/i);
    }
    // Dopo la rivelazione la Voce ha sempre il suo volto.
    for (const line of finale.slice(revealIndex).filter((l) => l.who === "voce")) {
      expect(line.revealed, line.text).toBe(true);
    }
  });
});
