/**
 * De portofoonkern. Elke actie is een pure functie van de definitie en de
 * stand. De host bewaart de berichten, de spelers sturen alleen tekst.
 */
import { MEDIA_MAX_BYTES, mediaSoort } from "../media/formaten";
import { normaliseer } from "../widm/normaliseer";
import type {
  PortofoonBijlage,
  PortofoonDefinitie,
  PortofoonLid,
  PortofoonState,
  PortofoonVerstuurUitkomst,
  PortofoonVerwijderUitkomst,
} from "./types";

export const MAX_BERICHT_TEKENS = 500;
export const MAX_BERICHTEN_IN_GEHEUGEN = 200;
export const MAX_PROJECTIE_BERICHTEN = 40;
export const VERWIJDER_VENSTER_MS = 60_000;
export const SNELHEID_VENSTER_MS = 60_000;

/** Kleuren zijn een aanvulling, nooit het enige kenmerk van een speler. */
export const PORTOFOON_KLEUREN = [
  "#e4572e",
  "#3b82f6",
  "#22a06b",
  "#a855f7",
  "#d97706",
  "#0891b2",
  "#db2777",
  "#65a30d",
] as const;

export const PORTOFOON_SYMBOLEN = ["▲", "●", "■", "★", "◆", "✚", "✦", "⬟"] as const;

/** De vaste kleur en het symbool bij een spelerindex. */
export function portofoonStijl(index: number): {
  kleur: string;
  symbool: string;
} {
  const veilig = Math.abs(Math.floor(index));
  return {
    kleur: PORTOFOON_KLEUREN[veilig % PORTOFOON_KLEUREN.length]!,
    symbool: PORTOFOON_SYMBOLEN[veilig % PORTOFOON_SYMBOLEN.length]!,
  };
}

function metRevisie(
  state: PortofoonState,
  wijziging: Partial<PortofoonState>,
): PortofoonState {
  return { ...state, ...wijziging, revisie: state.revisie + 1 };
}

function vindLid(state: PortofoonState, naam: string): PortofoonLid | null {
  const sleutel = normaliseer(naam);
  const gevonden = Object.entries(state.leden).find(
    ([lidnaam]) => normaliseer(lidnaam) === sleutel,
  );
  return gevonden ? gevonden[1] : null;
}

function vindLidnaam(state: PortofoonState, naam: string): string | null {
  const sleutel = normaliseer(naam);
  return (
    Object.keys(state.leden).find(
      (lidnaam) => normaliseer(lidnaam) === sleutel,
    ) ?? null
  );
}

function schoneTekst(tekst: string): string {
  return tekst
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim();
}

function kanaalVoor(
  kanalen: Record<string, string>,
  naam: string,
): string {
  return (
    kanalen[naam] ??
    Object.entries(kanalen).find(
      ([sleutel]) => normaliseer(sleutel) === normaliseer(naam),
    )?.[1] ??
    ""
  );
}

export function maakPortofoonState(
  _definitie: PortofoonDefinitie,
  leden: readonly string[],
  nu = Date.now(),
  kanalen: Record<string, string> = {},
): PortofoonState {
  const state: PortofoonState = {
    versie: 1,
    status: "open",
    berichten: [],
    leden: {},
    stijlen: {},
    gewistOp: null,
    gestartOp: nu,
    revisie: 0,
  };
  let index = 0;
  for (const naam of leden) {
    if (vindLidnaam(state, naam)) continue;
    const stijl = portofoonStijl(index);
    state.leden[naam] = {
      ...stijl,
      kanaal: kanaalVoor(kanalen, naam),
      aantal: 0,
      gedempt: false,
      tijden: [],
      sinds: nu,
    };
    state.stijlen[naam] = index;
    index += 1;
  }
  return state;
}

export function voegPortofoonLidToe(
  state: PortofoonState,
  naam: string,
  nu = Date.now(),
  kanaal = "",
): PortofoonState {
  if (vindLidnaam(state, naam)) return state;
  const index =
    state.stijlen[naam] ??
    Math.max(-1, ...Object.values(state.stijlen)) + 1;
  const stijl = portofoonStijl(index);
  return metRevisie(state, {
    leden: {
      ...state.leden,
      [naam]: {
        ...stijl,
        kanaal,
        aantal: 0,
        gedempt: false,
        tijden: [],
        sinds: nu,
      },
    },
    stijlen: { ...state.stijlen, [naam]: index },
  });
}

export function verwijderPortofoonLid(
  definitie: PortofoonDefinitie,
  state: PortofoonState,
  naam: string,
  nu = Date.now(),
): PortofoonState {
  const lidnaam = vindLidnaam(state, naam);
  if (!lidnaam) return state;
  const { [lidnaam]: _lid, ...rest } = state.leden;
  const melding = definitie.anoniem
    ? "Een speler heeft de kamer verlaten."
    : `${lidnaam} heeft de kamer verlaten.`;
  const kanaal = state.leden[lidnaam]?.kanaal ?? "";
  const berichten = [
    ...state.berichten,
    {
      id: `pf-sys-${nu.toString(36)}-${state.revisie + 1}`,
      soort: "systeem" as const,
      kanaal,
      van: null,
      tekst: melding,
      tijd: nu,
    },
  ].slice(-MAX_BERICHTEN_IN_GEHEUGEN);
  return metRevisie(state, { leden: rest, berichten });
}

function verstuur(
  definitie: PortofoonDefinitie,
  state: PortofoonState,
  afzender: string,
  tekst: string,
  nu: number,
  bijlage?: PortofoonBijlage,
): PortofoonVerstuurUitkomst {
  if (state.status !== "open") return { state, uitslag: "gesloten" };
  const lidnaam = vindLidnaam(state, afzender);
  const lid = lidnaam ? state.leden[lidnaam] : undefined;
  if (!lidnaam || !lid) return { state, uitslag: "onbekend" };
  if (lid.gedempt) return { state, uitslag: "gedempt" };

  const schoon = schoneTekst(tekst);
  let veiligeBijlage: PortofoonBijlage | undefined;
  if (bijlage) {
    const soort = mediaSoort(bijlage.bestandsnaam);
    if (!soort || soort === "ondertitel") {
      return { state, uitslag: "geenMedia" };
    }
    if (soort === "beeld" && !definitie.afbeeldingen) {
      return { state, uitslag: "nietToegestaan" };
    }
    if (soort === "video" && !definitie.video) {
      return { state, uitslag: "nietToegestaan" };
    }
    if (soort === "audio" && !definitie.audio) {
      return { state, uitslag: "nietToegestaan" };
    }
    if (!Number.isFinite(bijlage.bytes) || bijlage.bytes <= 0) {
      return { state, uitslag: "geenMedia" };
    }
    if (bijlage.bytes > MEDIA_MAX_BYTES) {
      return { state, uitslag: "teGroot" };
    }
    if (!bijlage.alt.trim()) return { state, uitslag: "geenAlt" };
    veiligeBijlage = {
      bestandsnaam: bijlage.bestandsnaam.trim(),
      type: bijlage.type.trim(),
      bytes: Math.trunc(bijlage.bytes),
      alt: bijlage.alt.trim(),
    };
  }

  if (!schoon && !veiligeBijlage) return { state, uitslag: "leeg" };
  if ([...schoon].length > MAX_BERICHT_TEKENS) {
    return { state, uitslag: "teLang" };
  }
  if (definitie.maximaleBerichten > 0 && lid.aantal >= definitie.maximaleBerichten) {
    return { state, uitslag: "maximum" };
  }

  const recent = lid.tijden.filter((tijd) => nu - tijd < SNELHEID_VENSTER_MS);
  if (recent.length >= definitie.snelheid) {
    const oudste = recent[0] ?? nu;
    return {
      state,
      uitslag: "snelheid",
      wachtMs: Math.max(1000, SNELHEID_VENSTER_MS - (nu - oudste)),
    };
  }

  const berichten = [
    ...state.berichten,
    {
      id: `pf-${nu.toString(36)}-${state.revisie + 1}`,
      soort: "speler" as const,
      kanaal: lid.kanaal ?? "",
      van: lidnaam,
      tekst: schoon,
      tijd: nu,
      ...(veiligeBijlage ? { bijlage: veiligeBijlage } : {}),
    },
  ].slice(-MAX_BERICHTEN_IN_GEHEUGEN);

  return {
    state: metRevisie(state, {
      berichten,
      leden: {
        ...state.leden,
        [lidnaam]: {
          ...lid,
          aantal: lid.aantal + 1,
          tijden: [...recent, nu].slice(-30),
        },
      },
    }),
    uitslag: "ok",
  };
}

export function stuurPortofoonBericht(
  definitie: PortofoonDefinitie,
  state: PortofoonState,
  afzender: string,
  tekst: string,
  nu = Date.now(),
): PortofoonVerstuurUitkomst {
  return verstuur(definitie, state, afzender, tekst, nu);
}

/**
 * Een foto, video of audio gaat door dezelfde mediaregels als het
 * presentatiescherm. Alleen de gegevens komen in de chat, de bytes blijven op
 * het toestel van de afzender.
 */
export function stuurPortofoonBijlage(
  definitie: PortofoonDefinitie,
  state: PortofoonState,
  afzender: string,
  bijlage: PortofoonBijlage,
  tekst = "",
  nu = Date.now(),
): PortofoonVerstuurUitkomst {
  return verstuur(definitie, state, afzender, tekst, nu, bijlage);
}

/**
 * Een speler meldt dat hij een bericht heeft ontvangen. De host bewaart per
 * lid het laatste tijdstip, zodat de afzender kan zien of het bij iedereen
 * aankwam. Dit is aflevering, geen leesbevestiging.
 */
export function markeerPortofoonGezien(
  _definitie: PortofoonDefinitie,
  state: PortofoonState,
  naam: string,
  berichtId: string,
  _nu = Date.now(),
): PortofoonState {
  const lidnaam = vindLidnaam(state, naam);
  const lid = lidnaam ? state.leden[lidnaam] : undefined;
  if (!lidnaam || !lid) return state;
  const bericht = berichtId
    ? state.berichten.find((item) => item.id === berichtId)
    : state.berichten.at(-1);
  if (!bericht) return state;
  if ((bericht.kanaal ?? "") !== (lid.kanaal ?? "")) return state;
  if ((lid.gezienTot ?? 0) >= bericht.tijd) return state;
  return metRevisie(state, {
    leden: {
      ...state.leden,
      [lidnaam]: { ...lid, gezienTot: bericht.tijd },
    },
  });
}

export function verwijderEigenBericht(
  _definitie: PortofoonDefinitie,
  state: PortofoonState,
  afzender: string,
  berichtId: string,
  nu = Date.now(),
): PortofoonVerwijderUitkomst {
  const index = state.berichten.findIndex(
    (bericht) => bericht.id === berichtId,
  );
  if (index < 0) return { state, uitslag: "onbekend" };
  const bericht = state.berichten[index]!;
  if (
    bericht.soort !== "speler" ||
    !bericht.van ||
    normaliseer(bericht.van) !== normaliseer(afzender)
  ) {
    return { state, uitslag: "nietJouw" };
  }
  if (nu - bericht.tijd > VERWIJDER_VENSTER_MS) {
    return { state, uitslag: "teLaat" };
  }
  const laatsteEigen = [...state.berichten]
    .reverse()
    .find(
      (kandidaat) =>
        kandidaat.van &&
        normaliseer(kandidaat.van) === normaliseer(afzender),
    );
  if (laatsteEigen?.id !== bericht.id) {
    return { state, uitslag: "nietLaatste" };
  }

  return {
    state: metRevisie(state, {
      berichten: state.berichten.filter((item) => item.id !== berichtId),
    }),
    uitslag: "ok",
  };
}

export function zetPortofoonDemping(
  definitie: PortofoonDefinitie,
  state: PortofoonState,
  naam: string,
  gedempt: boolean,
  nu = Date.now(),
): PortofoonState {
  const lidnaam = vindLidnaam(state, naam);
  const lid = lidnaam ? state.leden[lidnaam] : undefined;
  if (!lidnaam || !lid || lid.gedempt === gedempt) return state;
  const melding = definitie.anoniem
    ? gedempt
      ? "Een speler is gedempt door de spelleider."
      : "Een speler mag weer meedoen."
    : gedempt
      ? `${lidnaam} is gedempt door de spelleider.`
      : `${lidnaam} mag weer meedoen.`;
  const berichten = [
    ...state.berichten,
    {
      id: `pf-sys-${nu.toString(36)}-${state.revisie + 1}`,
      soort: "systeem" as const,
      kanaal: lid.kanaal ?? "",
      van: null,
      tekst: melding,
      tijd: nu,
    },
  ].slice(-MAX_BERICHTEN_IN_GEHEUGEN);
  return metRevisie(state, {
    berichten,
    leden: {
      ...state.leden,
      [lidnaam]: { ...lid, gedempt },
    },
  });
}

/** Korte alias, zodat de bedoeling in de aanroep duidelijk blijft. */
export const dempPortofoonLid = zetPortofoonDemping;

export function wisPortofoon(
  _definitie: PortofoonDefinitie,
  state: PortofoonState,
  nu = Date.now(),
  kanaal?: string,
): PortofoonState {
  if (kanaal !== undefined) {
    const berichten = state.berichten.filter(
      (bericht) => (bericht.kanaal ?? "") !== kanaal,
    );
    if (berichten.length === state.berichten.length) return state;
    return metRevisie(state, { berichten, gewistOp: nu });
  }
  if (state.berichten.length === 0 && state.gewistOp !== null) return state;
  return metRevisie(state, { berichten: [], gewistOp: nu });
}

/**
 * Zet de leden op het kanaal van hun groep. Wie van kanaal wisselt, begint in
 * dat kanaal opnieuw: geen oude geschiedenis en geen oude berichtenteller.
 */
export function zetPortofoonKanalen(
  state: PortofoonState,
  kanalen: Record<string, string>,
  nu = Date.now(),
): PortofoonState {
  let gewijzigd = false;
  const leden: Record<string, PortofoonLid> = {};
  for (const [naam, lid] of Object.entries(state.leden)) {
    const kanaal = kanaalVoor(kanalen, naam);
    if ((lid.kanaal ?? "") === kanaal) {
      leden[naam] = lid;
      continue;
    }
    gewijzigd = true;
    const { gezienTot: _gezien, ...rest } = lid;
    leden[naam] = {
      ...rest,
      kanaal,
      aantal: 0,
      tijden: [],
      sinds: nu,
    };
  }
  if (!gewijzigd) return state;
  return metRevisie(state, { leden });
}

export function sluitPortofoon(
  _definitie: PortofoonDefinitie,
  state: PortofoonState,
  _nu = Date.now(),
): PortofoonState {
  if (state.status === "gesloten") return state;
  return metRevisie(state, { status: "gesloten" });
}

export function portofoonTranscript(
  definitie: PortofoonDefinitie,
  state: PortofoonState,
  _nu = Date.now(),
): string {
  const regels = [
    `Portofoon: ${definitie.naam}`,
    `Kanaal: ${definitie.kanaal || "de kamercode van deze sessie"}`,
    `Status: ${state.status}`,
    "",
  ];
  for (const bericht of state.berichten) {
    const datum = new Date(bericht.tijd);
    const tijd = `${String(datum.getHours()).padStart(2, "0")}:${String(
      datum.getMinutes(),
    ).padStart(2, "0")}`;
    const bijlage = bericht.bijlage
      ? ` [Bestand: ${bericht.bijlage.bestandsnaam}, ${bericht.bijlage.alt}]`
      : "";
    if (bericht.soort === "systeem") {
      regels.push(`${tijd} · ${bericht.tekst}`);
    } else {
      regels.push(
        `${tijd} · ${bericht.van ?? "Anoniem"}: ${bericht.tekst}${bijlage}`,
      );
    }
  }
  return `${regels.join("\n")}\n`;
}
