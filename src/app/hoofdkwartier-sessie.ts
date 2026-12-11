/**
 * Het hoofdkwartier hoort bij de sessie. Meerdere controlekamers kunnen
 * tegelijk open zijn, elk met eigen kanalen, camera's, chat en opnames.
 * Stoppen verplaatst een kamer naar het archief, zodat de herinneringen
 * blijven bestaan.
 */
import {
  ALGEMEEN_KANAAL,
  hoofdkwartierDefinitieVanWaarden,
  hoofdkwartierProjectie,
  hoofdkwartierTranscript,
  type HoofdkwartierDefinitie,
  type HoofdkwartierProjectie,
} from "../core/hoofdkwartier";
import type { WidmSessieBestand } from "../core/formaten/sessie";
import type { HoofdkwartierChatHerinnering } from "../core/herinneringen";
import {
  actieveMap,
  hoofdkwartierArchiefVanSessie,
  hoofdkwartierSessiesVanSessie,
  hoofdkwartierenVanSessie,
} from "./hoofdkwartier-sessie-lezen";

export * from "./hoofdkwartier-sessie-lezen";
export * from "./hoofdkwartier-sessie-kamer";
export * from "./hoofdkwartier-sessie-apparaten";
export * from "./hoofdkwartier-sessie-berichten";
export * from "./hoofdkwartier-sessie-opnames";

export function hoofdkwartierChatsVanSessie(
  sessie: WidmSessieBestand | null | undefined,
): HoofdkwartierChatHerinnering[] {
  const definities = new Map(
    hoofdkwartierenVanSessie(sessie).map((def) => [def.toolId, def]),
  );
  const alle = [
    ...hoofdkwartierSessiesVanSessie(sessie),
    ...hoofdkwartierArchiefVanSessie(sessie),
  ];
  const resultaat: HoofdkwartierChatHerinnering[] = [];
  for (const item of alle) {
    const toolNaam = definities.get(item.toolId)?.naam ?? "Hoofdkwartier";
    for (const bericht of item.state.berichten) {
      const kanaal = item.state.kanalen[bericht.kanaalId];
      resultaat.push({
        toolId: item.toolId,
        toolNaam,
        kanaalNaam:
          bericht.kanaalId === ALGEMEEN_KANAAL
            ? "Mededeling"
            : (kanaal?.naam ?? bericht.kanaalId),
        bericht,
      });
    }
  }
  return resultaat;
}

export function hoofdkwartierTranscriptSessie(
  sessie: WidmSessieBestand,
  toolId: string,
): string | undefined {
  const kamer =
    actieveMap(sessie)[toolId] ??
    hoofdkwartierArchiefVanSessie(sessie)
      .filter((item) => item.toolId === toolId)
      .at(-1);
  return kamer ? hoofdkwartierTranscript(kamer.state) : undefined;
}

/** De projecties voor één camera-apparaat, over alle open kamers. */
export function hoofdkwartierProjectiesVoorSessie(
  sessie: WidmSessieBestand,
  apparaatId: string,
): HoofdkwartierProjectie[] {
  return hoofdkwartierSessiesVanSessie(sessie).map((kamer) =>
    hoofdkwartierProjectie(kamer.state, apparaatId),
  );
}

/**
 * Een controlekamer die niet in het pakket staat kan toch in de sessie
 * belanden. Deze helper maakt dan een lege definitie, zodat de host hem kan
 * openen of exporteren.
 */
export function legeHoofdkwartierDefinitie(
  toolId: string,
): HoofdkwartierDefinitie {
  return hoofdkwartierDefinitieVanWaarden(
    { kanalen: 0 },
    { toolId, toolNaam: "Hoofdkwartier", naam: "Hoofdkwartier" },
  );
}
