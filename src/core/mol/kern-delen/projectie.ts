import type { WidmRolBestand } from "../../formaten/rol";
import { normaliseer } from "../../widm/normaliseer";
import type {
  MolDefinitie,
  MolHintStand,
  MolProjectie,
  MolProjectieHint,
  MolRol,
  MolState,
  MolTeller,
  MolTellerSoort,
} from "../types";
import {
  canoniekeSpeler,
  isIedereen,
  metRevisie,
  schoneTekst,
} from "./basis";
export function molTeller(state: MolState, speler: string): MolTeller {
  const doel = normaliseer(speler);
  let jokers = 0;
  let vrijstellingen = 0;
  for (const regel of state.grootboek) {
    if (normaliseer(regel.speler) !== doel) continue;
    if (regel.soort === "joker") jokers += regel.aantal;
    else vrijstellingen += regel.aantal;
  }
  return {
    jokers: Math.max(0, jokers),
    vrijstellingen: Math.max(0, vrijstellingen),
  };
}

/** Elke mutatie wordt een regel. De teller is altijd de som van het grootboek. */
export function pasMolTellerToe(
  state: MolState,
  speler: string,
  soort: MolTellerSoort,
  aantal: number,
  reden: string,
  nu = Date.now(),
): MolState {
  const canoniek = canoniekeSpeler(state, speler);
  if (!canoniek) return state;
  const waarde = Math.trunc(aantal);
  if (!Number.isFinite(waarde) || waarde === 0) return state;
  const huidig = molTeller(state, canoniek);
  const voor = soort === "joker" ? huidig.jokers : huidig.vrijstellingen;
  const na = Math.max(0, voor + waarde);
  const echt = na - voor;
  if (echt === 0) return state;
  const regel = {
    id: `grootboek-${nu.toString(36)}-${state.revisie + 1}-${state.grootboek.length}`,
    speler: canoniek,
    soort,
    aantal: echt,
    reden: schoneTekst(reden) || "Zonder reden",
    tijd: nu,
  };
  return metRevisie(state, { grootboek: [...state.grootboek, regel] });
}

export interface MolProjectieOpties {
  nu?: number;
}

/**
 * Wat mag deze speler zien? Alleen zijn eigen rol, vragen, hints, geheimen en
 * jokers. De molnaam en de namen van andere spelers komen er nooit in.
 */
export function molProjectie(
  definitie: MolDefinitie,
  state: MolState,
  kijker: string,
  opties: MolProjectieOpties = {},
): MolProjectie | null {
  const speler = canoniekeSpeler(state, kijker);
  if (!speler) return null;
  const nu = opties.nu ?? Date.now();
  const rol: MolRol | null = definitie.rolcheck
    ? state.mol === speler
      ? "mol"
      : "kandidaat"
    : null;

  const eigenVragen = state.vragen.filter(
    (vraag) => normaliseer(vraag.van) === normaliseer(speler),
  );
  const vragenNog =
    definitie.molpost && definitie.molpostLimiet > 0
      ? Math.max(
          0,
          definitie.molpostLimiet -
            eigenVragen.filter((vraag) => vraag.opdracht === state.opdracht)
              .length,
        )
      : 0;

  const hints: MolProjectieHint[] = [];
  if (definitie.hints) {
    for (const hint of definitie.hintLijst) {
      const stand = state.hintStanden[hint.id];
      if (!stand || stand.overgeslagen) continue;
      if (!isIedereen(hint.voor) && normaliseer(hint.voor) !== normaliseer(speler)) {
        continue;
      }
      const vrijgegeven = stand.vrijgegevenOp !== null;
      const opTijd =
        hint.naMs !== null && nu >= state.gestartOp + hint.naMs;
      const beschikbaar = !vrijgegeven && opTijd && hint.kosten > 0;
      if (!vrijgegeven && !beschikbaar) continue;
      hints.push({
        id: hint.id,
        tekst: hint.tekst,
        kosten: hint.kosten,
        vrijgegeven,
        beschikbaar,
        tijd: stand.vrijgegevenOp,
      });
    }
  }

  const geheimen = [];
  for (const geheim of definitie.geheimen) {
    const stand = state.geheimStanden[geheim.id];
    if (!stand || stand.onthuldOp === null) continue;
    if (normaliseer(stand.voor) !== normaliseer(speler)) continue;
    geheimen.push({
      id: geheim.id,
      naam: geheim.naam,
      tekst: geheim.tekst,
      beloning: geheim.beloning,
      straf: geheim.straf,
      status: stand.status,
      gemeld: stand.gemeld,
    });
  }

  const teller = molTeller(state, speler);

  return {
    versie: 1,
    id: definitie.toolId,
    naam: definitie.naam,
    rolcheck: definitie.rolcheck,
    molpost: definitie.molpost,
    hulpmiddelen: definitie.hulpmiddelen,
    rol,
    ...(rol === "mol" && definitie.molinfo
      ? { molinfo: definitie.molinfo }
      : {}),
    opdracht: state.opdracht,
    vragen: eigenVragen.map((vraag) => ({
      id: vraag.id,
      tekst: vraag.tekst,
      tijd: vraag.tijd,
      antwoord: vraag.antwoord?.tekst ?? null,
      antwoordTijd: vraag.antwoord?.tijd ?? null,
    })),
    vragenNog,
    hints,
    geheimen,
    jokers: teller.jokers,
    vrijstellingen: teller.vrijstellingen,
    revisie: state.revisie,
  };
}

/** Een persoonlijk rolbestand voor één speler. Zonder code en zonder hints. */
export function rolBestandVoorSpeler(
  definitie: MolDefinitie,
  state: MolState,
  speler: string,
): WidmRolBestand | undefined {
  const canoniek = canoniekeSpeler(state, speler);
  if (!canoniek) return undefined;
  const rol = state.mol === canoniek ? "Mol" : "Kandidaat";
  return {
    versie: 1,
    sessieId: state.sessieId,
    speler: canoniek,
    rol,
    hints: [],
    geheimen: [],
    extra: rol === "Mol" && definitie.molinfo
      ? { molinfo: definitie.molinfo }
      : {},
  };
}

export function molRolVoorSpeler(state: MolState, speler: string): MolRol {
  return state.mol === speler ? "mol" : "kandidaat";
}
