/**
 * De pure kern van de groepen. Elke functie krijgt een stand en geeft een
 * nieuwe stand terug. De app bewaart die stand in de sessie.
 */
import { normaliseer } from "../widm/normaliseer";
import type {
  Groep,
  GroepKoploper,
  GroepenState,
  GroepStandRegel,
  GroepUitkomst,
} from "./types";

export const MAX_GROEPEN = 24;
export const MAX_KANAAL_TEKENS = 64;
export const STANDAARD_KANAAL_BASIS = "pq-widm";

/** Kleuren zijn een aanvulling, nooit het enige kenmerk van een groep. */
export const GROEP_KLEUREN = [
  "#e4572e",
  "#3b82f6",
  "#22a06b",
  "#a855f7",
  "#d97706",
  "#0891b2",
  "#db2777",
  "#65a30d",
] as const;

function metRevisie(
  state: GroepenState,
  wijziging: Partial<GroepenState>,
): GroepenState {
  return { ...state, ...wijziging, revisie: state.revisie + 1 };
}

/** Een kanaalnaam zonder spaties, hoofdletters of rare tekens. */
export function normaliseerKanaal(tekst: string): string {
  return tekst
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, MAX_KANAAL_TEKENS)
    .replace(/-$/, "");
}

function basisKanaal(basis: string): string {
  return normaliseerKanaal(basis) || STANDAARD_KANAAL_BASIS;
}

function kleurVoor(index: number): string {
  return GROEP_KLEUREN[Math.abs(index) % GROEP_KLEUREN.length]!;
}

function isBezet(state: GroepenState, kanaal: string, behalve?: string): boolean {
  return state.groepen.some(
    (groep) => groep.id !== behalve && groep.kanaal === kanaal,
  );
}

function uniekKanaal(state: GroepenState, kanaal: string): string {
  if (!isBezet(state, kanaal)) return kanaal;
  let nummer = 2;
  while (isBezet(state, `${kanaal}-${nummer}`)) nummer += 1;
  return `${kanaal}-${nummer}`;
}

function volgendNummer(state: GroepenState): number {
  let nummer = 1;
  while (state.groepen.some((groep) => groep.id === `groep-${nummer}`)) {
    nummer += 1;
  }
  return nummer;
}

function vindGroep(state: GroepenState, id: string): Groep | undefined {
  return state.groepen.find((groep) => groep.id === id);
}

/** Maakt een lege stand met een vast aantal groepen en eigen kanalen. */
export function maakGroepenState(
  aantal: number,
  kanaalBasis: string,
  _nu = Date.now(),
): GroepenState {
  const veiligAantal = Math.max(
    0,
    Math.min(MAX_GROEPEN, Math.floor(Number.isFinite(aantal) ? aantal : 0)),
  );
  const basis = basisKanaal(kanaalBasis);
  const groepen: Groep[] = [];
  const standen: Record<string, number> = {};
  for (let index = 0; index < veiligAantal; index += 1) {
    const nummer = index + 1;
    const id = `groep-${nummer}`;
    groepen.push({
      id,
      naam: `Groep ${nummer}`,
      kanaal: `${basis}-groep-${nummer}`,
      kleur: kleurVoor(index),
      opPapier: false,
    });
    standen[id] = 0;
  }
  return { versie: 1, groepen, standen, leden: {}, revisie: 1 };
}

export function voegGroepToe(
  state: GroepenState,
  invoer: { naam?: string; kanaal?: string },
  kanaalBasis: string,
): GroepUitkomst {
  if (state.groepen.length >= MAX_GROEPEN) {
    return { state, groep: null, uitslag: "vol" };
  }
  const nummer = volgendNummer(state);
  const id = `groep-${nummer}`;
  const naam = invoer.naam?.trim() || `Groep ${nummer}`;
  const expliciet = normaliseerKanaal(invoer.kanaal ?? "");
  const gewenst =
    expliciet || `${basisKanaal(kanaalBasis)}-groep-${nummer}`;
  if (expliciet && isBezet(state, gewenst)) {
    return { state, groep: null, uitslag: "kanaalDubbel" };
  }
  const groep: Groep = {
    id,
    naam,
    kanaal: uniekKanaal(state, gewenst),
    kleur: kleurVoor(state.groepen.length),
    opPapier: false,
  };
  return {
    state: metRevisie(state, {
      groepen: [...state.groepen, groep],
      standen: { ...state.standen, [id]: 0 },
    }),
    groep,
    uitslag: "ok",
  };
}

export function hernoemGroep(
  state: GroepenState,
  id: string,
  naam: string,
): GroepUitkomst {
  const groep = vindGroep(state, id);
  if (!groep) return { state, groep: null, uitslag: "onbekend" };
  const schoon = naam.trim().slice(0, 40);
  if (!schoon) return { state, groep, uitslag: "leeg" };
  if (schoon === groep.naam) return { state, groep, uitslag: "ok" };
  const bijgewerkt: Groep = { ...groep, naam: schoon };
  return {
    state: metRevisie(state, {
      groepen: state.groepen.map((item) =>
        item.id === id ? bijgewerkt : item,
      ),
    }),
    groep: bijgewerkt,
    uitslag: "ok",
  };
}

export function koppelKanaal(
  state: GroepenState,
  id: string,
  kanaal: string,
): GroepUitkomst {
  const groep = vindGroep(state, id);
  if (!groep) return { state, groep: null, uitslag: "onbekend" };
  const schoon = normaliseerKanaal(kanaal);
  if (!schoon) return { state, groep, uitslag: "leeg" };
  if (isBezet(state, schoon, id)) {
    return { state, groep, uitslag: "kanaalDubbel" };
  }
  if (schoon === groep.kanaal) return { state, groep, uitslag: "ok" };
  const bijgewerkt: Groep = { ...groep, kanaal: schoon };
  return {
    state: metRevisie(state, {
      groepen: state.groepen.map((item) =>
        item.id === id ? bijgewerkt : item,
      ),
    }),
    groep: bijgewerkt,
    uitslag: "ok",
  };
}

export function verwijderGroep(state: GroepenState, id: string): GroepenState {
  if (!vindGroep(state, id)) return state;
  const { [id]: _punten, ...standen } = state.standen;
  const leden = Object.fromEntries(
    Object.entries(state.leden ?? {}).filter(([, groepId]) => groepId !== id),
  );
  return metRevisie(state, {
    groepen: state.groepen.filter((groep) => groep.id !== id),
    standen,
    leden,
  });
}

/**
 * Zet één speler in een groep, of haal hem er met `null` weer uit. De stand van
 * de groep verandert niet. Een speler heeft nooit twee groepen tegelijk.
 */
export function wijsSpelerToe(
  state: GroepenState,
  speler: string,
  groepId: string | null,
): GroepUitkomst {
  const naam = speler.trim();
  if (!naam) return { state, groep: null, uitslag: "leeg" };
  const groep = groepId ? vindGroep(state, groepId) : null;
  if (groepId && !groep) return { state, groep: null, uitslag: "onbekend" };

  const leden = state.leden ?? {};
  const sleutel = Object.keys(leden).find(
    (bestaand) => normaliseer(bestaand) === normaliseer(naam),
  );
  const huidig = sleutel ? leden[sleutel] : undefined;
  if ((huidig ?? null) === (groep?.id ?? null)) {
    return { state, groep: groep ?? null, uitslag: "ok" };
  }

  const volgende: Record<string, string> = { ...leden };
  if (sleutel) delete volgende[sleutel];
  if (groep) volgende[naam] = groep.id;
  return {
    state: metRevisie(state, { leden: volgende }),
    groep: groep ?? null,
    uitslag: "ok",
  };
}

/** De groep van een speler, of niets als hij nog geen groep heeft. */
export function groepVanSpeler(
  state: GroepenState,
  speler: string,
): Groep | undefined {
  const sleutel = Object.keys(state.leden ?? {}).find(
    (naam) => normaliseer(naam) === normaliseer(speler),
  );
  const groepId = sleutel ? state.leden?.[sleutel] : undefined;
  return groepId ? vindGroep(state, groepId) : undefined;
}

/** Alle spelers van één groep, in de volgorde waarin ze zijn toegevoegd. */
export function spelersVanGroep(state: GroepenState, id: string): string[] {
  return Object.entries(state.leden ?? {})
    .filter(([, groepId]) => groepId === id)
    .map(([naam]) => naam);
}

/** Zet de stand van precies één groep. */
export function zetGroepStand(
  state: GroepenState,
  id: string,
  punten: number,
): GroepenState {
  if (!vindGroep(state, id)) return state;
  if (!Number.isFinite(punten)) return state;
  const veilig = Math.round(punten);
  if (state.standen[id] === veilig) return state;
  return metRevisie(state, {
    standen: { ...state.standen, [id]: veilig },
  });
}

/** Telt punten op bij precies één groep. */
export function telGroepOp(
  state: GroepenState,
  id: string,
  punten: number,
): GroepenState {
  if (!vindGroep(state, id)) return state;
  if (!Number.isFinite(punten)) return state;
  return zetGroepStand(state, id, (state.standen[id] ?? 0) + Math.round(punten));
}

export function markeerPapier(
  state: GroepenState,
  id: string,
  opPapier: boolean,
): GroepenState {
  const groep = vindGroep(state, id);
  if (!groep || groep.opPapier === opPapier) return state;
  return metRevisie(state, {
    groepen: state.groepen.map((item) =>
      item.id === id ? { ...item, opPapier } : item,
    ),
  });
}

/** Voegt de papieren punten van één groep later samen en haalt de vlag weg. */
export function voegPapierSamen(
  state: GroepenState,
  id: string,
  punten: number,
): GroepenState {
  const groep = vindGroep(state, id);
  if (!groep || !Number.isFinite(punten)) return state;
  const veilig = Math.round(punten);
  return metRevisie(state, {
    groepen: state.groepen.map((item) =>
      item.id === id ? { ...item, opPapier: false } : item,
    ),
    standen: { ...state.standen, [id]: (state.standen[id] ?? 0) + veilig },
  });
}

/** De stand van hoog naar laag, met de plek erbij. */
export function groepenStand(state: GroepenState): GroepStandRegel[] {
  return [...state.groepen]
    .sort((a, b) => {
      const verschil = (state.standen[b.id] ?? 0) - (state.standen[a.id] ?? 0);
      return verschil !== 0 ? verschil : a.naam.localeCompare(b.naam, "nl");
    })
    .map((groep, index) => ({
      ...groep,
      punten: state.standen[groep.id] ?? 0,
      plek: index + 1,
    }));
}

export function koploper(state: GroepenState): GroepKoploper | undefined {
  const stand = groepenStand(state);
  const eerste = stand[0];
  if (!eerste) return undefined;
  return {
    ...eerste,
    gedeeld: stand.filter((regel) => regel.punten === eerste.punten).length > 1,
  };
}

export function kanaalVoorGroep(
  state: GroepenState,
  kanaal: string,
): Groep | undefined {
  const schoon = normaliseerKanaal(kanaal);
  return state.groepen.find((groep) => groep.kanaal === schoon);
}

/** Een korte tekst voor het logboek en de terugblik. */
export function schrijfGroepen(state: GroepenState): string {
  const stand = groepenStand(state);
  const regels = ["Groepen en kanalen", ""];
  for (const regel of stand) {
    const papier = regel.opPapier ? " · op papier" : "";
    const spelers = spelersVanGroep(state, regel.id);
    const wie = spelers.length > 0 ? ` · ${spelers.join(", ")}` : "";
    regels.push(
      `${regel.plek}. ${regel.naam} · kanaal ${regel.kanaal} · ${regel.punten} punten${wie}${papier}`,
    );
  }
  return `${regels.join("\n")}\n`;
}
