import type { WidmPakket, WidmTool } from "../widm";

/**
 * De testloop laat een maker de opdrachten controleren zonder echte namen of
 * een echte mol. Het is bewust geen sessie: er wordt niets opgeslagen en er
 * gaat geen netwerkverbinding open. De loop controleert alleen wat in het
 * pakket staat en wat een spelleider handmatig moet proberen.
 */
export type TestloopStatus = "klaar" | "aandacht" | "ontbreekt";

export interface TestloopStap {
  id: string;
  opdracht: string;
  tool: string;
  toolNaam: string;
  /** Of de gebruiker deze stap in de testloop al bekeek. */
  klaar: boolean;
  /** Wat de spelleider moet controleren voordat de avond begint. */
  controle: string;
  /** Veilige samenvatting van de instellingen, zonder antwoorden of namen. */
  waarde: string;
  status: TestloopStatus;
}

export interface TestloopTotalen {
  opdrachten: number;
  tools: number;
  spelers: number;
  /** De som van de potten van alle opdrachten, in euro's. */
  pot: number;
  /** Verwachte duur in milliseconden. */
  duur: number;
}

export interface Testloop {
  spelers: string[];
  stappen: TestloopStap[];
  totalen: TestloopTotalen;
  waarschuwingen: string[];
  status: TestloopStatus;
}

const CONTROLES: Record<string, string> = {
  timer: "Start de timer en kijk of hij aftelt, pauzeert en stopt.",
  test: "Beantwoord één vraag goed en één vraag fout.",
  code: "Probeer een fout antwoord en daarna de juiste code.",
  schermen: "Open het scherm en wissel twee scènes.",
  executie: "Kies een afvaller en doorloop de onthulling.",
  spellen: "Boek geld in de pot en draai de actie terug.",
  portofoon: "Stuur een bericht en kijk of het aankomt.",
  hoofdkwartier: "Open een kanaal en test beeld en geluid.",
  mol: "Controleer een rolcode en een hint.",
  spelleider: "Start en stop een opdracht vanuit het draaiboek.",
  speurtocht: "Los één checkpoint op met de gekozen modus.",
  foto: "Lever een testfoto in en beoordeel hem.",
  video: "Lever een testvideo in en beoordeel hem.",
  knop: "Druk met twee schermen en kijk wie wint.",
  biecht: "Stuur één antwoord en bekijk het resultaat.",
  molboekje: "Vul één notitie in en exporteer het boekje.",
  hints: "Koop één hint en kijk of de prijs klopt.",
  media: "Start de leader en wissel een moment.",
  productie: "Vink één taak af en print de checklist.",
};

const VEREISTE_RECORDS: Record<string, { soort: string; meervoud: string }> = {
  test: { soort: "vraag", meervoud: "vragen" },
  code: { soort: "slot", meervoud: "sloten" },
  schermen: { soort: "scherm", meervoud: "schermen" },
  speurtocht: { soort: "checkpoint", meervoud: "checkpoints" },
  foto: { soort: "opdracht", meervoud: "opdrachten" },
  video: { soort: "opdracht", meervoud: "opdrachten" },
  hints: { soort: "hint", meervoud: "hints" },
};

function alsGetal(
  waarden: Record<string, unknown>,
  ...sleutels: string[]
): number | undefined {
  for (const sleutel of sleutels) {
    const waarde = waarden[sleutel];
    if (typeof waarde === "number" && Number.isFinite(waarde)) return waarde;
    if (typeof waarde === "string" && waarde.trim()) {
      const getal = Number(waarde);
      if (Number.isFinite(getal)) return getal;
    }
  }
  return undefined;
}

function alsTekst(
  waarden: Record<string, unknown>,
  ...sleutels: string[]
): string | undefined {
  for (const sleutel of sleutels) {
    const waarde = waarden[sleutel];
    if (typeof waarde === "string" && waarde.trim()) return waarde.trim();
    if (typeof waarde === "boolean") return waarde ? "ja" : "nee";
  }
  return undefined;
}

function alsLijst(
  waarden: Record<string, unknown>,
  ...sleutels: string[]
): unknown[] | undefined {
  for (const sleutel of sleutels) {
    const waarde = waarden[sleutel];
    if (Array.isArray(waarde)) return waarde;
  }
  return undefined;
}

/** Korte duur voor de samenvatting: 90 seconden wordt 1m30, 2 uur wordt 2u. */
export function formatteerTestloopDuur(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return "0m";
  const totaalSeconden = Math.round(ms / 1000);
  const uren = Math.floor(totaalSeconden / 3600);
  const minuten = Math.floor((totaalSeconden % 3600) / 60);
  const seconden = totaalSeconden % 60;
  if (uren > 0) {
    return `${uren}u${minuten > 0 ? `${minuten}m` : ""}`;
  }
  if (minuten > 0) {
    return `${minuten}m${seconden > 0 ? `${seconden}s` : ""}`;
  }
  return `${seconden}s`;
}

function aantalRecords(tool: WidmTool, soort: string): number {
  return tool.records.filter((record) => record.soort === soort).length;
}

function telBoolean(tool: WidmTool, sleutel: string): boolean | undefined {
  const waarde = tool.waarden[sleutel];
  return typeof waarde === "boolean" ? waarde : undefined;
}

/**
 * Maakt een veilige samenvatting. Antwoorden, codes, namen en geheimen blijven
 * bewust weg; de testloop is geen spiekbriefje.
 */
export function vatTestloopToolSamen(tool: WidmTool): string {
  if (Object.keys(tool.waarden).length === 0 && tool.records.length === 0) {
    return "Alleen standaardwaarden";
  }

  switch (tool.type) {
    case "timer": {
      const duur = alsGetal(tool.waarden, "duur", "fases");
      const modus = alsTekst(tool.waarden, "modus", "interactief");
      const faseAantal = alsLijst(tool.waarden, "fases")?.length;
      const delen = [
        duur !== undefined && duur > 0
          ? `Duur ${formatteerTestloopDuur(duur)}`
          : undefined,
        modus ? `Modus ${modus}` : undefined,
        faseAantal ? `${faseAantal} fases` : undefined,
      ].filter((deel): deel is string => Boolean(deel));
      return delen.length > 0 ? delen.join(" · ") : "Standaardtimer";
    }
    case "test": {
      const vragen = tool.records.filter((record) => record.soort === "vraag").length;
      const tijd = alsGetal(tool.waarden, "maximaletijd");
      const winst = alsTekst(tool.waarden, "winst");
      return [
        `${vragen} ${vragen === 1 ? "vraag" : "vragen"}`,
        tijd ? `Maximale tijd ${formatteerTestloopDuur(tijd)}` : undefined,
        winst ? `Winst ${winst}` : undefined,
      ]
        .filter((deel): deel is string => Boolean(deel))
        .join(" · ");
    }
    case "code": {
      const sloten = aantalRecords(tool, "slot");
      const volgorde = alsLijst(tool.waarden, "volgorde")?.length;
      return [
        `${sloten} ${sloten === 1 ? "slot" : "sloten"}`,
        volgorde ? `Volgorde ${volgorde}` : undefined,
      ]
        .filter((deel): deel is string => Boolean(deel))
        .join(" · ");
    }
    case "schermen": {
      const schermen = aantalRecords(tool, "scherm");
      const automatisch = telBoolean(tool, "automatisch");
      return [
        `${schermen} ${schermen === 1 ? "scherm" : "schermen"}`,
        automatisch === undefined
          ? undefined
          : automatisch
            ? "Automatisch"
            : "Handmatig",
      ]
        .filter((deel): deel is string => Boolean(deel))
        .join(" · ");
    }
    case "executie": {
      const afvallers = alsGetal(tool.waarden, "afvallers");
      const volgorde = alsTekst(tool.waarden, "volgorde");
      return [
        afvallers !== undefined ? `${afvallers} afvaller(s)` : undefined,
        volgorde ? `Volgorde ${volgorde}` : undefined,
      ]
        .filter((deel): deel is string => Boolean(deel))
        .join(" · ");
    }
    case "spellen": {
      const jokers = aantalRecords(tool, "joker");
      const koffers = aantalRecords(tool, "koffer");
      const veilingen = aantalRecords(tool, "veiling");
      const potdoel = alsGetal(tool.waarden, "potdoel");
      const delen = [
        potdoel ? `Potdoel ${potdoel}` : undefined,
        jokers ? `${jokers} joker(s)` : undefined,
        veilingen ? `${veilingen} veiling(en)` : undefined,
        koffers ? `${koffers} koffer(s)` : undefined,
      ].filter((deel): deel is string => Boolean(deel));
      return delen.length > 0 ? delen.join(" · ") : "Standaardspellen";
    }
    case "portofoon": {
      const kanaal = alsTekst(tool.waarden, "kanaal");
      const maximum = alsGetal(tool.waarden, "maximaleberichten");
      return [
        kanaal ? "Kanaal ingesteld" : "Standaardkanaal",
        maximum !== undefined
          ? maximum === 0
            ? "Geen berichtlimiet"
            : `${maximum} berichten`
          : undefined,
      ]
        .filter((deel): deel is string => Boolean(deel))
        .join(" · ");
    }
    case "hoofdkwartier": {
      const kanalen = aantalRecords(tool, "kanaal");
      const video = telBoolean(tool, "video");
      return [
        `${kanalen} ${kanalen === 1 ? "kanaal" : "kanalen"}`,
        video === undefined ? undefined : video ? "Video aan" : "Video uit",
      ]
        .filter((deel): deel is string => Boolean(deel))
        .join(" · ");
    }
    case "mol": {
      const hints = aantalRecords(tool, "hint");
      const geheimen = aantalRecords(tool, "geheim");
      const codes = alsGetal(tool.waarden, "codes");
      return [
        hints ? `${hints} hint(s)` : undefined,
        geheimen ? `${geheimen} geheim(en)` : undefined,
        codes !== undefined ? `${codes} rolcode(s)` : undefined,
      ]
        .filter((deel): deel is string => Boolean(deel))
        .join(" · ") || "Standaardrollen";
    }
    case "speurtocht": {
      const checkpoints = aantalRecords(tool, "checkpoint");
      const modus = alsTekst(tool.waarden, "modus");
      return [
        `${checkpoints} ${checkpoints === 1 ? "checkpoint" : "checkpoints"}`,
        modus ? `Modus ${modus}` : undefined,
      ]
        .filter((deel): deel is string => Boolean(deel))
        .join(" · ");
    }
    case "foto":
    case "video": {
      const opdrachten = aantalRecords(tool, "opdracht");
      return `${opdrachten} ${opdrachten === 1 ? "opdracht" : "opdrachten"}`;
    }
    case "knop": {
      const rondes = aantalRecords(tool, "ronde");
      return `${rondes} ${rondes === 1 ? "ronde" : "rondes"}`;
    }
    case "biecht": {
      const vragen = aantalRecords(tool, "vraag");
      const modus = alsTekst(tool.waarden, "modus");
      return [
        `${vragen} ${vragen === 1 ? "vraag" : "vragen"}`,
        modus ? `Modus ${modus}` : undefined,
      ]
        .filter((deel): deel is string => Boolean(deel))
        .join(" · ");
    }
    case "molboekje": {
      const rondes = aantalRecords(tool, "ronde");
      return `${rondes} ${rondes === 1 ? "ronde" : "rondes"}`;
    }
    case "hints": {
      const hints = aantalRecords(tool, "hint");
      return `${hints} ${hints === 1 ? "hint" : "hints"}`;
    }
    case "media": {
      const momenten = aantalRecords(tool, "moment");
      return `${momenten} ${momenten === 1 ? "moment" : "momenten"}`;
    }
    case "productie": {
      const taken = aantalRecords(tool, "taak");
      const materiaal = aantalRecords(tool, "materiaal");
      return [
        taken ? `${taken} taak/taken` : undefined,
        materiaal ? `${materiaal} materiaal` : undefined,
      ]
        .filter((deel): deel is string => Boolean(deel))
        .join(" · ") || "Standaardproductie";
    }
    default: {
      const waarden = Object.keys(tool.waarden).length;
      const records = tool.records.length;
      return [
        waarden ? `${waarden} instelling(en)` : undefined,
        records ? `${records} record(s)` : undefined,
      ]
        .filter((deel): deel is string => Boolean(deel))
        .join(" · ") || "Alleen standaardwaarden";
    }
  }
}

function controleVoor(tool: WidmTool): string {
  return (
    CONTROLES[tool.type] ??
    "Open het hulpmiddel en probeer de belangrijkste knop."
  );
}

function statusVanTool(
  tool: WidmTool,
  dubbel: boolean,
): { status: TestloopStatus; waarschuwing?: string } {
  const vereist = VEREISTE_RECORDS[tool.type];
  if (vereist) {
    const aantal = tool.records.filter(
      (record) => record.soort === vereist.soort,
    ).length;
    if (aantal === 0) {
      return {
        status: "ontbreekt",
        waarschuwing: `${tool.naam} heeft nog geen ${vereist.meervoud}`,
      };
    }
  }

  if (dubbel) {
    return {
      status: "aandacht",
      waarschuwing: `Er staat meer dan één ${tool.naam}`,
    };
  }

  if (Object.keys(tool.waarden).length === 0 && tool.records.length === 0) {
    return {
      status: "aandacht",
      waarschuwing: `${tool.naam} gebruikt alleen standaardwaarden`,
    };
  }

  return { status: "klaar" };
}

function statusVoorAlles(stappen: readonly TestloopStap[]): TestloopStatus {
  if (stappen.length === 0) return "ontbreekt";
  if (stappen.some((stap) => stap.status === "ontbreekt")) return "ontbreekt";
  if (stappen.some((stap) => stap.status === "aandacht")) return "aandacht";
  return "klaar";
}

export function maakTestloop(pakket: WidmPakket): Testloop {
  const aantal = Math.max(4, Math.min(8, pakket.spelers.length));
  const spelers = Array.from(
    { length: aantal },
    (_waarde, index) => `Speler ${index + 1}`,
  );

  const stappen: TestloopStap[] = [];
  const waarschuwingen: string[] = [];
  let tools = 0;
  let pot = 0;
  let duur = 0;

  if (pakket.spelers.length === 0) {
    waarschuwingen.push(
      "Dit pakket heeft geen spelers. Voeg minstens twee spelers toe.",
    );
  }
  if (pakket.opdrachten.length === 0) {
    waarschuwingen.push("Dit pakket heeft nog geen opdrachten.");
  }

  for (const opdracht of pakket.opdrachten) {
    pot += opdracht.pot ?? 0;
    duur += opdracht.tijd ?? 0;

    if (opdracht.tools.length === 0) {
      stappen.push({
        id: `${opdracht.id}-leeg`,
        opdracht: opdracht.naam,
        tool: "",
        toolNaam: "Geen hulpmiddel",
        klaar: false,
        controle: "Voeg een hulpmiddel toe of haal deze lege opdracht weg.",
        waarde: "Geen hulpmiddelen ingesteld",
        status: "ontbreekt",
      });
      waarschuwingen.push(
        `Opdracht ${opdracht.naam} heeft geen hulpmiddelen.`,
      );
      continue;
    }

    const perType = new Map<string, number>();
    for (const tool of opdracht.tools) {
      perType.set(tool.type, (perType.get(tool.type) ?? 0) + 1);
    }

    for (const tool of opdracht.tools) {
      tools += 1;
      const dubbel = (perType.get(tool.type) ?? 0) > 1;
      const uitkomst = statusVanTool(tool, dubbel);
      if (uitkomst.waarschuwing) {
        waarschuwingen.push(
          `${uitkomst.waarschuwing.replace(/\.$/, "")} in opdracht ${opdracht.naam}.`,
        );
      }

      stappen.push({
        id: `${opdracht.id}-${tool.id}`,
        opdracht: opdracht.naam,
        tool: tool.type,
        toolNaam: tool.naam,
        klaar: false,
        controle: controleVoor(tool),
        waarde: vatTestloopToolSamen(tool),
        status: uitkomst.status,
      });
    }
  }

  const verwachteDuur =
    typeof pakket.duur === "number" && pakket.duur > 0 ? pakket.duur : duur;

  return {
    spelers,
    stappen,
    totalen: {
      opdrachten: pakket.opdrachten.length,
      tools,
      spelers: pakket.spelers.length,
      pot,
      duur: verwachteDuur,
    },
    waarschuwingen: [...new Set(waarschuwingen)],
    status: statusVoorAlles(stappen),
  };
}

export function testloopSamenvatting(loop: Testloop): string {
  const { opdrachten, tools, spelers, pot, duur } = loop.totalen;
  const laatste = loop.stappen.at(-1);
  const staart = laatste ? ` Laatste stap: ${laatste.toolNaam}.` : "";
  return `${opdrachten} opdrachten, ${tools} hulpmiddelen, ${spelers} spelers, pot ${pot}. Verwachte duur ${formatteerTestloopDuur(duur)}.${staart}`;
}
