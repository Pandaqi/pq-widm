/**
 * De portofoon hoort bij de sessie, niet bij een tabblad. De host bewaart de
 * berichten en de moderatie. Stoppen verplaatst de chat naar het archief, zodat
 * hij als herinnering bewaard blijft.
 */
import {
  isPortofoonSessie,
  maakPortofoonState,
  markeerPortofoonGezien,
  portofoonProjectie,
  portofoonTranscript,
  portofoonsUitPakket,
  sluitPortofoon,
  stuurPortofoonBericht,
  stuurPortofoonBijlage,
  verwijderEigenBericht,
  verwijderPortofoonLid,
  voegPortofoonLidToe,
  wisPortofoon,
  zetPortofoonDemping,
  zetPortofoonKanalen,
  type PortofoonBijlage,
  type PortofoonDefinitie,
  type PortofoonSessie,
  type PortofoonUitslag,
} from "../core/portofoon";
import type { WidmSessieBestand } from "../core/formaten/sessie";
import {
  groepVanSpeler,
  spelersVanGroep,
  type GroepenState,
} from "../core/groepen";
import { groepenStateVanSessie } from "./groepen-sessie";
import { normaliseer } from "../core/widm/normaliseer";
import { parseWidm } from "../core/widm";

const PORTOFOON_SLEUTEL = "portofoon";
const PORTOFOON_ARCHIEF_SLEUTEL = "portofoonArchief";

/** Alle portofoons uit het pakket dat in de sessie bewaard is. */
export function portofoonsVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): PortofoonDefinitie[] {
  if (!sessie) return [];
  try {
    return portofoonsUitPakket(parseWidm(sessie.pakket.tekst).pakket);
  } catch {
    return [];
  }
}

export function portofoonSessieVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): PortofoonSessie | undefined {
  const waarde = sessie?.extra[PORTOFOON_SLEUTEL];
  return isPortofoonSessie(waarde) ? waarde : undefined;
}

/** Gestopte chats blijven bewaard als herinnering, in de volgorde van stoppen. */
export function portofoonArchiefVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): PortofoonSessie[] {
  const waarde = sessie?.extra[PORTOFOON_ARCHIEF_SLEUTEL];
  return Array.isArray(waarde) ? waarde.filter(isPortofoonSessie) : [];
}

/** De actieve chat en alle bewaarde chats, voor de tijdlijn en de afterparty. */
export function portofoonHerinneringen(
  sessie: WidmSessieBestand | null | undefined,
): PortofoonSessie[] {
  const actief = portofoonSessieVanSessie(sessie);
  return [...(actief ? [actief] : []), ...portofoonArchiefVanSessie(sessie)];
}

function metPortofoon(
  sessie: WidmSessieBestand,
  portofoon: PortofoonSessie,
): WidmSessieBestand {
  return {
    ...sessie,
    extra: { ...sessie.extra, [PORTOFOON_SLEUTEL]: portofoon },
    bijgewerkt: new Date().toISOString(),
  };
}

/** Zet de actieve chat in het archief en haalt hem uit de actieve sleutel. */
function archiveerHuidige(sessie: WidmSessieBestand): WidmSessieBestand {
  const huidig = portofoonSessieVanSessie(sessie);
  if (!huidig) return sessie;
  const { [PORTOFOON_SLEUTEL]: _chat, ...rest } = sessie.extra;
  return {
    ...sessie,
    extra: {
      ...rest,
      [PORTOFOON_ARCHIEF_SLEUTEL]: [
        ...portofoonArchiefVanSessie(sessie),
        huidig,
      ],
    },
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
  portofoon: PortofoonSessie,
): PortofoonDefinitie | undefined {
  return portofoonsVanSessie(sessie).find(
    (item) => item.toolId === portofoon.toolId,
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

/** De kanalen van alle spelers, op naam. Wie geen groep heeft, houdt leeg. */
export function kanaalPerSpeler(
  groepen: GroepenState | undefined,
): Record<string, string> {
  const kanalen: Record<string, string> = {};
  if (!groepen) return kanalen;
  for (const groep of groepen.groepen) {
    for (const naam of spelersVanGroep(groepen, groep.id)) {
      kanalen[naam] = groep.kanaal;
    }
  }
  return kanalen;
}

/** Het kanaal van één speler, of een leeg kanaal zonder groep. */
export function kanaalVoorSpeler(
  sessie: WidmSessieBestand,
  speler: string,
): string {
  const groepen = groepenStateVanSessie(sessie);
  return groepen ? (groepVanSpeler(groepen, speler)?.kanaal ?? "") : "";
}

/**
 * Na een wijziging in de groepen: zet elk lid op het kanaal van zijn groep.
 * Een speler die van groep wisselt, begint in dat kanaal opnieuw.
 */
export function werkPortofoonKanalenBij(
  sessie: WidmSessieBestand,
  groepen: GroepenState,
  nu = Date.now(),
): WidmSessieBestand {
  const huidig = portofoonSessieVanSessie(sessie);
  if (!huidig) return sessie;
  const state = zetPortofoonKanalen(
    huidig.state,
    kanaalPerSpeler(groepen),
    nu,
  );
  if (state === huidig.state) return sessie;
  return metPortofoon(sessie, { ...huidig, state });
}

export function startPortofoonSessie(
  sessie: WidmSessieBestand,
  toolId: string,
  nu = Date.now(),
): WidmSessieBestand {
  const definitie = portofoonsVanSessie(sessie).find(
    (chat) => chat.toolId === toolId,
  );
  if (!definitie) return sessie;
  const leden = sessie.spelers.map((speler) => speler.naam);
  const state = maakPortofoonState(
    definitie,
    leden,
    nu,
    kanaalPerSpeler(groepenStateVanSessie(sessie)),
  );
  const gestart = metPortofoon(archiveerHuidige(sessie), {
    versie: 1,
    toolId,
    state,
  });
  return logRegel(gestart, `Portofoon "${definitie.naam}" gestart.`);
}

export function stopPortofoonSessie(
  sessie: WidmSessieBestand,
): WidmSessieBestand {
  const huidig = portofoonSessieVanSessie(sessie);
  if (!huidig) return sessie;
  const naam = definitieVoor(sessie, huidig)?.naam ?? "Portofoon";
  return logRegel(
    {
      ...archiveerHuidige(sessie),
      bijgewerkt: new Date().toISOString(),
    },
    `Portofoon "${naam}" gestopt en bewaard als herinnering.`,
  );
}

export interface PortofoonBerichtUitkomst {
  sessie: WidmSessieBestand;
  uitslag: PortofoonUitslag;
  wachtMs?: number;
  speler?: string;
}

/** Een speler stuurt tekst. De host beoordeelt limieten en moderatie. */
export function portofoonBerichtSessie(
  sessie: WidmSessieBestand,
  speler: string,
  tekst: string,
  nu = Date.now(),
  bijlage?: PortofoonBijlage,
): PortofoonBerichtUitkomst {
  const huidig = portofoonSessieVanSessie(sessie);
  if (!huidig) return { sessie, uitslag: "onbekend" };
  const definitie = definitieVoor(sessie, huidig);
  if (!definitie) return { sessie, uitslag: "onbekend" };
  const canoniek = canoniekeSpeler(sessie, speler);
  if (!canoniek) return { sessie, uitslag: "onbekend" };

  const uitkomst = bijlage
    ? stuurPortofoonBijlage(
        definitie,
        huidig.state,
        canoniek,
        bijlage,
        tekst,
        nu,
      )
    : stuurPortofoonBericht(definitie, huidig.state, canoniek, tekst, nu);
  if (uitkomst.uitslag !== "ok") {
    return {
      sessie,
      uitslag: uitkomst.uitslag,
      ...(uitkomst.wachtMs !== undefined ? { wachtMs: uitkomst.wachtMs } : {}),
      speler: canoniek,
    };
  }
  return {
    sessie: metPortofoon(sessie, { ...huidig, state: uitkomst.state }),
    uitslag: "ok",
    speler: canoniek,
  };
}

export interface PortofoonVerwijderUitkomst {
  sessie: WidmSessieBestand;
  uitslag: PortofoonUitslag;
}

export function portofoonVerwijderBerichtSessie(
  sessie: WidmSessieBestand,
  speler: string,
  berichtId: string,
  nu = Date.now(),
): PortofoonVerwijderUitkomst {
  const huidig = portofoonSessieVanSessie(sessie);
  if (!huidig) return { sessie, uitslag: "onbekend" };
  const definitie = definitieVoor(sessie, huidig);
  const canoniek = canoniekeSpeler(sessie, speler);
  if (!definitie || !canoniek) return { sessie, uitslag: "onbekend" };
  const uitkomst = verwijderEigenBericht(
    definitie,
    huidig.state,
    canoniek,
    berichtId,
    nu,
  );
  if (uitkomst.uitslag !== "ok") {
    return { sessie, uitslag: uitkomst.uitslag };
  }
  return {
    sessie: metPortofoon(sessie, { ...huidig, state: uitkomst.state }),
    uitslag: "ok",
  };
}

export function portofoonGezienSessie(
  sessie: WidmSessieBestand,
  speler: string,
  berichtId: string,
): WidmSessieBestand {
  const huidig = portofoonSessieVanSessie(sessie);
  if (!huidig) return sessie;
  const definitie = definitieVoor(sessie, huidig);
  const canoniek = canoniekeSpeler(sessie, speler);
  if (!definitie || !canoniek) return sessie;
  const state = markeerPortofoonGezien(
    definitie,
    huidig.state,
    canoniek,
    berichtId,
  );
  if (state === huidig.state) return sessie;
  return metPortofoon(sessie, { ...huidig, state });
}

export function portofoonDempSessie(
  sessie: WidmSessieBestand,
  naam: string,
  gedempt: boolean,
  nu = Date.now(),
): WidmSessieBestand {
  const huidig = portofoonSessieVanSessie(sessie);
  if (!huidig) return sessie;
  const definitie = definitieVoor(sessie, huidig);
  const canoniek = canoniekeSpeler(sessie, naam);
  if (!definitie || !canoniek) return sessie;
  const state = zetPortofoonDemping(
    definitie,
    huidig.state,
    canoniek,
    gedempt,
    nu,
  );
  if (state === huidig.state) return sessie;
  return logRegel(
    metPortofoon(sessie, { ...huidig, state }),
    `Portofoon: ${canoniek} is ${gedempt ? "gedempt" : "niet meer gedempt"}.`,
  );
}

/** Een goedgekeurde speler die na de start binnenkomt, wordt lid. */
export function portofoonLidSessie(
  sessie: WidmSessieBestand,
  naam: string,
  nu = Date.now(),
): WidmSessieBestand {
  const huidig = portofoonSessieVanSessie(sessie);
  const canoniek = canoniekeSpeler(sessie, naam);
  if (!huidig || !canoniek) return sessie;
  const state = voegPortofoonLidToe(
    huidig.state,
    canoniek,
    nu,
    kanaalVoorSpeler(sessie, canoniek),
  );
  if (state === huidig.state) return sessie;
  return metPortofoon(sessie, { ...huidig, state });
}

/** De spelleider verwijdert een speler uit het kanaal; de rest blijft open. */
export function portofoonVerwijderLidSessie(
  sessie: WidmSessieBestand,
  naam: string,
  nu = Date.now(),
): { sessie: WidmSessieBestand; speler?: string } {
  const huidig = portofoonSessieVanSessie(sessie);
  const canoniek = canoniekeSpeler(sessie, naam);
  const definitie = huidig ? definitieVoor(sessie, huidig) : undefined;
  if (!huidig || !canoniek || !definitie) return { sessie, ...(canoniek ? { speler: canoniek } : {}) };
  const state = verwijderPortofoonLid(
    definitie,
    huidig.state,
    canoniek,
    nu,
  );
  if (state === huidig.state) return { sessie, speler: canoniek };
  return {
    sessie: logRegel(
      metPortofoon(sessie, { ...huidig, state }),
      `Portofoon: ${canoniek} is uit het kanaal verwijderd.`,
    ),
    speler: canoniek,
  };
}

export function portofoonWisSessie(
  sessie: WidmSessieBestand,
  nu = Date.now(),
  kanaal?: string,
): WidmSessieBestand {
  const huidig = portofoonSessieVanSessie(sessie);
  if (!huidig) return sessie;
  const definitie = definitieVoor(sessie, huidig);
  if (!definitie) return sessie;
  const state = wisPortofoon(definitie, huidig.state, nu, kanaal);
  if (state === huidig.state) return sessie;
  return logRegel(
    metPortofoon(sessie, { ...huidig, state }),
    `Portofoon "${definitie.naam}" is gewist.`,
  );
}

export function portofoonSluitSessie(
  sessie: WidmSessieBestand,
  nu = Date.now(),
): WidmSessieBestand {
  const huidig = portofoonSessieVanSessie(sessie);
  if (!huidig) return sessie;
  const definitie = definitieVoor(sessie, huidig);
  if (!definitie) return sessie;
  const state = sluitPortofoon(definitie, huidig.state, nu);
  if (state === huidig.state) return sessie;
  return logRegel(
    metPortofoon(sessie, { ...huidig, state }),
    `Portofoon "${definitie.naam}" gesloten.`,
  );
}

export function portofoonTranscriptSessie(
  sessie: WidmSessieBestand,
): string | undefined {
  const huidig =
    portofoonSessieVanSessie(sessie) ?? portofoonArchiefVanSessie(sessie).at(-1);
  if (!huidig) return undefined;
  const definitie = definitieVoor(sessie, huidig);
  if (!definitie) return undefined;
  return portofoonTranscript(definitie, huidig.state);
}

/** De projectie voor één kijker. De spelleider gebruikt het paneel. */
export function portofoonVoorKijker(
  sessie: WidmSessieBestand,
  kijker: string,
): ReturnType<typeof portofoonProjectie> | undefined {
  const huidig = portofoonSessieVanSessie(sessie);
  if (!huidig) return undefined;
  const definitie = definitieVoor(sessie, huidig);
  if (!definitie) return undefined;
  const groepen = groepenStateVanSessie(sessie);
  const groep = groepen ? groepVanSpeler(groepen, kijker) : undefined;
  return portofoonProjectie(definitie, huidig.state, kijker, {
    kanaal: groep?.kanaal ?? "",
    kanaalNaam: groep?.naam ?? null,
    kanaalActief: Boolean(groepen && groepen.groepen.length > 0),
  });
}
