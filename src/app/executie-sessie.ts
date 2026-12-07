/**
 * De ceremonie hoort bij de sessie. Zo komt de spelleider na een herlaad terug
 * op dezelfde stap, staat de uitslag in het sessielog en gaat de export mee
 * met het gewone sessiebestand.
 */
import type { WidmSessieBestand } from "../core/formaten/sessie";
import {
  executiesUitPakket,
  isExecutieSessie,
  maakExecutieState,
  type ExecutieDefinitie,
  type ExecutiePlan,
  type ExecutieSessie,
  type ExecutieState,
  type ExecutieStap,
} from "../core/executie";
import { parseWidm } from "../core/widm";

const EXECUTIE_SLEUTEL = "executie";

/** Alle executies uit het pakket dat in de sessie bewaard is. */
export function executiesVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): ExecutieDefinitie[] {
  if (!sessie) return [];
  try {
    return executiesUitPakket(parseWidm(sessie.pakket.tekst).pakket);
  } catch {
    return [];
  }
}

export function executieSessieVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): ExecutieSessie | undefined {
  const waarde = sessie?.extra[EXECUTIE_SLEUTEL];
  return isExecutieSessie(waarde) ? waarde : undefined;
}

function metExecutie(
  sessie: WidmSessieBestand,
  executie: ExecutieSessie,
): WidmSessieBestand {
  return {
    ...sessie,
    extra: { ...sessie.extra, [EXECUTIE_SLEUTEL]: executie },
    bijgewerkt: new Date().toISOString(),
  };
}

function logRegel(sessie: WidmSessieBestand, regel: string): WidmSessieBestand {
  return {
    ...sessie,
    log: [...sessie.log, { tijd: new Date().toISOString(), regel }],
  };
}

function afvallerTekst(afvallers: readonly string[]): string {
  if (afvallers.length === 0) return "geen afvaller";
  if (afvallers.length === 1) return afvallers[0]!;
  return `${afvallers.slice(0, -1).join(", ")} en ${afvallers.at(-1)!}`;
}

export function startExecutieSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  plan: ExecutiePlan,
): WidmSessieBestand {
  const definitie = executiesVanSessie(sessie).find(
    (executie) => executie.toolId === toolId,
  );
  if (!definitie) return sessie;
  const state = maakExecutieState(plan, Date.now());
  const gestart = metExecutie(sessie, { versie: 1, toolId, state });
  return logRegel(
    gestart,
    `Executie "${definitie.naam}" gestart met ${afvallerTekst(plan.afvallers)} als afvaller.`,
  );
}

export function bewaarExecutieState(
  sessie: WidmSessieBestand,
  state: ExecutieState,
): WidmSessieBestand {
  const huidig = executieSessieVanSessie(sessie);
  if (!huidig) return sessie;
  return metExecutie(sessie, { ...huidig, state });
}

/**
 * De presentator rondt de ceremonie af. De uitslag komt in het log en blijft
 * in de sessie staan, zodat de export altijd dezelfde waarheid heeft.
 */
export function rondExecutieAf(
  sessie: WidmSessieBestand,
): WidmSessieBestand {
  const huidig = executieSessieVanSessie(sessie);
  if (!huidig) return sessie;
  const naam =
    executiesVanSessie(sessie).find(
      (executie) => executie.toolId === huidig.toolId,
    )?.naam ?? "Executie";
  const state: ExecutieState =
    huidig.state.stap === "terugblik"
      ? huidig.state
      : { ...huidig.state, stap: "terugblik" as ExecutieStap };
  return logRegel(
    metExecutie(sessie, { ...huidig, state }),
    `Executie "${naam}" afgerond. Afvaller: ${afvallerTekst(state.afvallers)}.`,
  );
}

export function stopExecutieSessie(
  sessie: WidmSessieBestand,
): WidmSessieBestand {
  const huidig = executieSessieVanSessie(sessie);
  if (!huidig) return sessie;
  const { [EXECUTIE_SLEUTEL]: _executie, ...rest } = sessie.extra;
  const gestopt = logRegel(
    { ...sessie, extra: rest, bijgewerkt: new Date().toISOString() },
    `Executie "${huidig.state.molOnthuld ? "met onthulde mol" : "zonder onthulling"}" gestopt. Afvaller: ${afvallerTekst(huidig.state.afvallers)}.`,
  );
  return gestopt;
}

export interface ExecutieSamenvatting {
  naam: string;
  stap: ExecutieStap;
  afvallers: string[];
  terugkomers: string[];
  overgebleven: string[];
  molOnthuld: boolean;
}

/** Het overzicht voor de terugblik en voor de export. */
export function executieSamenvatting(
  sessie: WidmSessieBestand,
): ExecutieSamenvatting | undefined {
  const huidig = executieSessieVanSessie(sessie);
  if (!huidig) return undefined;
  const naam =
    executiesVanSessie(sessie).find(
      (executie) => executie.toolId === huidig.toolId,
    )?.naam ?? "Executie";
  const afvallers = [...huidig.state.afvallers];
  return {
    naam,
    stap: huidig.state.stap,
    afvallers,
    terugkomers: [...huidig.state.terugkomers],
    overgebleven: sessie.spelers
      .map((speler) => speler.naam)
      .filter((speler) => !afvallers.includes(speler)),
    molOnthuld: huidig.state.molOnthuld,
  };
}
