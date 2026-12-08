/**
 * De molkern. Alles is een pure functie van de definitie en de staat. De host
 * bewaart de codes, de molpost, de hints, de geheimen en het grootboek. Een
 * speler krijgt alleen zijn eigen projectie.
 */
import type { WidmRolBestand } from "../formaten/rol";
import { normaliseer } from "../widm/normaliseer";
import type {
  MolDefinitie,
  MolGeheimStand,
  MolGeheimStatus,
  MolHintStand,
  MolProjectie,
  MolProjectieHint,
  MolRol,
  MolRolcheck,
  MolRolcode,
  MolState,
  MolTeller,
  MolTellerSoort,
  MolUitkomst,
} from "./types";

export const ROLCODE_ALFABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const ROLCODE_LENGTE = 6;
export const MAX_MOLPOST_TEKENS = 500;
export const MAX_MOLPOST_ANTWOORD = 1000;

function metRevisie(
  state: MolState,
  wijziging: Partial<MolState>,
): MolState {
  return { ...state, ...wijziging, revisie: state.revisie + 1 };
}

function schoneTekst(tekst: string): string {
  return tekst
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim();
}

function canoniekeSpeler(state: MolState, naam: string): string | undefined {
  return state.spelers.find(
    (speler) => normaliseer(speler) === normaliseer(naam),
  );
}

function isIedereen(voor: string): boolean {
  return !voor.trim() || normaliseer(voor) === "iedereen";
}

/** Normaliseert een code voor het vergelijken: hoofdletters, geen spaties. */
export function normaliseerRolcode(code: string): string {
  return String(code ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

function hash(tekst: string): number {
  let waarde = 2166136261;
  for (let index = 0; index < tekst.length; index += 1) {
    waarde ^= tekst.charCodeAt(index);
    waarde = Math.imul(waarde, 16777619);
  }
  return waarde >>> 0;
}

function codeUitZaad(zaad: number): string {
  let x = zaad || 1;
  let code = "";
  for (let index = 0; index < ROLCODE_LENGTE; index += 1) {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    code += ROLCODE_ALFABET[(x >>> 0) % ROLCODE_ALFABET.length];
  }
  return code;
}

/**
 * Leidt codes af uit sessie, speler en een lokaal zout. Nooit alleen uit de
 * naam, zodat twee avonden met dezelfde spelers andere codes geven.
 */
export function maakRolcodes(
  sessieId: string,
  spelers: readonly string[],
  salt: string,
  aantal = 1,
  nu = Date.now(),
): MolRolcode[] {
  const gebruikt = new Set<string>();
  const codes: MolRolcode[] = [];
  const perSpeler = Math.max(1, Math.floor(aantal));
  for (const speler of spelers) {
    for (let kaart = 0; kaart < perSpeler; kaart += 1) {
      let code = "";
      for (let poging = 0; poging < 1000; poging += 1) {
        const kandidaat = codeUitZaad(
          hash(
            `${sessieId}|${normaliseer(speler)}|${salt}|${kaart}|${poging}`,
          ),
        );
        if (!gebruikt.has(kandidaat)) {
          code = kandidaat;
          break;
        }
      }
      if (!code) continue;
      gebruikt.add(code);
      codes.push({ code, speler, sinds: nu });
    }
  }
  return codes;
}

function maakSalt(): string {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi?.randomUUID) return cryptoApi.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export interface MolStateOpties {
  sessieId: string;
  spelers: readonly string[];
  mol?: string;
  salt?: string;
  nu?: number;
}

export function maakMolState(
  definitie: MolDefinitie,
  opties: MolStateOpties,
): MolState {
  const nu = opties.nu ?? Date.now();
  const salt = opties.salt ?? maakSalt();
  const spelers = opties.spelers
    .map((naam) => naam.trim())
    .filter(Boolean);
  const mol =
    spelers.find(
      (speler) =>
        opties.mol !== undefined &&
        normaliseer(speler) === normaliseer(opties.mol),
    ) ?? null;

  const hintStanden: Record<string, MolHintStand> = {};
  for (const hint of definitie.hintLijst) {
    hintStanden[hint.id] = {
      voor: hint.voor,
      vrijgegevenOp: null,
      overgeslagen: false,
      overgeslagenOp: null,
      betaler: null,
    };
  }

  const geheimStanden: Record<string, MolGeheimStand> = {};
  for (const geheim of definitie.geheimen) {
    geheimStanden[geheim.id] = {
      id: geheim.id,
      voor: geheim.voor,
      status: "open",
      gemeld: false,
      gemeldOp: null,
      onthuldOp: geheim.onthul === "bijstart" ? nu : null,
    };
  }

  return {
    versie: 1,
    toolId: definitie.toolId,
    sessieId: opties.sessieId,
    mol,
    spelers,
    salt,
    gestartOp: nu,
    codes: maakRolcodes(
      opties.sessieId,
      spelers,
      salt,
      Math.max(1, definitie.codes),
      nu,
    ),
    vragen: [],
    hintStanden,
    geheimStanden,
    grootboek: [],
    opdracht: "algemeen",
    revisie: 0,
  };
}

/** Een nieuwe set codes. De oude codes vervallen meteen. */
export function vernieuwRolcodes(
  state: MolState,
  salt: string,
  aantal = 1,
  nu = Date.now(),
): MolState {
  return metRevisie(state, {
    salt,
    codes: maakRolcodes(state.sessieId, state.spelers, salt, aantal, nu),
  });
}

/**
 * Controleert een code. Een fout noemt nooit een naam of de juiste code.
 * De optionele sessie-id vangt een code van een andere avond af.
 */
export function controleerRolcode(
  state: MolState,
  code: string,
  verwachteSessie?: string,
): MolRolcheck {
  if (verwachteSessie !== undefined && verwachteSessie !== state.sessieId) {
    return {
      ok: false,
      code: "sessie",
      bericht: "Deze code hoort bij een andere sessie.",
    };
  }
  const schoon = normaliseerRolcode(code);
  if (!schoon) {
    return {
      ok: false,
      code: "verkeerd",
      bericht: "Deze code hoort niet bij een speler.",
    };
  }
  const gevonden = state.codes.find((item) => item.code === schoon);
  if (!gevonden) {
    return {
      ok: false,
      code: "verkeerd",
      bericht: "Deze code hoort niet bij een speler.",
    };
  }
  return {
    ok: true,
    speler: gevonden.speler,
    rol: state.mol === gevonden.speler ? "mol" : "kandidaat",
  };
}

export function zetMolpostOpdracht(state: MolState, opdracht: string): MolState {
  const schoon = opdracht.trim() || "algemeen";
  if (schoon === state.opdracht) return state;
  return metRevisie(state, { opdracht: schoon });
}

/** Een speler stelt een vraag aan de molpost. De afzender blijft op de host. */
export function stelMolpostVraag(
  definitie: MolDefinitie,
  state: MolState,
  speler: string,
  tekst: string,
  nu = Date.now(),
  opdracht?: string,
): MolUitkomst {
  if (!definitie.molpost) {
    return { state, uitslag: "uit", bericht: "De molpost staat uit." };
  }
  const canoniek = canoniekeSpeler(state, speler);
  if (!canoniek) return { state, uitslag: "onbekend" };
  const schoon = schoneTekst(tekst);
  if (!schoon) return { state, uitslag: "leeg" };
  if ([...schoon].length > MAX_MOLPOST_TEKENS) {
    return { state, uitslag: "teLang" };
  }
  const doel = (opdracht ?? state.opdracht).trim() || "algemeen";
  const aantal = state.vragen.filter(
    (vraag) =>
      normaliseer(vraag.van) === normaliseer(canoniek) &&
      vraag.opdracht === doel,
  ).length;
  if (definitie.molpostLimiet > 0 && aantal >= definitie.molpostLimiet) {
    return {
      state,
      uitslag: "maximum",
      bericht: `Je hebt voor deze opdracht al ${definitie.molpostLimiet} vragen gesteld.`,
    };
  }
  return {
    state: metRevisie(state, {
      vragen: [
        ...state.vragen,
        {
          id: `vraag-${nu.toString(36)}-${state.revisie + 1}`,
          van: canoniek,
          opdracht: doel,
          tekst: schoon,
          tijd: nu,
          antwoord: null,
        },
      ],
    }),
    uitslag: "ok",
  };
}

export function beantwoordMolpostVraag(
  state: MolState,
  vraagId: string,
  tekst: string,
  nu = Date.now(),
  door: "mol" | "spelleider" = "spelleider",
): MolUitkomst {
  const index = state.vragen.findIndex((vraag) => vraag.id === vraagId);
  if (index < 0) return { state, uitslag: "onbekend" };
  const vraag = state.vragen[index]!;
  if (vraag.antwoord) {
    return { state, uitslag: "alBeantwoord" };
  }
  const schoon = schoneTekst(tekst);
  if (!schoon) return { state, uitslag: "leeg" };
  if ([...schoon].length > MAX_MOLPOST_ANTWOORD) {
    return { state, uitslag: "teLang" };
  }
  const vragen = [...state.vragen];
  vragen[index] = {
    ...vraag,
    antwoord: { tekst: schoon, tijd: nu, door },
  };
  return { state: metRevisie(state, { vragen }), uitslag: "ok" };
}

export function verwijderMolpostVraag(
  state: MolState,
  vraagId: string,
): MolState {
  if (!state.vragen.some((vraag) => vraag.id === vraagId)) return state;
  return metRevisie(state, {
    vragen: state.vragen.filter((vraag) => vraag.id !== vraagId),
  });
}

function hintVanState(
  state: MolState,
  hintId: string,
): { stand: MolHintStand; index: number } | null {
  const stand = state.hintStanden[hintId];
  if (!stand) return null;
  return { stand, index: 0 };
}

/** Een gratis automatische hint komt vrij zodra zijn tijd verstreken is. */
export function automatischeHints(
  definitie: MolDefinitie,
  state: MolState,
  nu = Date.now(),
): MolState {
  if (!definitie.hints) return state;
  let gewijzigd = false;
  const hintStanden = { ...state.hintStanden };
  for (const hint of definitie.hintLijst) {
    if (hint.onthul !== "automatisch" || hint.naMs === null) continue;
    if (hint.kosten > 0) continue;
    const stand = hintStanden[hint.id];
    if (!stand || stand.vrijgegevenOp !== null || stand.overgeslagen) continue;
    if (nu < state.gestartOp + hint.naMs) continue;
    hintStanden[hint.id] = {
      ...stand,
      vrijgegevenOp: state.gestartOp + hint.naMs,
    };
    gewijzigd = true;
  }
  return gewijzigd ? metRevisie(state, { hintStanden }) : state;
}

export function jokerBeschikbaar(
  state: MolState,
  speler: string,
  kosten: number,
): boolean {
  return molTeller(state, speler).jokers >= Math.max(0, kosten);
}

export interface MolHintBetaling {
  nodig: number;
  betaler: string | null;
  heeft: number;
  kan: boolean;
  uitleg: string;
}

/**
 * Legt uit of een betaalde hint kan vrijkomen. De host ziet hiermee waarom
 * een hint wacht, zonder de hint zelf al te onthullen.
 */
export function hintBetaling(
  definitie: MolDefinitie,
  state: MolState,
  hintId: string,
  betaler?: string,
): MolHintBetaling {
  const hint = definitie.hintLijst.find((item) => item.id === hintId);
  if (!hint || hint.kosten <= 0) {
    return { nodig: 0, betaler: null, heeft: 0, kan: true, uitleg: "" };
  }
  const ontvangers = isIedereen(hint.voor)
    ? [...state.spelers]
    : [canoniekeSpeler(state, hint.voor)].filter(
        (naam): naam is string => Boolean(naam),
      );
  const gekozen =
    ontvangers.length === 1
      ? ontvangers[0]
      : betaler
        ? ontvangers.find(
            (naam) => normaliseer(naam) === normaliseer(betaler),
          )
        : undefined;
  if (!gekozen) {
    return {
      nodig: hint.kosten,
      betaler: null,
      heeft: 0,
      kan: false,
      uitleg: "Kies wie de joker voor deze hint betaalt.",
    };
  }
  const heeft = molTeller(state, gekozen).jokers;
  const kan = heeft >= hint.kosten;
  return {
    nodig: hint.kosten,
    betaler: gekozen,
    heeft,
    kan,
    uitleg: kan
      ? ""
      : `${gekozen} heeft ${heeft} ${heeft === 1 ? "joker" : "jokers"}, nodig ${hint.kosten}.`,
  };
}

/**
 * Geeft een hint vrij. Een hint met kosten wordt alleen vrijgegeven als er
 * iemand betaalt. Bij één ontvanger is dat die speler, anders kiest de host.
 */
export function vrijGeefHint(
  definitie: MolDefinitie,
  state: MolState,
  hintId: string,
  nu = Date.now(),
  betaler?: string,
): MolUitkomst {
  if (!definitie.hints) {
    return { state, uitslag: "uit", bericht: "De hints staan uit." };
  }
  const hint = definitie.hintLijst.find((item) => item.id === hintId);
  const gevonden = hintVanState(state, hintId);
  if (!hint || !gevonden) return { state, uitslag: "onbekend" };
  if (gevonden.stand.vrijgegevenOp !== null) {
    return { state, uitslag: "alVrij" };
  }
  if (gevonden.stand.overgeslagen) {
    return { state, uitslag: "overgeslagen" };
  }

  const ontvangers = isIedereen(hint.voor)
    ? [...state.spelers]
    : [canoniekeSpeler(state, hint.voor)].filter(
        (naam): naam is string => Boolean(naam),
      );
  if (ontvangers.length === 0) {
    return {
      state,
      uitslag: "onbekend",
      bericht: `De speler "${hint.voor}" staat niet in deze sessie.`,
    };
  }

  let volgende = state;
  let betaaldDoor: string | null = null;
  if (hint.kosten > 0) {
    const gekozen = betaler
      ? ontvangers.find(
          (naam) => normaliseer(naam) === normaliseer(betaler),
        )
      : ontvangers.length === 1
        ? ontvangers[0]
        : undefined;
    if (!gekozen) {
      return {
        state,
        uitslag: "kosten",
        bericht: "Kies wie de joker voor deze hint betaalt.",
      };
    }
    if (!jokerBeschikbaar(state, gekozen, hint.kosten)) {
      return {
        state,
        uitslag: "kosten",
        bericht: `${gekozen} heeft niet genoeg jokers voor deze hint.`,
      };
    }
    volgende = pasMolTellerToe(
      state,
      gekozen,
      "joker",
      -hint.kosten,
      `Hint "${hint.tekst.slice(0, 60)}"`,
      nu,
    );
    betaaldDoor = gekozen;
  }

  const hintStanden = { ...volgende.hintStanden };
  hintStanden[hintId] = {
    ...hintStanden[hintId]!,
    vrijgegevenOp: nu,
    betaler: betaaldDoor,
  };
  return {
    state: metRevisie(volgende, { hintStanden }),
    uitslag: "ok",
  };
}

export function zetHintOvergeslagen(
  state: MolState,
  hintId: string,
  nu = Date.now(),
): MolState {
  const stand = state.hintStanden[hintId];
  if (!stand || stand.vrijgegevenOp !== null || stand.overgeslagen) {
    return state;
  }
  return metRevisie(state, {
    hintStanden: {
      ...state.hintStanden,
      [hintId]: { ...stand, overgeslagen: true, overgeslagenOp: nu },
    },
  });
}

export function onthulGeheim(
  state: MolState,
  geheimId: string,
  nu = Date.now(),
): MolState {
  const stand = state.geheimStanden[geheimId];
  if (!stand || stand.onthuldOp !== null) return state;
  return metRevisie(state, {
    geheimStanden: {
      ...state.geheimStanden,
      [geheimId]: { ...stand, onthuldOp: nu },
    },
  });
}

export function meldGeheim(
  state: MolState,
  speler: string,
  geheimId: string,
  nu = Date.now(),
): MolUitkomst {
  const canoniek = canoniekeSpeler(state, speler);
  if (!canoniek) return { state, uitslag: "onbekend" };
  const stand = state.geheimStanden[geheimId];
  if (!stand) return { state, uitslag: "onbekend" };
  if (normaliseer(stand.voor) !== normaliseer(canoniek)) {
    return { state, uitslag: "nietJouw" };
  }
  if (stand.onthuldOp === null) return { state, uitslag: "onbekend" };
  if (stand.gemeld || stand.status !== "open") {
    return { state, uitslag: "ok" };
  }
  return {
    state: metRevisie(state, {
      geheimStanden: {
        ...state.geheimStanden,
        [geheimId]: { ...stand, gemeld: true, gemeldOp: nu },
      },
    }),
    uitslag: "ok",
  };
}

export function zetGeheimStatus(
  state: MolState,
  geheimId: string,
  status: MolGeheimStatus,
  _nu = Date.now(),
): MolState {
  const stand = state.geheimStanden[geheimId];
  if (!stand || stand.status === status) return state;
  if (status !== "open" && status !== "geslaagd" && status !== "mislukt") {
    return state;
  }
  return metRevisie(state, {
    geheimStanden: {
      ...state.geheimStanden,
      [geheimId]: { ...stand, status },
    },
  });
}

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
  _definitie: MolDefinitie,
  state: MolState,
  speler: string,
): WidmRolBestand | undefined {
  const canoniek = canoniekeSpeler(state, speler);
  if (!canoniek) return undefined;
  return {
    versie: 1,
    sessieId: state.sessieId,
    speler: canoniek,
    rol: state.mol === canoniek ? "Mol" : "Kandidaat",
    hints: [],
    geheimen: [],
    extra: {},
  };
}

export function molRolVoorSpeler(state: MolState, speler: string): MolRol {
  return state.mol === speler ? "mol" : "kandidaat";
}
