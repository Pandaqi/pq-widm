/**
 * De mol hoort bij de sessie. De host bewaart de codes, de molpost, de hints,
 * de geheimen en het grootboek. Een speler krijgt alleen zijn eigen rol en zijn
 * eigen geheimen. Stoppen haalt de codes en de stand uit de sessie.
 */
import { bestandsnaamVoor } from "../core/bestandsnamen";
import type { WidmSessieBestand } from "../core/formaten/sessie";
import { serialiseerRolBestand } from "../core/formaten";
import {
  automatischeHints,
  beantwoordMolpostVraag,
  controleerRolcode,
  isMolSessie,
  maakMolState,
  meldGeheim,
  molPrintHtml,
  molProjectie,
  molTeller,
  mollenUitPakket,
  onthulGeheim,
  pasMolTellerToe,
  rolBestandVoorSpeler,
  stelMolpostVraag,
  vernieuwRolcodes,
  verwijderMolpostVraag,
  vrijGeefHint,
  zetGeheimStatus,
  zetHintOvergeslagen,
  zetMolpostOpdracht,
  type MolDefinitie,
  type MolGeheimStatus,
  type MolProjectie,
  type MolRol,
  type MolSessie,
  type MolState,
  type MolTellerSoort,
  type MolUitslag,
} from "../core/mol";
import { normaliseer } from "../core/widm/normaliseer";
import { parseWidm } from "../core/widm";
import { testSessieVanSessie } from "./test-sessie";

const MOL_SLEUTEL = "molSessie";

function maakSalt(): string {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi?.randomUUID) return cryptoApi.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Alle molblokken uit het pakket dat in de sessie bewaard is. */
export function molDefinitiesVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): MolDefinitie[] {
  if (!sessie) return [];
  try {
    return mollenUitPakket(parseWidm(sessie.pakket.tekst).pakket);
  } catch {
    return [];
  }
}

export function molSessieVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): MolSessie | undefined {
  const waarde = sessie?.extra[MOL_SLEUTEL];
  return isMolSessie(waarde) ? waarde : undefined;
}

function logRegel(
  sessie: WidmSessieBestand,
  regel: string,
  nu = Date.now(),
): WidmSessieBestand {
  return {
    ...sessie,
    log: [...sessie.log, { tijd: new Date(nu).toISOString(), regel }],
  };
}

function metMol(
  sessie: WidmSessieBestand,
  mol: MolSessie,
): WidmSessieBestand {
  return {
    ...sessie,
    extra: { ...sessie.extra, [MOL_SLEUTEL]: mol },
    bijgewerkt: new Date().toISOString(),
  };
}

function metState(
  sessie: WidmSessieBestand,
  mol: MolSessie,
  state: MolState,
): WidmSessieBestand {
  if (state === mol.state) return sessie;
  return metMol(sessie, { ...mol, state });
}

function definitieVoor(
  sessie: WidmSessieBestand,
  mol: MolSessie,
): MolDefinitie | undefined {
  return molDefinitiesVanSessie(sessie).find(
    (item) => item.toolId === mol.toolId,
  );
}

function canoniekeSpeler(
  sessie: WidmSessieBestand,
  speler: string,
): string | undefined {
  return sessie.spelers.find(
    (item) => normaliseer(item.naam) === normaliseer(speler),
  )?.naam;
}

export function startMolSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  nu = Date.now(),
  salt = maakSalt(),
): WidmSessieBestand {
  const definitie = molDefinitiesVanSessie(sessie).find(
    (mol) => mol.toolId === toolId,
  );
  if (!definitie) return sessie;
  const state = maakMolState(definitie, {
    sessieId: sessie.id,
    spelers: sessie.spelers.map((speler) => speler.naam),
    mol: sessie.mol,
    salt,
    nu,
    opdracht: molOpdrachtenVanSessie(sessie)[0],
  });
  const gestart = metMol(sessie, { versie: 1, toolId, state });
  return logRegel(gestart, `Mol "${definitie.naam}" gestart.`);
}

export function stopMolSessie(sessie: WidmSessieBestand): WidmSessieBestand {
  const mol = molSessieVanSessie(sessie);
  if (!mol) return sessie;
  const naam = definitieVoor(sessie, mol)?.naam ?? "Mol";
  const { [MOL_SLEUTEL]: _mol, ...rest } = sessie.extra;
  return logRegel(
    {
      ...sessie,
      extra: rest,
      bijgewerkt: new Date().toISOString(),
    },
    `Mol "${naam}" gestopt. De codes en geheimen zijn uit de sessie verwijderd.`,
  );
}

export interface MolRolcheckSessie {
  ok: boolean;
  rol?: MolRol;
  code?: "verkeerd" | "sessie" | "uit";
  bericht?: string;
}

/**
 * De rolcheck voor één code. Het antwoord bevat nooit een naam, ook niet bij
 * een fout. Zo kan een verkeerde code niets verraden.
 */
export function molRolcheckSessie(
  sessie: WidmSessieBestand,
  code: string,
): MolRolcheckSessie {
  const mol = molSessieVanSessie(sessie);
  if (!mol) {
    return {
      ok: false,
      code: "uit",
      bericht: "De rolcheck staat niet open.",
    };
  }
  const uitslag = controleerRolcode(mol.state, code, sessie.id);
  if (!uitslag.ok) {
    return {
      ok: false,
      code: uitslag.code ?? "verkeerd",
      bericht: uitslag.bericht,
    };
  }
  return { ok: true, rol: uitslag.rol };
}

export function vernieuwMolCodesSessie(
  sessie: WidmSessieBestand,
  nu = Date.now(),
  salt = maakSalt(),
): WidmSessieBestand {
  const mol = molSessieVanSessie(sessie);
  if (!mol) return sessie;
  const definitie = definitieVoor(sessie, mol);
  if (!definitie) return sessie;
  const state = vernieuwRolcodes(
    mol.state,
    salt,
    Math.max(1, definitie.codes),
    nu,
  );
  return logRegel(
    metMol(sessie, { ...mol, state }),
    "Nieuwe rolcodes gemaakt. De oude codes vervallen.",
  );
}

/** Laat verlopen gratis hints automatisch vrijkomen. */
export function molAutomatischSessie(
  sessie: WidmSessieBestand,
  nu = Date.now(),
): WidmSessieBestand {
  const mol = molSessieVanSessie(sessie);
  if (!mol) return sessie;
  const definitie = definitieVoor(sessie, mol);
  if (!definitie) return sessie;
  const state = automatischeHints(definitie, mol.state, nu);
  return metState(sessie, mol, state);
}

export interface MolpostUitkomst {
  sessie: WidmSessieBestand;
  uitslag: MolUitslag;
  bericht?: string;
}

/** Een speler stelt een vraag. Een fout laat de sessie ongemoeid. */
export function molPostSessie(
  sessie: WidmSessieBestand,
  speler: string,
  tekst: string,
  nu = Date.now(),
): MolpostUitkomst {
  const mol = molSessieVanSessie(sessie);
  const canoniek = canoniekeSpeler(sessie, speler);
  const definitie = mol ? definitieVoor(sessie, mol) : undefined;
  if (!mol || !canoniek || !definitie) {
    return { sessie, uitslag: "onbekend" };
  }
  const uitkomst = stelMolpostVraag(
    definitie,
    mol.state,
    canoniek,
    tekst,
    nu,
  );
  if (uitkomst.uitslag !== "ok") {
    return {
      sessie,
      uitslag: uitkomst.uitslag,
      ...(uitkomst.bericht ? { bericht: uitkomst.bericht } : {}),
    };
  }
  return {
    sessie: metState(sessie, mol, uitkomst.state),
    uitslag: "ok",
  };
}

/** Korte alias voor de speleractie in de app. */
export function molpostVraagSessie(
  sessie: WidmSessieBestand,
  speler: string,
  tekst: string,
  nu = Date.now(),
): WidmSessieBestand {
  return molPostSessie(sessie, speler, tekst, nu).sessie;
}

export function molpostAntwoordSessie(
  sessie: WidmSessieBestand,
  vraagId: string,
  tekst: string,
  nu = Date.now(),
  door: "mol" | "spelleider" = "spelleider",
): WidmSessieBestand {
  const mol = molSessieVanSessie(sessie);
  if (!mol) return sessie;
  const uitkomst = beantwoordMolpostVraag(mol.state, vraagId, tekst, nu, door);
  if (uitkomst.uitslag !== "ok") return sessie;
  return logRegel(
    metState(sessie, mol, uitkomst.state),
    "Molpost: een vraag is beantwoord.",
  );
}

export function molpostVerwijderSessie(
  sessie: WidmSessieBestand,
  vraagId: string,
): WidmSessieBestand {
  const mol = molSessieVanSessie(sessie);
  if (!mol) return sessie;
  const state = verwijderMolpostVraag(mol.state, vraagId);
  if (state === mol.state) return sessie;
  return logRegel(
    metState(sessie, mol, state),
    "Molpost: een vraag is verwijderd.",
  );
}

/** De spelleider geeft een hint vrij, eventueel met een gekozen betaler. */
export function molHintSessie(
  sessie: WidmSessieBestand,
  hintId: string,
  betaler?: string,
  nu = Date.now(),
): MolpostUitkomst {
  const mol = molSessieVanSessie(sessie);
  const definitie = mol ? definitieVoor(sessie, mol) : undefined;
  if (!mol || !definitie) return { sessie, uitslag: "onbekend" };
  const uitkomst = vrijGeefHint(
    definitie,
    mol.state,
    hintId,
    nu,
    betaler,
  );
  if (uitkomst.uitslag !== "ok") {
    return {
      sessie,
      uitslag: uitkomst.uitslag,
      ...(uitkomst.bericht ? { bericht: uitkomst.bericht } : {}),
    };
  }
  const hint = definitie.hintLijst.find((item) => item.id === hintId);
  return {
    sessie: logRegel(
      metState(sessie, mol, uitkomst.state),
      `Hint vrijgegeven: ${hint?.tekst.slice(0, 80) ?? hintId}`,
    ),
    uitslag: "ok",
  };
}

/** Een speler bevestigt een hint met kosten en betaalt de joker. */
export function molHintAccepteerSessie(
  sessie: WidmSessieBestand,
  speler: string,
  hintId: string,
  nu = Date.now(),
): MolpostUitkomst {
  const mol = molSessieVanSessie(sessie);
  const canoniek = canoniekeSpeler(sessie, speler);
  const definitie = mol ? definitieVoor(sessie, mol) : undefined;
  if (!mol || !canoniek || !definitie) {
    return { sessie, uitslag: "onbekend" };
  }
  const hint = definitie.hintLijst.find((item) => item.id === hintId);
  if (!hint) return { sessie, uitslag: "onbekend" };
  const voorIedereen =
    !hint.voor.trim() || normaliseer(hint.voor) === "iedereen";
  if (!voorIedereen && normaliseer(hint.voor) !== normaliseer(canoniek)) {
    return { sessie, uitslag: "nietJouw" };
  }
  if (
    hint.onthul === "automatisch" &&
    hint.naMs !== null &&
    nu < mol.state.gestartOp + hint.naMs
  ) {
    return { sessie, uitslag: "onbekend" };
  }
  const uitkomst = vrijGeefHint(definitie, mol.state, hintId, nu, canoniek);
  if (uitkomst.uitslag !== "ok") {
    return {
      sessie,
      uitslag: uitkomst.uitslag,
      ...(uitkomst.bericht ? { bericht: uitkomst.bericht } : {}),
    };
  }
  return {
    sessie: logRegel(
      metState(sessie, mol, uitkomst.state),
      `${canoniek} heeft de hint "${hint.tekst.slice(0, 60)}" genomen.`,
    ),
    uitslag: "ok",
  };
}

export function molHintOverslaanSessie(
  sessie: WidmSessieBestand,
  hintId: string,
  nu = Date.now(),
): WidmSessieBestand {
  const mol = molSessieVanSessie(sessie);
  if (!mol) return sessie;
  const state = zetHintOvergeslagen(mol.state, hintId, nu);
  if (state === mol.state) return sessie;
  return logRegel(
    metState(sessie, mol, state),
    "Een hint is overgeslagen en blijft in het draaiboek staan.",
  );
}

export function molGeheimOnthulSessie(
  sessie: WidmSessieBestand,
  geheimId: string,
  nu = Date.now(),
): WidmSessieBestand {
  const mol = molSessieVanSessie(sessie);
  if (!mol) return sessie;
  const state = onthulGeheim(mol.state, geheimId, nu);
  if (state === mol.state) return sessie;
  const definitie = definitieVoor(sessie, mol);
  const geheim = definitie?.geheimen.find((item) => item.id === geheimId);
  return logRegel(
    metState(sessie, mol, state),
    `Geheime opdracht "${geheim?.naam ?? geheimId}" is naar de speler gestuurd.`,
  );
}

export function molGeheimMeldenSessie(
  sessie: WidmSessieBestand,
  speler: string,
  geheimId: string,
  nu = Date.now(),
): WidmSessieBestand {
  const mol = molSessieVanSessie(sessie);
  const canoniek = canoniekeSpeler(sessie, speler);
  if (!mol || !canoniek) return sessie;
  const uitkomst = meldGeheim(mol.state, canoniek, geheimId, nu);
  if (uitkomst.uitslag !== "ok") return sessie;
  const state = uitkomst.state;
  if (state === mol.state) return sessie;
  return logRegel(
    metState(sessie, mol, state),
    `${canoniek} meldt dat de geheime opdracht is gedaan. De spelleider bevestigt nog.`,
  );
}

export function molGeheimStatusSessie(
  sessie: WidmSessieBestand,
  geheimId: string,
  status: MolGeheimStatus,
  nu = Date.now(),
): WidmSessieBestand {
  const mol = molSessieVanSessie(sessie);
  if (!mol) return sessie;
  const state = zetGeheimStatus(mol.state, geheimId, status, nu);
  if (state === mol.state) return sessie;
  const definitie = definitieVoor(sessie, mol);
  const geheim = definitie?.geheimen.find((item) => item.id === geheimId);
  return logRegel(
    metState(sessie, mol, state),
    `Geheime opdracht "${geheim?.naam ?? geheimId}": ${status}.`,
  );
}

export function molOpdrachtenVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): string[] {
  if (!sessie) return [];
  try {
    return parseWidm(sessie.pakket.tekst)
      .pakket.opdrachten.map((opdracht) => opdracht.naam)
      .filter(Boolean);
  } catch {
    return [];
  }
}

/** Kiest de opdracht waarvoor de molpostlimiet nu telt. */
export function molOpdrachtSessie(
  sessie: WidmSessieBestand,
  opdracht: string,
  nu = Date.now(),
): WidmSessieBestand {
  const mol = molSessieVanSessie(sessie);
  if (!mol) return sessie;
  const state = zetMolpostOpdracht(mol.state, opdracht);
  if (state === mol.state) return sessie;
  return logRegel(
    metState(sessie, mol, state),
    `Molpost: de huidige opdracht is nu "${state.opdracht}".`,
    nu,
  );
}

export interface MolInzetUitkomst {
  sessie: WidmSessieBestand;
  ok: boolean;
}

function molInzetSessie(
  sessie: WidmSessieBestand,
  speler: string,
  soort: MolTellerSoort,
  reden: string,
  nu: number,
): MolInzetUitkomst {
  const mol = molSessieVanSessie(sessie);
  const canoniek = canoniekeSpeler(sessie, speler);
  if (!mol || !canoniek) return { sessie, ok: false };
  const teller = molTeller(mol.state, canoniek);
  const aantal = soort === "joker" ? teller.jokers : teller.vrijstellingen;
  if (aantal < 1) return { sessie, ok: false };
  return {
    sessie: molJokerSessie(sessie, canoniek, soort, -1, reden, nu),
    ok: true,
  };
}

/**
 * Een speler zet een joker in bij de test. Dat kan alleen tijdens een actieve
 * test. Zonder test of zonder joker verandert er niets.
 */
export function molTestJokerSessie(
  sessie: WidmSessieBestand,
  speler: string,
  nu = Date.now(),
): MolInzetUitkomst {
  if (testSessieVanSessie(sessie)?.status !== "actief") {
    return { sessie, ok: false };
  }
  return molInzetSessie(sessie, speler, "joker", "Joker bij de test", nu);
}

/** Een speler zet een vrijstelling in bij de executie. */
export function molVrijstellingSessie(
  sessie: WidmSessieBestand,
  speler: string,
  nu = Date.now(),
): MolInzetUitkomst {
  return molInzetSessie(
    sessie,
    speler,
    "vrijstelling",
    "Vrijstelling bij de executie",
    nu,
  );
}

export function molJokerSessie(
  sessie: WidmSessieBestand,
  speler: string,
  soort: MolTellerSoort,
  aantal: number,
  reden: string,
  nu = Date.now(),
): WidmSessieBestand {
  const mol = molSessieVanSessie(sessie);
  const canoniek = canoniekeSpeler(sessie, speler);
  if (!mol || !canoniek) return sessie;
  const state = pasMolTellerToe(
    mol.state,
    canoniek,
    soort,
    aantal,
    reden,
    nu,
  );
  if (state === mol.state) return sessie;
  const teken = aantal > 0 ? "+" : "";
  return logRegel(
    metState(sessie, mol, state),
    `${canoniek}: ${teken}${aantal} ${soort === "joker" ? "joker" : "vrijstelling"} (${reden}).`,
  );
}

/** De projectie voor één kijker. Zonder actieve mol is er niets te zien. */
export function molVoorKijker(
  sessie: WidmSessieBestand,
  speler: string,
  nu = Date.now(),
): MolProjectie | null {
  const mol = molSessieVanSessie(sessie);
  if (!mol) return null;
  const definitie = definitieVoor(sessie, mol);
  if (!definitie) return null;
  return molProjectie(definitie, mol.state, speler, { nu });
}

export interface MolRolbestandUitkomst {
  tekst: string;
  bestandsnaam: string;
  rol: string;
}

/** Een persoonlijk `.widm-rol`-bestand voor één speler, zonder code. */
export function molRolBestandSessie(
  sessie: WidmSessieBestand,
  speler: string,
): MolRolbestandUitkomst | undefined {
  const mol = molSessieVanSessie(sessie);
  const canoniek = canoniekeSpeler(sessie, speler);
  if (!mol || !canoniek) return undefined;
  const definitie = definitieVoor(sessie, mol);
  if (!definitie) return undefined;
  const rol = rolBestandVoorSpeler(definitie, mol.state, canoniek);
  if (!rol) return undefined;
  return {
    tekst: serialiseerRolBestand(rol),
    bestandsnaam: bestandsnaamVoor(
      `${sessie.naam}-rol-${canoniek}`,
      "rol",
    ),
    rol: rol.rol,
  };
}

/** Printbare kaarten: de open joinkaart of de dichte rolkaart. */
export function molPrintSessie(
  sessie: WidmSessieBestand,
  soort: "rol" | "join" | "joker" | "vrijstelling",
): string | undefined {
  const mol = molSessieVanSessie(sessie);
  if (!mol) return undefined;
  const definitie = definitieVoor(sessie, mol);
  if (!definitie) return undefined;
  return molPrintHtml(definitie, mol.state, soort);
}
