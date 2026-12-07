/**
 * De code hoort bij de sessie, niet bij een tabblad. Zo ziet elke telefoon
 * dezelfde stand en staat elke opening en reset in het sessielog.
 */
import {
  codesUitPakket,
  gebruikMastercode,
  isCodeSessie,
  maakCodeState,
  ontgrendelCode,
  probeerCode,
  resetCode,
  resetCodeSlot,
  volgendeCode,
  type CodeDefinitie,
  type CodeSessie,
  type CodeState,
} from "../core/code";
import type { WidmSessieBestand } from "../core/formaten/sessie";
import { normaliseer } from "../core/widm/normaliseer";
import { parseWidm } from "../core/widm";

const CODE_SLEUTEL = "code";

/** Alle code-tools uit het pakket dat in de sessie bewaard is. */
export function codesVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): CodeDefinitie[] {
  if (!sessie) return [];
  try {
    return codesUitPakket(parseWidm(sessie.pakket.tekst).pakket);
  } catch {
    return [];
  }
}

export function codeSessieVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): CodeSessie | undefined {
  const waarde = sessie?.extra[CODE_SLEUTEL];
  return isCodeSessie(waarde) ? waarde : undefined;
}

function metCode(
  sessie: WidmSessieBestand,
  code: CodeSessie,
): WidmSessieBestand {
  return {
    ...sessie,
    extra: { ...sessie.extra, [CODE_SLEUTEL]: code },
    bijgewerkt: new Date().toISOString(),
  };
}

function logRegel(
  sessie: WidmSessieBestand,
  regel: string,
): WidmSessieBestand {
  return {
    ...sessie,
    log: [...sessie.log, { tijd: new Date().toISOString(), regel }],
  };
}

function definitieVoor(
  sessie: WidmSessieBestand,
  code: CodeSessie,
): CodeDefinitie | undefined {
  return codesVanSessie(sessie).find((item) => item.toolId === code.toolId);
}

function canoniekeSpeler(
  sessie: WidmSessieBestand,
  speler: string,
): string | undefined {
  return sessie.spelers.find(
    (item) => normaliseer(item.naam) === normaliseer(speler),
  )?.naam;
}

export function startCodeSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  nu = Date.now(),
): WidmSessieBestand {
  const definitie = codesVanSessie(sessie).find(
    (code) => code.toolId === toolId,
  );
  if (!definitie) return sessie;
  const state = maakCodeState(definitie);
  const gestart = metCode(sessie, { versie: 1, toolId, state });
  return logRegel(gestart, `Code "${definitie.naam}" gestart.`);
}

export function bewaarCodeState(
  sessie: WidmSessieBestand,
  state: CodeState,
): WidmSessieBestand {
  const huidig = codeSessieVanSessie(sessie);
  if (!huidig) return sessie;
  return metCode(sessie, { ...huidig, state });
}

export function stopCodeSessie(
  sessie: WidmSessieBestand,
): WidmSessieBestand {
  const huidig = codeSessieVanSessie(sessie);
  if (!huidig) return sessie;
  const naam =
    definitieVoor(sessie, huidig)?.naam ?? "Code";
  const { [CODE_SLEUTEL]: _code, ...rest } = sessie.extra;
  return logRegel(
    { ...sessie, extra: rest, bijgewerkt: new Date().toISOString() },
    `Code "${naam}" gestopt.`,
  );
}

/** Een speler probeert het actieve slot. De host beoordeelt het antwoord. */
export function codeAntwoordSessie(
  sessie: WidmSessieBestand,
  speler: string,
  invoer: readonly string[],
  nu = Date.now(),
): WidmSessieBestand {
  const huidig = codeSessieVanSessie(sessie);
  if (!huidig) return sessie;
  const definitie = definitieVoor(sessie, huidig);
  if (!definitie) return sessie;
  const canoniek = canoniekeSpeler(sessie, speler);
  if (!canoniek) return sessie;

  const nieuw = probeerCode(definitie, huidig.state, invoer, nu);
  if (nieuw === huidig.state) return sessie;

  let bijgewerkt = metCode(sessie, { ...huidig, state: nieuw });
  const slot = definitie.slots.find((item) => item.id === nieuw.actief);
  if (
    nieuw.laatsteUitslag === "goed" &&
    huidig.state.laatsteUitslag !== "goed"
  ) {
    bijgewerkt = logRegel(
      bijgewerkt,
      `Code "${definitie.naam}": ${canoniek} heeft slot "${slot?.naam ?? ""}" geopend.`,
    );
  } else if (
    nieuw.laatsteUitslag === "einde" &&
    huidig.state.laatsteUitslag !== "einde"
  ) {
    bijgewerkt = logRegel(
      bijgewerkt,
      `Code "${definitie.naam}": slot "${slot?.naam ?? ""}" is mislukt.`,
    );
  }
  return bijgewerkt;
}

export function codeVolgendeSessie(
  sessie: WidmSessieBestand,
  nu = Date.now(),
): WidmSessieBestand {
  const huidig = codeSessieVanSessie(sessie);
  if (!huidig) return sessie;
  const definitie = definitieVoor(sessie, huidig);
  if (!definitie) return sessie;
  const nieuw = volgendeCode(definitie, huidig.state, nu);
  if (nieuw === huidig.state) return sessie;
  const bijgewerkt = metCode(sessie, { ...huidig, state: nieuw });
  if (nieuw.status === "klaar") {
    return logRegel(
      bijgewerkt,
      `Code "${definitie.naam}" is klaar.`,
    );
  }
  return bijgewerkt;
}

export function codeOntgrendelSessie(
  sessie: WidmSessieBestand,
  nu = Date.now(),
): WidmSessieBestand {
  const huidig = codeSessieVanSessie(sessie);
  if (!huidig) return sessie;
  const definitie = definitieVoor(sessie, huidig);
  if (!definitie) return sessie;
  const slot = definitie.slots.find((item) => item.id === huidig.state.actief);
  const nieuw = ontgrendelCode(definitie, huidig.state, nu);
  if (nieuw === huidig.state) return sessie;
  return logRegel(
    metCode(sessie, { ...huidig, state: nieuw }),
    `Spelleider heeft slot "${slot?.naam ?? ""}" ontgrendeld.`,
  );
}

export interface CodeMasterUitkomst {
  sessie: WidmSessieBestand;
  gelukt: boolean;
}

export function codeMasterSessie(
  sessie: WidmSessieBestand,
  waarde: string,
  nu = Date.now(),
): CodeMasterUitkomst {
  const huidig = codeSessieVanSessie(sessie);
  if (!huidig) return { sessie, gelukt: false };
  const definitie = definitieVoor(sessie, huidig);
  if (!definitie) return { sessie, gelukt: false };
  const slot = definitie.slots.find((item) => item.id === huidig.state.actief);
  const uitkomst = gebruikMastercode(definitie, huidig.state, waarde, nu);
  if (!uitkomst.gelukt) return { sessie, gelukt: false };
  return {
    sessie: logRegel(
      metCode(sessie, { ...huidig, state: uitkomst.state }),
      `Spelleider heeft slot "${slot?.naam ?? ""}" met de mastercode ontgrendeld.`,
    ),
    gelukt: true,
  };
}

export function codeResetSlotSessie(
  sessie: WidmSessieBestand,
  _nu = Date.now(),
): WidmSessieBestand {
  const huidig = codeSessieVanSessie(sessie);
  if (!huidig) return sessie;
  const definitie = definitieVoor(sessie, huidig);
  if (!definitie) return sessie;
  const slot = definitie.slots.find((item) => item.id === huidig.state.actief);
  const nieuw = resetCodeSlot(definitie, huidig.state);
  if (nieuw === huidig.state) return sessie;
  return logRegel(
    metCode(sessie, { ...huidig, state: nieuw }),
    `Spelleider heeft slot "${slot?.naam ?? ""}" gereset.`,
  );
}

export function codeResetSessie(
  sessie: WidmSessieBestand,
  _nu = Date.now(),
): WidmSessieBestand {
  const huidig = codeSessieVanSessie(sessie);
  if (!huidig) return sessie;
  const definitie = definitieVoor(sessie, huidig);
  if (!definitie) return sessie;
  return logRegel(
    metCode(sessie, { ...huidig, state: resetCode(definitie) }),
    `Code "${definitie.naam}" gereset.`,
  );
}

