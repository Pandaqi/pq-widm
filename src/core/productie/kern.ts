/**
 * De motor van de productie. Alles is data: het draaiboek, de materiaallijst,
 * het budget, de checklist, de generale repetitie, het papieren spoor en het
 * logboek. De UI roept deze functies aan en bewaart de nieuwe stand.
 */
import {
  PRODUCTIE_INSTELLINGEN,
  PRODUCTIE_PROEF_STAPPEN,
  PRODUCTIE_TAAK_STATUSSEN,
  isProductieState,
  isProductieTaakStatus,
  type Groepsadvies,
  type Leeftijdsvariant,
  type PapierGroep,
  type ProductieBudget,
  type ProductieDefinitie,
  type ProductieInstelling,
  type ProductieLogregel,
  type ProductieMateriaalRegel,
  type ProductieState,
  type ProductieTaakStatus,
  type ProefStap,
} from "./types";

export interface ProductiePlanningsregel {
  id: string;
  naam: string;
  startMs: number;
  duurMs: number;
  eindMs: number;
}

export interface ProductieStateOpties {
  sessieId?: string;
  nu?: number;
}

export function formatteerProductieDuur(ms: number): string {
  const minuten = Math.max(0, Math.round(ms / 60_000));
  if (minuten < 1) return "0 min";
  const uren = Math.floor(minuten / 60);
  const rest = minuten % 60;
  if (uren > 0) return rest > 0 ? `${uren} u ${rest} min` : `${uren} u`;
  return `${minuten} min`;
}

function formatteerKlok(ms: number): string {
  const datum = new Date(ms);
  return `${String(datum.getHours()).padStart(2, "0")}:${String(
    datum.getMinutes(),
  ).padStart(2, "0")}`;
}

function isProductieInstelling(
  waarde: unknown,
): waarde is ProductieInstelling {
  return (
    typeof waarde === "string" &&
    (PRODUCTIE_INSTELLINGEN as readonly string[]).includes(waarde)
  );
}

function normaliseerInstelling(
  veld: ProductieInstelling,
  waarde: number,
): number {
  const geheel = Math.floor(waarde);
  return veld === "presentatoren"
    ? Math.max(1, geheel)
    : Math.max(0, geheel);
}

function leesInstelling(
  waarde: unknown,
  terugval: number,
  veld: ProductieInstelling,
): number {
  if (typeof waarde !== "number" || !Number.isFinite(waarde)) return terugval;
  return normaliseerInstelling(veld, waarde);
}

function voegLogToe(
  state: ProductieState,
  tekst: string,
  nu = Date.now(),
): ProductieState {
  const regel: ProductieLogregel = {
    id: `log-${state.log.length + 1}`,
    tijd: nu,
    tekst,
  };
  return {
    ...state,
    log: [...state.log, regel],
    revisie: state.revisie + 1,
  };
}

export function maakProductieState(
  definitie: ProductieDefinitie,
  opties: ProductieStateOpties = {},
): ProductieState {
  const nu = opties.nu ?? Date.now();
  const checklist: Record<string, boolean> = {};
  for (const naam of definitie.checklist) checklist[naam] = false;
  const taken: Record<string, ProductieTaakStatus> = {};
  for (const taak of definitie.taken) taken[taak.naam] = taak.status;
  return {
    versie: 1,
    toolId: definitie.toolId,
    sessieId: opties.sessieId ?? "",
    groep: definitie.groep,
    teams: definitie.teams,
    presentatoren: Math.max(1, definitie.presentatoren),
    checklist,
    taken,
    proef: { gestartOp: null, stappen: {}, klaar: false },
    terugblik: { duurder: "", werkteNiet: "", volgendeKeer: "" },
    papier: [],
    log: [],
    revisie: 1,
  };
}

export function zetProductieInstelling(
  state: ProductieState,
  veld: ProductieInstelling,
  waarde: number,
  nu = Date.now(),
): ProductieState {
  if (!isProductieInstelling(veld) || !Number.isFinite(waarde)) return state;
  const nieuw = normaliseerInstelling(veld, waarde);
  if (state[veld] === nieuw) return state;
  const volgende = { ...state, [veld]: nieuw };
  return voegLogToe(
    volgende,
    `Productie: ${veld} staat op ${nieuw}.`,
    nu,
  );
}

/** De definitie met de aantallen die de organisator in de app koos. */
export function metProductieInstellingen(
  definitie: ProductieDefinitie,
  state: ProductieState,
): ProductieDefinitie {
  return {
    ...definitie,
    groep: state.groep,
    teams: state.teams,
    presentatoren: state.presentatoren,
  };
}

export function zetChecklist(
  state: ProductieState,
  naam: string,
  aan: boolean,
  nu = Date.now(),
): ProductieState {
  if (!(naam in state.checklist)) return state;
  if (state.checklist[naam] === aan) return state;
  const volgende: ProductieState = {
    ...state,
    checklist: { ...state.checklist, [naam]: aan },
  };
  return voegLogToe(
    volgende,
    `Checklist: "${naam}" ${aan ? "afgevinkt" : "weer open"}.`,
    nu,
  );
}

export function zetTaak(
  state: ProductieState,
  naam: string,
  status: ProductieTaakStatus,
  nu = Date.now(),
): ProductieState {
  if (!(naam in state.taken)) return state;
  if (!isProductieTaakStatus(status)) return state;
  if (state.taken[naam] === status) return state;
  const volgende: ProductieState = {
    ...state,
    taken: { ...state.taken, [naam]: status },
  };
  return voegLogToe(volgende, `Taak "${naam}" staat op ${status}.`, nu);
}

export function proefStappen(): ProefStap[] {
  return PRODUCTIE_PROEF_STAPPEN.map((stap) => ({ ...stap }));
}

export function startProef(
  state: ProductieState,
  nu = Date.now(),
): ProductieState {
  if (state.proef.gestartOp !== null) return state;
  const volgende: ProductieState = {
    ...state,
    proef: { ...state.proef, gestartOp: nu },
  };
  return voegLogToe(volgende, "De generale repetitie is gestart.", nu);
}

function proefIsKlaar(stappen: Record<string, boolean>): boolean {
  return PRODUCTIE_PROEF_STAPPEN.every((stap) => stappen[stap.id] === true);
}

export function zetProefStap(
  state: ProductieState,
  id: string,
  aan: boolean,
  nu = Date.now(),
): ProductieState {
  const stap = PRODUCTIE_PROEF_STAPPEN.find((item) => item.id === id);
  if (!stap) return state;
  if (state.proef.stappen[id] === aan) return state;
  const stappen = { ...state.proef.stappen, [id]: aan };
  const volgende: ProductieState = {
    ...state,
    proef: {
      ...state.proef,
      gestartOp: state.proef.gestartOp ?? nu,
      stappen,
      klaar: proefIsKlaar(stappen),
    },
  };
  return voegLogToe(
    volgende,
    `Proefdraaien: "${stap.label}" ${aan ? "gedaan" : "weer open"}.`,
    nu,
  );
}

export function proefKlaar(state: ProductieState): boolean {
  return proefIsKlaar(state.proef.stappen);
}

export function voegPapierGroepToe(
  state: ProductieState,
  invoer: { groep: string; score: number; notitie?: string },
  nu = Date.now(),
): ProductieState {
  const groep = invoer.groep.trim();
  if (!groep) return state;
  const regel: PapierGroep = {
    id: `papier-${state.papier.length + 1}`,
    groep,
    score: Number.isFinite(invoer.score) ? Math.max(0, invoer.score) : 0,
    notitie: invoer.notitie?.trim() ?? "",
    tijd: nu,
  };
  return voegLogToe(
    { ...state, papier: [...state.papier, regel] },
    `Papieren groep "${groep}" toegevoegd met ${regel.score} punten.`,
    nu,
  );
}

export function samenvoegPapier(
  state: ProductieState,
  nu = Date.now(),
): ProductieState {
  if (state.papier.length === 0) return state;
  const samenvatting = state.papier
    .map((regel) => `${regel.groep} (${regel.score} punten)`)
    .join(", ");
  return voegLogToe(
    { ...state, papier: [] },
    `Papier samengevoegd: ${samenvatting}.`,
    nu,
  );
}

export function maakProductiePlanning(
  definitie: ProductieDefinitie,
  startMs: number,
): ProductiePlanningsregel[] {
  let cursor = startMs;
  const rijen: ProductiePlanningsregel[] = [];
  for (const regel of definitie.draaiboek) {
    const duurMs = regel.tijdMs ?? 0;
    rijen.push({
      id: regel.id,
      naam: regel.naam,
      startMs: cursor,
      duurMs,
      eindMs: cursor + duurMs,
    });
    cursor += duurMs;
  }
  return rijen;
}

function parseMateriaal(tekst: string): { naam: string; aantal: number } {
  const schoon = tekst.trim();
  const match = /^(\d+)\s*(?:x\s*)?(.+)$/i.exec(schoon);
  if (match) {
    return { naam: match[2]!.trim(), aantal: Number(match[1]) };
  }
  return { naam: schoon, aantal: 1 };
}

function materiaalSleutel(naam: string): string {
  return naam.trim().toLowerCase();
}

export function maakMateriaallijst(
  definitie: ProductieDefinitie,
): ProductieMateriaalRegel[] {
  const regels = new Map<string, ProductieMateriaalRegel>();
  const records = new Map(
    definitie.materialen.map((record) => [materiaalSleutel(record.naam), record]),
  );

  for (const draaiboek of definitie.draaiboek) {
    for (const tekst of draaiboek.materiaal) {
      const { naam, aantal } = parseMateriaal(tekst);
      if (!naam) continue;
      const sleutel = materiaalSleutel(naam);
      const record = records.get(sleutel);
      const bestaand = regels.get(sleutel);
      if (bestaand) {
        bestaand.aantal += aantal;
        if (!bestaand.opdrachten.includes(draaiboek.naam)) {
          bestaand.opdrachten.push(draaiboek.naam);
        }
        continue;
      }
      regels.set(sleutel, {
        naam,
        aantal,
        waar: record?.waar ?? "",
        opdrachten: [draaiboek.naam],
        wie: record?.wie ?? "",
        status: record?.status ?? "open",
      });
    }
  }

  for (const record of definitie.materialen) {
    const sleutel = materiaalSleutel(record.naam);
    if (regels.has(sleutel)) continue;
    regels.set(sleutel, {
      naam: record.naam,
      aantal: record.aantal,
      waar: record.waar,
      opdrachten: record.opdracht ? [record.opdracht] : [],
      wie: record.wie,
      status: record.status,
    });
  }

  return [...regels.values()];
}

export function maakBudget(definitie: ProductieDefinitie): ProductieBudget {
  const inkoop = definitie.budgetposten
    .filter((post) => post.soort === "kost")
    .reduce((som, post) => som + post.bedrag, 0);
  const eigenDekking = definitie.budgetposten
    .filter((post) => post.soort === "dekking")
    .reduce((som, post) => som + post.bedrag, 0);
  const dekking = definitie.budget + eigenDekking;
  const rest = dekking - inkoop;
  return {
    inkoop,
    dekking,
    budget: definitie.budget,
    rest,
    tekort: Math.max(0, -rest),
    posten: definitie.budgetposten,
  };
}

export function groepsadvies(aantal: number): Groepsadvies {
  const schoon = Math.max(0, Math.floor(aantal));
  if (schoon <= 6) {
    return {
      aantal: schoon,
      teams: 1,
      spelleiders: 1,
      helpers: 0,
      crewNodig: false,
      aanpak: "Eén groep en één spelleider. Je hebt geen crew nodig.",
      waarschuwing: null,
    };
  }
  if (schoon <= 16) {
    return {
      aantal: schoon,
      teams: 2,
      spelleiders: 1,
      helpers: 1,
      crewNodig: true,
      aanpak: "Twee teams, één spelleider en één helper.",
      waarschuwing: null,
    };
  }
  if (schoon <= 40) {
    return {
      aantal: schoon,
      teams: 4,
      spelleiders: 2,
      helpers: 2,
      crewNodig: true,
      aanpak:
        "Vier teams, meerdere spelleiders en een duidelijke plek per team.",
      waarschuwing: null,
    };
  }
  if (schoon <= 80) {
    return {
      aantal: schoon,
      teams: 8,
      spelleiders: 4,
      helpers: 4,
      crewNodig: true,
      aanpak:
        "Acht teams. Zet per locatie een hoofdspelleider neer en houd één centrale host.",
      waarschuwing:
        "Boven 40 spelers wordt het scherm minder leesbaar en duurt de test langer.",
    };
  }
  return {
    aantal: schoon,
    teams: 8,
    spelleiders: 4,
    helpers: 8,
    crewNodig: true,
    aanpak:
      "Alleen met een draaiboek, crew en een centrale techniek. Verdeel de groep over meerdere locaties.",
    waarschuwing:
      "Boven 40 spelers wordt het scherm minder leesbaar en duurt de test langer.",
  };
}

export function leeftijdsvariant(
  leeftijd: ProductieDefinitie["leeftijd"],
): Leeftijdsvariant {
  switch (leeftijd) {
    case "8-12":
      return {
        leeftijd,
        geld: false,
        dilemmas: false,
        alcohol: false,
        engeLocaties: false,
        korteOpdrachten: true,
        teams: false,
        uitsluiting: false,
        toelichting:
          "Korte opdrachten, geen geld en geen dilemma's met verraad. Duidelijke regels en geen uitsluiting.",
      };
    case "12-16":
      return {
        leeftijd,
        geld: true,
        dilemmas: false,
        alcohol: false,
        engeLocaties: false,
        korteOpdrachten: false,
        teams: true,
        uitsluiting: true,
        toelichting:
          "Iets langere test, teams, geen alcohol en geen enge locaties.",
      };
    case "18+":
      return {
        leeftijd,
        geld: true,
        dilemmas: true,
        alcohol: true,
        engeLocaties: true,
        korteOpdrachten: false,
        teams: true,
        uitsluiting: true,
        toelichting:
          "Alles kan, met verantwoorde dilemma's en een duidelijk noodplan.",
      };
    case "familie":
      return {
        leeftijd,
        geld: true,
        dilemmas: false,
        alcohol: false,
        engeLocaties: false,
        korteOpdrachten: true,
        teams: true,
        uitsluiting: false,
        toelichting:
          "Gemengde teams, korte rondes en geen uitsluiting. Iedereen doet mee.",
      };
    case "16+":
    default:
      return {
        leeftijd: "16+",
        geld: true,
        dilemmas: true,
        alcohol: false,
        engeLocaties: true,
        korteOpdrachten: false,
        teams: true,
        uitsluiting: true,
        toelichting:
          "De volledige set met geld en dilemma's, zonder alcohol.",
      };
  }
}

export function productieWaarschuwingen(
  definitie: ProductieDefinitie,
): string[] {
  const waarschuwingen: string[] = [];
  for (const regel of definitie.draaiboek) {
    if (regel.binnen === false && !regel.reserve.trim()) {
      waarschuwingen.push(
        `Opdracht "${regel.naam}" is buiten en heeft geen binnenalternatief.`,
      );
    }
  }
  if (definitie.groep > 40) {
    waarschuwingen.push(
      "De groep is groter dan 40 spelers. Het scherm wordt minder leesbaar en de test duurt langer.",
    );
  }
  if (definitie.groep >= 17 && definitie.teams > 0 && definitie.teams < 4) {
    waarschuwingen.push(
      `Bij ${definitie.groep} spelers passen vier teams. Pas het aantal teams aan.`,
    );
  }
  if (definitie.groep > 40 && definitie.presentatoren < 2) {
    waarschuwingen.push(
      "Bij meer dan 40 spelers is een tweede presentator nodig.",
    );
  }
  if (!definitie.ehbo.trim()) {
    waarschuwingen.push(
      "Er is geen EHBO'er of aanspreekpunt ingevuld. Regel minimaal één persoon met een EHBO-kit.",
    );
  }
  if (
    definitie.groep > 0 &&
    definitie.binnen === false &&
    !definitie.verzekering
  ) {
    waarschuwingen.push(
      "Controleer de verzekering voor een activiteit buiten.",
    );
  }
  return waarschuwingen;
}

export function schrijfLogboek(state: ProductieState): string {
  const regels = [
    "# Logboek",
    "",
    "Wat er gebeurde, wat er misging en wat je volgende keer anders doet.",
    "",
    "## Productie",
    "",
    `- Groep: ${state.groep} spelers`,
    `- Teams: ${state.teams}`,
    `- Presentatoren: ${state.presentatoren}`,
    "",
    "## Tijdlijn",
    "",
  ];
  if (state.log.length === 0) {
    regels.push("Nog geen regels. Vink een taak of checklistpunt af.");
  } else {
    for (const regel of state.log) {
      regels.push(`- ${formatteerKlok(regel.tijd)} ${regel.tekst}`);
    }
  }
  if (state.papier.length > 0) {
    regels.push("", "## Papieren groepen", "");
    for (const groep of state.papier) {
      regels.push(
        `- ${groep.groep}: ${groep.score} punten${groep.notitie ? ` (${groep.notitie})` : ""}`,
      );
    }
  }
  return `${regels.join("\n")}\n`;
}

export function schrijfTerugblik(
  definitie: ProductieDefinitie,
  state: ProductieState,
): string {
  const afgevinkt = Object.values(state.checklist).filter(Boolean).length;
  const totaal = Object.keys(state.checklist).length;
  return [
    "# Terugblik",
    "",
    `*${definitie.naam}${definitie.locatie ? ` · ${definitie.locatie}` : ""}*`,
    "",
    "## Wat duurde langer",
    "",
    state.terugblik.duurder || "Nog niet ingevuld.",
    "",
    "## Wat werkte niet",
    "",
    state.terugblik.werkteNiet || "Nog niet ingevuld.",
    "",
    "## Wat doe je volgende keer anders",
    "",
    state.terugblik.volgendeKeer || "Nog niet ingevuld.",
    "",
    "## Cijfers",
    "",
    `- Opdrachten: ${definitie.draaiboek.length}`,
    `- Groep: ${state.groep} spelers, ${state.teams} teams, ${state.presentatoren} presentatoren`,
    `- Checklist: ${afgevinkt} van ${totaal}`,
    `- Proefdraaien: ${state.proef.klaar ? "klaar" : "nog niet klaar"}`,
    `- Logregels: ${state.log.length}`,
    "",
  ].join("\n");
}

/**
 * Leest een bewaarde stand veilig in. Een kapot veld valt terug op de basis,
 * zodat een oude of half geschreven stand de avond niet blokkeert.
 */
export function leesProductieState(
  basis: ProductieState,
  waarde: unknown,
): ProductieState {
  if (!waarde || typeof waarde !== "object" || Array.isArray(waarde)) {
    return basis;
  }
  const ruw = waarde as Record<string, unknown>;
  if (ruw.versie !== 1) return basis;

  const checklist = { ...basis.checklist };
  if (ruw.checklist && typeof ruw.checklist === "object") {
    for (const [naam, klaar] of Object.entries(
      ruw.checklist as Record<string, unknown>,
    )) {
      if (naam in checklist && typeof klaar === "boolean") {
        checklist[naam] = klaar;
      }
    }
  }

  const taken = { ...basis.taken };
  if (ruw.taken && typeof ruw.taken === "object") {
    for (const [naam, status] of Object.entries(
      ruw.taken as Record<string, unknown>,
    )) {
      if (naam in taken && isProductieTaakStatus(status)) taken[naam] = status;
    }
  }

  const stappen: Record<string, boolean> = {};
  let gestartOp: number | null = null;
  if (ruw.proef && typeof ruw.proef === "object") {
    const proef = ruw.proef as Record<string, unknown>;
    if (
      proef.stappen &&
      typeof proef.stappen === "object" &&
      !Array.isArray(proef.stappen)
    ) {
      for (const [id, klaar] of Object.entries(
        proef.stappen as Record<string, unknown>,
      )) {
        if (
          PRODUCTIE_PROEF_STAPPEN.some((stap) => stap.id === id) &&
          typeof klaar === "boolean"
        ) {
          stappen[id] = klaar;
        }
      }
    }
    if (typeof proef.gestartOp === "number") gestartOp = proef.gestartOp;
  }

  const terugblik = { ...basis.terugblik };
  if (ruw.terugblik && typeof ruw.terugblik === "object") {
    const bron = ruw.terugblik as Record<string, unknown>;
    for (const sleutel of ["duurder", "werkteNiet", "volgendeKeer"] as const) {
      if (typeof bron[sleutel] === "string") {
        terugblik[sleutel] = bron[sleutel] as string;
      }
    }
  }

  const papier: PapierGroep[] = [];
  if (Array.isArray(ruw.papier)) {
    for (const item of ruw.papier) {
      if (!item || typeof item !== "object") continue;
      const regel = item as Record<string, unknown>;
      if (
        typeof regel.id !== "string" ||
        typeof regel.groep !== "string" ||
        typeof regel.score !== "number" ||
        typeof regel.notitie !== "string" ||
        typeof regel.tijd !== "number"
      ) {
        continue;
      }
      papier.push({
        id: regel.id,
        groep: regel.groep,
        score: regel.score,
        notitie: regel.notitie,
        tijd: regel.tijd,
      });
    }
  }

  const log: ProductieLogregel[] = [];
  if (Array.isArray(ruw.log)) {
    for (const item of ruw.log) {
      if (!item || typeof item !== "object") continue;
      const regel = item as Record<string, unknown>;
      if (
        typeof regel.id !== "string" ||
        typeof regel.tijd !== "number" ||
        typeof regel.tekst !== "string"
      ) {
        continue;
      }
      log.push({ id: regel.id, tijd: regel.tijd, tekst: regel.tekst });
    }
  }

  const resultaat: ProductieState = {
    versie: 1,
    toolId:
      typeof ruw.toolId === "string" ? ruw.toolId : basis.toolId,
    sessieId:
      typeof ruw.sessieId === "string" ? ruw.sessieId : basis.sessieId,
    groep: leesInstelling(ruw.groep, basis.groep, "groep"),
    teams: leesInstelling(ruw.teams, basis.teams, "teams"),
    presentatoren: leesInstelling(
      ruw.presentatoren,
      basis.presentatoren,
      "presentatoren",
    ),
    checklist,
    taken,
    proef: {
      gestartOp,
      stappen,
      klaar: proefIsKlaar(stappen),
    },
    terugblik,
    papier,
    log,
    revisie:
      typeof ruw.revisie === "number" &&
      Number.isFinite(ruw.revisie) &&
      ruw.revisie >= 1
        ? Math.floor(ruw.revisie)
        : basis.revisie,
  };
  return isProductieState(resultaat) ? resultaat : basis;
}

export function productieStatusTekst(status: ProductieTaakStatus): string {
  return status;
}
