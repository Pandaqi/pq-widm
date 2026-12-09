/**
 * Wat mag een speler zien? Nooit de namen van anderen in anonieme modus en
 * nooit meer dan de recente berichten. De host ziet alles in het paneel.
 */
import { normaliseer } from "../widm/normaliseer";
import { MAX_PROJECTIE_BERICHTEN, portofoonStijl } from "./kern";
import type {
  PortofoonDefinitie,
  PortofoonProjectie,
  PortofoonState,
} from "./types";

export interface PortofoonProjectieOpties {
  host?: boolean;
  /** Welk kanaal de kijker ziet. Zonder waarde ziet de host alle kanalen. */
  kanaal?: string;
  kanaalNaam?: string | null;
  kanaalActief?: boolean;
}

export function portofoonProjectie(
  definitie: PortofoonDefinitie,
  state: PortofoonState,
  kijker: string,
  opties: PortofoonProjectieOpties = {},
): PortofoonProjectie {
  const host = opties.host === true;
  const lidnaam =
    Object.keys(state.leden).find(
      (naam) => normaliseer(naam) === normaliseer(kijker),
    ) ?? null;
  const lid = lidnaam ? state.leden[lidnaam] : undefined;
  const filter = host ? opties.kanaal : (lid?.kanaal ?? "");
  const alle = filter === undefined
    ? state.berichten
    : state.berichten.filter(
        (bericht) => (bericht.kanaal ?? "") === filter,
      );

  let zichtbaar = alle;
  let ouderSet = new Set<string>();
  if (!host && lid) {
    const ouder = alle.filter((bericht) => bericht.tijd < lid.sinds);
    const nieuw = alle.filter((bericht) => bericht.tijd >= lid.sinds);
    const geschiedenis =
      definitie.geschiedenis === 0 ? [] : ouder.slice(-definitie.geschiedenis);
    ouderSet = new Set(geschiedenis.map((bericht) => bericht.id));
    zichtbaar = [...geschiedenis, ...nieuw].slice(-MAX_PROJECTIE_BERICHTEN);
  } else if (!host) {
    zichtbaar =
      definitie.geschiedenis === 0
        ? []
        : alle.slice(-definitie.geschiedenis);
    ouderSet = new Set(zichtbaar.map((bericht) => bericht.id));
  } else if (alle.length > 200) {
    zichtbaar = alle.slice(-200);
  }

  const andereLeden = lidnaam
    ? Object.entries(state.leden).filter(
        ([naam, ander]) =>
          normaliseer(naam) !== normaliseer(lidnaam) &&
          (filter === undefined || (ander.kanaal ?? "") === filter),
      )
    : [];

  const berichten = zichtbaar.map((bericht) => {
    const eigen =
      !host &&
      bericht.soort === "speler" &&
      bericht.van !== null &&
      lidnaam !== null &&
      normaliseer(bericht.van) === normaliseer(lidnaam);
    const stijlIndex =
      bericht.van !== null ? state.stijlen[bericht.van] : undefined;
    const stijl =
      stijlIndex === undefined || bericht.soort === "systeem"
        ? null
        : portofoonStijl(stijlIndex);
    const eigenStijl = eigen && lid ? { kleur: lid.kleur, symbool: lid.symbool } : stijl;

    return {
      id: bericht.id,
      soort: bericht.soort,
      van:
        bericht.soort === "systeem"
          ? null
          : host || eigen
            ? bericht.van
            : definitie.anoniem
              ? null
              : bericht.van,
      kleur: eigenStijl?.kleur ?? null,
      symbool: eigenStijl?.symbool ?? null,
      tekst: bericht.tekst,
      tijd: bericht.tijd,
      eigen,
      eerder: ouderSet.has(bericht.id),
      ...(bericht.bijlage ? { bijlage: { ...bericht.bijlage } } : {}),
      ...(eigen && bericht.soort === "speler"
        ? {
            afgeleverd: andereLeden.filter(
              ([, ander]) => (ander.gezienTot ?? 0) >= bericht.tijd,
            ).length,
            ontvangers: andereLeden.length,
          }
        : {}),
    };
  });

  return {
    versie: 1,
    id: definitie.toolId,
    naam: definitie.naam,
    kanaal: filter ?? "",
    kanaalNaam: opties.kanaalNaam ?? null,
    kanaalActief: opties.kanaalActief ?? false,
    anoniem: definitie.anoniem,
    status: state.status,
    berichten,
    aantal: alle.length,
    maxBerichten: definitie.maximaleBerichten,
    snelheid: definitie.snelheid,
    moderatie: definitie.moderatie,
    geschiedenis: definitie.geschiedenis,
    afbeeldingen: definitie.afbeeldingen,
    video: definitie.video,
    audio: definitie.audio,
    jij:
      !host && lid && lidnaam
        ? {
            naam: lidnaam,
            kleur: lid.kleur,
            symbool: lid.symbool,
            aantal: lid.aantal,
            magNog:
              definitie.maximaleBerichten > 0
                ? Math.max(0, definitie.maximaleBerichten - lid.aantal)
                : null,
            gedempt: lid.gedempt,
          }
        : null,
    revisie: state.revisie,
  };
}
