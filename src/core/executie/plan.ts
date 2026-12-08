/**
 * Wie valt af en in welke volgorde komt iedereen langs? Alles is een pure
 * functie van de ranglijst en de configuratie. De mol valt nooit af, een
 * gedeelde stand vraagt om een keuze en een tiebreak is altijd expliciet.
 */
import type { TestUitslag } from "../test";
import type { ExecutieDefinitie, ExecutiePlan, ExecutieRij } from "./types";

export interface ExecutiePlanOpties {
  mol?: string;
  /** Spelers die deze ronde veilig zijn, bijvoorbeeld met een vrijstelling. */
  veilig?: string[];
  /** Keuze van de spelleider bij een gedeelde stand of een zwarte vrijstelling. */
  gekozen?: string[];
  /** Een doelwit dat vaststaat, bijvoorbeeld door een zwarte vrijstelling. */
  gedwongenAfvaller?: string;
  /** Volgorde zoals de spelleider hem intypte bij `Volgorde => Handmatig`. */
  handmatigeVolgorde?: string[];
  /** Seed voor een willekeurige volgorde. Dezelfde seed geeft dezelfde volgorde. */
  seed?: number;
}

const STANDAARD_SEED = 1;

function naamVergelijk(a: string, b: string): number {
  return a.localeCompare(b, "nl");
}

/** Rang 1 is de beste. De slechtste kandidaten staan vooraan. */
function slechtsteEerst(rijen: readonly ExecutieRij[]): ExecutieRij[] {
  return [...rijen].sort(
    (a, b) => b.rang - a.rang || naamVergelijk(a.speler, b.speler),
  );
}

function schud<T>(lijst: readonly T[], seed: number): T[] {
  const items = [...lijst];
  let staat = (Math.floor(seed) || STANDAARD_SEED) >>> 0;
  for (let index = items.length - 1; index > 0; index -= 1) {
    staat = (staat * 1664525 + 1013904223) >>> 0;
    const plek = staat % (index + 1);
    const tijdelijk = items[index]!;
    items[index] = items[plek]!;
    items[plek] = tijdelijk;
  }
  return items;
}

/** Alleen een groepsvrijstelling vraagt om teams uit de sessie. */
export function vrijstellingMogelijk(
  definitie: ExecutieDefinitie,
  heeftTeams: boolean,
): boolean {
  return definitie.vrijstelling !== "groep" || heeftTeams;
}

export function rijenVanUitslag(uitslag: TestUitslag): ExecutieRij[] {
  return uitslag.regels.map((regel) => ({
    speler: regel.speler,
    rang: regel.rang,
    score: regel.score,
    tijd: regel.tijd,
    fout: regel.fout,
  }));
}

function volgordeVoor(
  definitie: ExecutieDefinitie,
  rijen: readonly ExecutieRij[],
  opties: ExecutiePlanOpties,
): string[] {
  const slechtste = slechtsteEerst(rijen).map((rij) => rij.speler);
  if (definitie.volgorde === "willekeurig") {
    return schud(slechtste, opties.seed ?? STANDAARD_SEED);
  }
  if (definitie.volgorde === "handmatig") {
    const gevraagd = (opties.handmatigeVolgorde ?? []).filter((naam) =>
      slechtste.includes(naam),
    );
    const uniek = [...new Set(gevraagd)];
    return [...uniek, ...slechtste.filter((naam) => !uniek.includes(naam))];
  }
  return slechtste;
}

interface AfvallersUitkomst {
  afvallers: string[];
  kandidaten: string[];
  gedeeld: boolean;
  waarschuwing?: string;
}

function kandidatenVoor(
  definitie: ExecutieDefinitie,
  rijen: readonly ExecutieRij[],
  opties: ExecutiePlanOpties,
): ExecutieRij[] {
  const veilig = opties.veilig ?? [];
  return slechtsteEerst(rijen).filter((rij) => {
    if (definitie.molRegel && opties.mol && rij.speler === opties.mol) {
      return false;
    }
    return !veilig.includes(rij.speler);
  });
}

function kiesUitTier(
  definitie: ExecutieDefinitie,
  tier: readonly ExecutieRij[],
  aantal: number,
): ExecutieRij[] {
  if (definitie.tieBreak === "snelste") {
    return [...tier]
      .sort(
        (a, b) =>
          (b.tijd ?? 0) - (a.tijd ?? 0) || naamVergelijk(a.speler, b.speler),
      )
      .slice(0, aantal);
  }
  return [...tier]
    .sort(
      (a, b) =>
        (b.fout ?? 0) - (a.fout ?? 0) || naamVergelijk(a.speler, b.speler),
    )
    .slice(0, aantal);
}

function bepaalAfvallers(
  definitie: ExecutieDefinitie,
  kandidaten: readonly ExecutieRij[],
  opties: ExecutiePlanOpties,
): AfvallersUitkomst {
  if (definitie.finale) {
    // In de finale valt niemand af. De presentator onthult alleen de mol.
    return { afvallers: [], kandidaten: [], gedeeld: false };
  }

  if (definitie.afvallers <= 0) {
    return { afvallers: [], kandidaten: [], gedeeld: false };
  }

  const namen = kandidaten.map((rij) => rij.speler);
  const gekozen = [...new Set(opties.gekozen ?? [])].filter((naam) =>
    namen.includes(naam),
  );

  if (
    opties.gedwongenAfvaller &&
    namen.includes(opties.gedwongenAfvaller)
  ) {
    return {
      afvallers: [opties.gedwongenAfvaller].slice(0, definitie.afvallers),
      kandidaten: namen,
      gedeeld: false,
    };
  }

  if (definitie.vrijstelling === "zwart") {
    // De eigenaar van de zwarte vrijstelling kiest wie afvalt.
    const gekozenAfvallers = gekozen.slice(0, definitie.afvallers);
    return {
      afvallers: gekozenAfvallers,
      kandidaten: namen,
      gedeeld: gekozenAfvallers.length === 0,
    };
  }

  if (definitie.bron === "handmatig") {
    // Zonder test bepaalt de spelleider zelf. Niemand kiezen mag ook.
    return {
      afvallers: gekozen.slice(0, definitie.afvallers),
      kandidaten: [],
      gedeeld: false,
    };
  }

  const afvallers: string[] = [];
  const perRang = new Map<number, ExecutieRij[]>();
  for (const rij of kandidaten) {
    const groep = perRang.get(rij.rang) ?? [];
    groep.push(rij);
    perRang.set(rij.rang, groep);
  }
  const rangen = [...perRang.keys()].sort((a, b) => b - a);

  for (const rang of rangen) {
    const nodig = definitie.afvallers - afvallers.length;
    if (nodig <= 0) break;
    const tier = perRang.get(rang) ?? [];
    if (tier.length === 0) continue;

    if (tier.length <= nodig) {
      afvallers.push(...tier.map((rij) => rij.speler));
      continue;
    }

    const gekozenInTier = gekozen.filter((naam) =>
      tier.some((rij) => rij.speler === naam),
    );
    if (definitie.tieBreak === "spelleider" && gekozenInTier.length === 0) {
      return {
        afvallers,
        kandidaten: tier.map((rij) => rij.speler),
        gedeeld: true,
      };
    }

    const winnaars =
      definitie.tieBreak === "spelleider"
        ? gekozenInTier.slice(0, nodig)
        : kiesUitTier(definitie, tier, nodig).map((rij) => rij.speler);
    afvallers.push(...winnaars);
    return {
      afvallers,
      kandidaten: tier.map((rij) => rij.speler),
      gedeeld: false,
    };
  }

  if (afvallers.length < definitie.afvallers) {
    return {
      afvallers,
      kandidaten: [],
      gedeeld: false,
      waarschuwing: "Er zijn minder kandidaten dan afvallers. Iedereen die kan, valt af.",
    };
  }

  return { afvallers, kandidaten: [], gedeeld: false };
}

/**
 * Het volledige plan voor één executie: de volgorde, de afvallers en de
 * kandidaten die nog een keuze vragen.
 */
export function bepaalExecutiePlan(
  definitie: ExecutieDefinitie,
  rijen: readonly ExecutieRij[],
  opties: ExecutiePlanOpties = {},
): ExecutiePlan {
  const kandidatenRijen = kandidatenVoor(definitie, rijen, opties);
  const uitkomst = bepaalAfvallers(definitie, kandidatenRijen, opties);
  return {
    volgorde: volgordeVoor(definitie, rijen, opties),
    afvallers: uitkomst.afvallers,
    kandidaten: uitkomst.kandidaten,
    gedeeld: uitkomst.gedeeld,
    vrijstelling: definitie.vrijstelling,
    ...(opties.mol ? { mol: opties.mol } : {}),
    ...(uitkomst.waarschuwing ? { waarschuwing: uitkomst.waarschuwing } : {}),
  };
}
