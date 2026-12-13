import type { ToolInstance, ToolMeta, ToolModule, Rol } from "../core/types";
import { FORMAAT_SCHEMAS } from "../core/widm/schemas";
import type { FormaatToolId } from "../core/widm/schemas";

function maakInstantie(id: string, naam: string): ToolInstance {
  return {
    state: () => ({ toolId: id, naam }),
    load: () => {},
    summary: () => naam,
    commands: {},
  };
}

function maakModule(
  id: FormaatToolId,
  meta: Omit<ToolMeta, "id">,
): ToolModule {
  return {
    meta: { id, ...meta },
    schema: FORMAAT_SCHEMAS[id],
    create(_ctx, waarden): ToolInstance {
      const naam =
        typeof waarden.naam === "string" && waarden.naam.trim()
          ? waarden.naam.trim()
          : meta.naam;
      return maakInstantie(id, naam);
    },
  };
}

const spelleider: Rol[] = ["spelleider"];
const samen: Rol[] = ["spelleider", "speler"];

export const potModule = maakModule("pot", {
  naam: "Pot en penningmeester",
  blurb: "Houd de pot, de penningmeester en elke geldboeking bij.",
  familie: "spel",
  rollen: spelleider,
  heeftWeergave: true,
  tags: ["pot", "geld", "penningmeester", "schuld", "betaling"],
});

export const troevenModule = maakModule("troeven", {
  naam: "Troeven",
  blurb: "Jokers, vrijstellingen, pasvragen en verdubbelaars per speler.",
  familie: "spel",
  rollen: spelleider,
  heeftWeergave: true,
  tags: ["joker", "vrijstelling", "pasvraag", "verdubbelaar", "inzet"],
});

export const afvallersModule = maakModule("afvallers", {
  naam: "Afvallers",
  blurb: "Houd bij wie al afgevallen is en wie nog meedoet.",
  familie: "spel",
  rollen: spelleider,
  heeftWeergave: true,
  tags: ["afvaller", "eliminatie", "spelers"],
});

export const veilingModule = maakModule("veiling", {
  naam: "Veiling",
  blurb: "Veil een joker, vrijstelling of iets anders aan de hoogste bieder.",
  familie: "spel",
  rollen: spelleider,
  heeftWeergave: true,
  tags: ["veiling", "bod", "geld", "kavel"],
});

export const koffersModule = maakModule("koffers", {
  naam: "Koffers",
  blurb: "Laat spelers koffers kiezen, openen, ruilen of stelen.",
  familie: "spel",
  rollen: spelleider,
  heeftWeergave: true,
  tags: ["koffer", "geld", "keuze", "ruilen"],
});

export const bommenModule = maakModule("bommen", {
  naam: "Bommen",
  blurb: "Een tikkende bom met een geldbedrag eraan.",
  familie: "spel",
  rollen: spelleider,
  heeftWeergave: true,
  tags: ["bom", "klok", "geld", "spanning"],
});

export const dilemmaModule = maakModule("dilemma", {
  naam: "Dilemma's",
  blurb: "Laat de groep kiezen tussen twee opties met gevolgen.",
  familie: "spel",
  rollen: spelleider,
  heeftWeergave: true,
  tags: ["dilemma", "keuze", "gevolg"],
});

export const juryModule = maakModule("jury", {
  naam: "Jury",
  blurb: "Laat afgevallen spelers of finalisten meestemmen.",
  familie: "spel",
  rollen: spelleider,
  heeftWeergave: true,
  tags: ["jury", "stem", "finale", "afgevallen"],
});

export const inzendingModule = maakModule("inzending", {
  naam: "Inzendingen",
  blurb: "Foto's, video's en audio inzamelen en beoordelen.",
  familie: "opdracht",
  rollen: samen,
  heeftWeergave: true,
  tags: ["foto", "video", "audio", "inzending", "beoordeling"],
});

export const verhoorModule = maakModule("verhoor", {
  naam: "Verhoor",
  blurb: "Stel de mol of een speler vragen, met of zonder leugens.",
  familie: "opdracht",
  rollen: samen,
  heeftWeergave: true,
  tags: ["vraag", "verhoor", "mol", "leugen", "antwoord"],
});
