import type { RecordSchema, ToolSchema, VeldDef } from "../../types";
import { blok, duur, getal, jaNee, keuze, lijst, record, tekst } from "./basis";

/** Eén hulpmiddel voor foto's, video's en audio. De keuze bepaalt wat mag. */
export function inzendingSchema(soort: "Foto" | "Video" | "Audio" | "Alles"): ToolSchema {
  const sleutels: Record<string, VeldDef> = {
    naam: tekst("Naam", {
      help: "De naam van dit hulpmiddel, zodat je het in de editor herkent.",
    }),
    soort: keuze(
      "Soort",
      ["Foto", "Video", "Audio", "Foto en video", "Alles"],
      soort,
      {
        help: "Wat spelers mogen inzenden. Kies Alles voor foto, video en audio door elkaar.",
      },
    ),
    opdracht: blok("Opdracht", {
      help: "De opdracht die spelers in het kort op hun scherm zien.",
    }),
    beoordeling: keuze(
      "Beoordeling",
      ["Cijfers", "Winnaar", "Beide"],
      "Cijfers",
      {
        help: "Cijfers geeft elk beeld een punt. Winnaar kiest één beste inzending. Beide mag ook.",
      },
    ),
    maxinzendingen: getal("MaxInzendingen", {
      default: 100,
      min: 1,
      help: "Hoeveel inzendingen er in totaal binnen mogen komen. Maximaal 100.",
    }),
    maxgrootte: getal("MaxGrootte", {
      default: 20,
      min: 1,
      help: "De maximale bestandsgrootte per inzending in MB. Maximaal 20.",
    }),
    toonnamen: jaNee("ToonNamen", true, {
      help: "Zet aan als iedereen ziet wie een inzending maakte. Zet uit voor een blinde beoordeling.",
    }),
    maxduur: duur("MaxDuur", {
      default: 30_000,
      help: "De maximale lengte van een video of audio-opname, bijvoorbeeld 30s.",
    }),
  };
  return {
    sleutels,
    records: {
      opdracht: record("Opdracht", "Opdracht", {
        tekst: blok("Tekst", {
          help: "Wat spelers precies moeten maken of inzenden.",
        }),
        punten: getal("Punten", {
          default: 1,
          min: 0,
          help: "Hoeveel punten een goede inzending oplevert.",
        }),
        voor: tekst("Voor", {
          default: "Iedereen",
          help: "Wie deze opdracht krijgt. Leeg of Iedereen betekent de hele groep.",
        }),
        verplicht: jaNee("Verplicht", false, {
          help: "Zet aan als niemand verder mag voordat deze inzending binnen is.",
        }),
      }),
    },
  };
}

export const inzending = inzendingSchema("Alles");
export const foto = inzendingSchema("Foto");
export const video = inzendingSchema("Video");
