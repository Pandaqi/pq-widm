/**
 * De molkern. Alles is een pure functie van de definitie en de staat. De host
 * bewaart de codes, de molpost, de hints, de geheimen en het grootboek. Een
 * speler krijgt alleen zijn eigen projectie.
 */
import type { WidmRolBestand } from "../../formaten/rol";
import { normaliseer } from "../../widm/normaliseer";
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
} from "../types";

export const ROLCODE_ALFABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const ROLCODE_LENGTE = 6;
export const MAX_MOLPOST_TEKENS = 500;
export const MAX_MOLPOST_ANTWOORD = 1000;

export function metRevisie(
  state: MolState,
  wijziging: Partial<MolState>,
): MolState {
  return { ...state, ...wijziging, revisie: state.revisie + 1 };
}

export function schoneTekst(tekst: string): string {
  return tekst
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim();
}

export function canoniekeSpeler(state: MolState, naam: string): string | undefined {
  return state.spelers.find(
    (speler) => normaliseer(speler) === normaliseer(naam),
  );
}

export function isIedereen(voor: string): boolean {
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
  /** De opdracht waarvoor de molpostlimiet meteen telt. */
  opdracht?: string;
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
    opdracht: opties.opdracht?.trim() || "algemeen",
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

