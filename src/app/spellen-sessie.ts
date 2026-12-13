import type { WidmSessieBestand } from "../core/formaten/sessie";
import { parseWidm } from "../core/widm";
import { isTestAntwoordGoed } from "../core/test";
import { spellenDefinitieVanWaarden } from "../core/spellen/definitie";
import type { TestDefinitie, TestSessie } from "../core/test/types";
import {
  gebruikVrijstelling,
  isSpellenSessie,
  keerInzetUit,
  maakSpellenState,
  neemTestTroef,
  type SpellenDefinitie,
  type SpellenSessie,
  type SpellenState,
  type SpellenUitkomst,
  type VrijstellingSoort,
} from "../core/spellen";

const SPELLEN_SLEUTEL = "spellen";

export function spellenSessieVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): SpellenSessie | undefined {
  const waarde = sessie?.extra[SPELLEN_SLEUTEL];
  return isSpellenSessie(waarde) ? waarde : undefined;
}

/** Alle spellendelen die dezelfde stand delen. */
const SPELLEN_TYPES = new Set([
  "pot",
  "troeven",
  "afvallers",
  "veiling",
  "koffers",
  "bommen",
  "dilemma",
  "jury",
  "spellen",
]);

/** Alle M20-definities uit het pakket van de sessie. */
export function spellenDefinitiesVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): SpellenDefinitie[] {
  if (!sessie) return [];
  try {
    const pakket = parseWidm(sessie.pakket.tekst).pakket;
    const teams = [
      ...new Set(
        sessie.spelers
          .map((speler) => speler.team)
          .filter((team): team is string => Boolean(team)),
      ),
    ];
    const definities: SpellenDefinitie[] = [];
    for (const opdracht of pakket.opdrachten) {
      for (const tool of opdracht.tools) {
        if (!SPELLEN_TYPES.has(tool.type)) continue;
        definities.push(
          spellenDefinitieVanWaarden(tool.waarden, tool.records, {
            toolId: tool.id,
            naam: tool.naam,
            spelers: sessie.spelers.map((speler) => speler.naam),
            teams,
            afgevallen: spellenSessieVanSessie(sessie)?.state.afgevallen ?? [],
            testPunten: 1,
          }),
        );
      }
    }
    return definities;
  } catch {
    return [];
  }
}

function metSpellen(
  sessie: WidmSessieBestand,
  spellen: SpellenSessie,
): WidmSessieBestand {
  return {
    ...sessie,
    pot: spellen.state.pot,
    extra: { ...sessie.extra, [SPELLEN_SLEUTEL]: spellen },
    bijgewerkt: new Date().toISOString(),
  };
}

export function startSpellenSessie(
  sessie: WidmSessieBestand,
  definitie: SpellenDefinitie,
  nu = Date.now(),
): WidmSessieBestand {
  const bestaand = spellenSessieVanSessie(sessie);
  if (bestaand) return sessie;
  const state = maakSpellenState(definitie, {
    kas: 0,
    pot: Math.max(0, Math.trunc(sessie.pot || 0)),
    nu,
  });
  const spellen: SpellenSessie = {
    versie: 1,
    toolId: definitie.toolId,
    state,
  };
  return metSpellen(sessie, spellen);
}

export function bewaarSpellenState(
  sessie: WidmSessieBestand,
  state: SpellenState,
): WidmSessieBestand {
  const bestaand = spellenSessieVanSessie(sessie);
  if (!bestaand) return sessie;
  return metSpellen(sessie, { ...bestaand, state });
}

/**
 * Elke wijziging uit de pure kern gaat hier doorheen. De pot in de sessie
 * blijft gelijk aan de pot van de spellenstand en nieuwe logregels komen in
 * het sessielog. Zo is er één bron voor opslag, export en herstel.
 */
export function pasSpellenToe(
  sessie: WidmSessieBestand,
  uitkomst: SpellenUitkomst,
): WidmSessieBestand {
  const bestaand = spellenSessieVanSessie(sessie);
  if (!bestaand) return sessie;
  const oudeLog = bestaand.state.log.length;
  const bijgewerkt = metSpellen(sessie, { ...bestaand, state: uitkomst.state });
  const nieuw = uitkomst.state.log.slice(oudeLog);
  if (nieuw.length === 0) return bijgewerkt;
  return {
    ...bijgewerkt,
    log: [
      ...bijgewerkt.log,
      ...nieuw.map((regel) => ({
        tijd: new Date(regel.tijd).toISOString(),
        regel: regel.tekst,
      })),
    ],
  };
}

export function spellenDefinitieVanSessie(
  definities: readonly SpellenDefinitie[],
  sessie: SpellenSessie | undefined,
): SpellenDefinitie | undefined {
  if (!sessie) return definities[0];
  return definities.find((item) => item.toolId === sessie.toolId) ?? definities[0];
}

export interface SpellenTestBezit {
  jokers: number;
  pasvragen: number;
  verdubbelaars: number;
  geld: number;
  inzet: number;
}

/** Alleen het eigen bezit van één speler gaat naar zijn telefoon. */
export function spellenProjectieVoorSpeler(
  sessie: WidmSessieBestand,
  speler: string,
): SpellenTestBezit | undefined {
  const spellen = spellenSessieVanSessie(sessie);
  if (!spellen) return undefined;
  const bezit = spellen.state.bezit[speler];
  return {
    jokers: bezit?.jokers ?? 0,
    pasvragen: bezit?.pasvragen ?? 0,
    verdubbelaars: bezit?.verdubbelaars ?? 0,
    geld: bezit?.geld ?? 0,
    inzet: spellen.state.inzetBedrag,
  };
}

export interface SpellenTroefUitkomst {
  sessie: WidmSessieBestand;
  ok: boolean;
  bericht?: string;
}

/** De host boekt een testtroef pas af als het bezit echt aanwezig is. */
export function pasTestTroefToe(
  sessie: WidmSessieBestand,
  speler: string,
  soort: "joker" | "pasvraag" | "verdubbelaar" | "inzet",
  vraagId: string,
  nu = Date.now(),
): SpellenTroefUitkomst {
  const spellen = spellenSessieVanSessie(sessie);
  if (!spellen) return { sessie, ok: false, bericht: "Er loopt geen spellenstand." };
  const uitkomst = neemTestTroef(
    spellen.state,
    speler,
    soort,
    vraagId,
    "Test",
    nu,
  );
  if (!uitkomst.ok) {
    return { sessie, ok: false, bericht: uitkomst.bericht };
  }
  return { sessie: pasSpellenToe(sessie, uitkomst), ok: true };
}

/**
 * Rekent openstaande geldinzetten af met de definitieve antwoorden. Een
 * pasvraag, een leeg antwoord of een fout antwoord verliest de inzet.
 */
export function rekenSpellenInzettenAf(
  sessie: WidmSessieBestand,
  test: TestSessie,
  definitie: TestDefinitie,
): WidmSessieBestand {
  const spellen = spellenSessieVanSessie(sessie);
  if (!spellen) return sessie;
  let state = spellen.state;
  let gewijzigd = false;
  for (const inzet of [...state.inzetten]) {
    if (inzet.uitbetaald) continue;
    const vraag = definitie.vragen.find((item) => item.id === inzet.vraagId);
    const gegeven = test.antwoorden[inzet.speler]?.antwoorden[inzet.vraagId];
    const waarde = gegeven?.waarde?.trim() ?? "";
    const overgeslagen =
      gegeven?.troef === "pasvraag" || gegeven?.troef === "overslaan";
    const gewonnen = Boolean(
      vraag &&
        waarde &&
        !overgeslagen &&
        isTestAntwoordGoed(vraag, waarde),
    );
    const uitkomst = keerInzetUit(
      state,
      inzet.speler,
      inzet.vraagId,
      gewonnen,
      "Test",
      Date.parse(test.gestartOp) || Date.now(),
    );
    if (uitkomst.ok) {
      state = uitkomst.state;
      gewijzigd = true;
    }
  }
  if (!gewijzigd) return sessie;
  return pasSpellenToe(sessie, { state, ok: true });
}

/** De teamgenoten van een speler, voor een groepsvrijstelling. */
export function gebruikSpellenVrijstelling(
  sessie: WidmSessieBestand,
  speler: string,
  soort: VrijstellingSoort,
  doelwit?: string,
): SpellenUitkomst | undefined {
  const spellen = spellenSessieVanSessie(sessie);
  if (!spellen) return undefined;
  const uitkomst = gebruikVrijstelling(
    spellen.state,
    speler,
    soort,
    doelwit,
  );
  if (!uitkomst.ok || soort !== "groep") return uitkomst;
  const team = [speler, ...teamgenotenVanSessie(sessie, speler)];
  return {
    ...uitkomst,
    state: {
      ...uitkomst.state,
      veilig: [...new Set([...uitkomst.state.veilig, ...team])],
    },
  };
}

export function teamgenotenVanSessie(
  sessie: WidmSessieBestand,
  speler: string,
): string[] {
  const team = sessie.spelers.find((item) => item.naam === speler)?.team;
  if (!team) return [];
  return sessie.spelers
    .filter((item) => item.team === team && item.naam !== speler)
    .map((item) => item.naam);
}

/**
 * De spelers die bij de executie beschermd zijn. `state.veilig` bevat de
 * namen die al via een vrijstelling zijn beschermd. De groepsexpansie zelf
 * gebeurt op het moment van gebruik, zodat een oude groep niet blijft hangen.
 */
export function beschermdeSpelers(
  sessie: WidmSessieBestand,
  gekozen: readonly string[],
): string[] {
  const spellen = spellenSessieVanSessie(sessie);
  return [
    ...new Set([...gekozen, ...(spellen?.state.veilig ?? [])]),
  ];
}
