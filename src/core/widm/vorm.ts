import type { ToolSchema, VeldDef } from "../types";
import {
  OPDRACHT_VELDEN,
  PAKKET_VELDEN,
  SPELER_VELDEN,
  formaatNaam,
  formaatSchema,
  FORMAAT_TOOLS,
} from "./schemas";
import type {
  WidmOpdracht,
  WidmPakket,
  WidmRecord,
  WidmSpeler,
  WidmTool,
} from "./types";
import { duurNaarTekst, leesDuur, leesKleur, leesLijst } from "./waarde";

/** Een leeg pakket met alleen de velden die het formaat nodig heeft. */
export function leegPakket(): WidmPakket {
  return {
    versie: 1,
    naam: "",
    thema: "basis",
    spelers: [],
    opdrachten: [],
    extra: {},
    extraSecties: [],
  };
}

/** Diepe kopie, zodat de vormstand nooit direct in het parse-resultaat schrijft. */
export function kloonPakket(pakket: WidmPakket): WidmPakket {
  if (typeof structuredClone === "function") {
    return structuredClone(pakket);
  }
  return JSON.parse(JSON.stringify(pakket)) as WidmPakket;
}

export function standaardWaarden(
  velden: Record<string, VeldDef>,
): Record<string, unknown> {
  const waarden: Record<string, unknown> = {};
  for (const [sleutel, veld] of Object.entries(velden)) {
    if (veld.default === undefined) continue;
    waarden[sleutel] = Array.isArray(veld.default)
      ? [...veld.default]
      : veld.default;
  }
  return waarden;
}

export interface VormOpties {
  schemas?: Record<string, ToolSchema>;
  toolNamen?: Record<string, string>;
}

function schemaVoor(type: string, opties: VormOpties): ToolSchema | undefined {
  return opties.schemas?.[type] ?? formaatSchema(type);
}

/** Maakt een tool met de standaardwaarden uit het schema. */
export function maakTool(
  type: string,
  gebruikt: ReadonlySet<string> = new Set<string>(),
  opties: VormOpties = {},
): WidmTool | undefined {
  const schema = schemaVoor(type, opties);
  if (!schema) return undefined;

  let id = type;
  let teller = 2;
  while (gebruikt.has(id)) {
    id = `${type}-${teller}`;
    teller += 1;
  }

  const typeNaam = opties.toolNamen?.[type] ?? formaatNaam(type) ?? type;
  return {
    id,
    type,
    typeNaam,
    naam: typeNaam,
    waarden: standaardWaarden(schema.sleutels),
    records: [],
    extra: {},
  };
}

/** Maakt een record van een bestaande tool, met de standaardwaarden. */
export function maakRecord(
  tool: WidmTool,
  soort: string,
  opties: VormOpties = {},
): WidmRecord | undefined {
  const schema = schemaVoor(tool.type, opties);
  const recordSchema = schema?.records[soort];
  if (!recordSchema) return undefined;
  return {
    soort,
    naam: `Nieuwe ${recordSchema.label.toLowerCase()}`,
    waarden: standaardWaarden(recordSchema.velden),
    extra: {},
  };
}

export function maakSpeler(naam: string): WidmSpeler {
  return { naam, extra: {} };
}

export function maakOpdracht(naam: string, id = "opdracht"): WidmOpdracht {
  return { id, naam, tools: [], extra: {} };
}

/** De tekst die een formulierveld toont. */
export function veldTekst(veld: VeldDef, waarde: unknown): string {
  switch (veld.type) {
    case "tekstblok":
      return typeof waarde === "string" ? waarde : "";
    case "lijst":
      return Array.isArray(waarde) ? waarde.map(String).join(" | ") : "";
    case "duur":
      return typeof waarde === "number" ? duurNaarTekst(waarde) : "";
    case "getal":
      return typeof waarde === "number" ? String(waarde) : "";
    case "jaNee":
      return waarde === true ? "Ja" : waarde === false ? "Nee" : "";
    case "kleur":
    case "keuze":
    case "verwijzing":
    case "tekst":
      return typeof waarde === "string" ? waarde : "";
    default:
      return "";
  }
}

export interface VeldUitkomst {
  ok: boolean;
  waarde?: unknown;
}

/** Leest de tekst uit een formulierveld naar de waarde van het formaat. */
export function veldWaarde(veld: VeldDef, tekst: string): VeldUitkomst {
  switch (veld.type) {
    case "tekstblok":
      return { ok: true, waarde: tekst === "" ? undefined : tekst };
    case "getal": {
      const genormaliseerd = tekst.trim().replace(",", ".");
      if (!genormaliseerd) return { ok: true, waarde: undefined };
      const getal = Number(genormaliseerd);
      if (!Number.isFinite(getal)) return { ok: false };
      if (veld.min !== undefined && getal < veld.min) return { ok: false };
      if (veld.max !== undefined && getal > veld.max) return { ok: false };
      return { ok: true, waarde: getal };
    }
    case "duur": {
      if (!tekst.trim()) return { ok: true, waarde: undefined };
      const milliseconden = leesDuur(tekst);
      return milliseconden === null
        ? { ok: false }
        : { ok: true, waarde: milliseconden };
    }
    case "lijst":
      return { ok: true, waarde: leesLijst(tekst) };
    case "kleur": {
      if (!tekst.trim()) return { ok: true, waarde: undefined };
      const kleur = leesKleur(tekst);
      return kleur ? { ok: true, waarde: kleur } : { ok: false };
    }
    case "keuze": {
      if (!tekst) return { ok: true, waarde: undefined };
      const gevonden = veld.waarden?.find(
        (waarde) => waarde.toLowerCase() === tekst.toLowerCase(),
      );
      return gevonden
        ? { ok: true, waarde: gevonden }
        : { ok: false };
    }
    case "verwijzing":
    case "tekst":
      return { ok: true, waarde: tekst === "" ? undefined : tekst };
    default:
      return { ok: true, waarde: undefined };
  }
}

export function stelVeld(
  doel: Record<string, unknown>,
  sleutel: string,
  waarde: unknown,
): void {
  if (waarde === undefined) {
    delete doel[sleutel];
  } else {
    doel[sleutel] = waarde;
  }
}

export type NormalisatieSoort =
  | "commentaar"
  | "legeRegel"
  | "notatie"
  | "volgorde";

export interface NormalisatieVerschil {
  soort: NormalisatieSoort;
  aantal: number;
  voorbeelden: string[];
}

function zonderCommentaar(regels: string[]): string[] {
  return regels
    .filter((regel) => {
      const schoon = regel.trim();
      return schoon !== "" && !schoon.startsWith("//");
    })
    .map((regel) => regel.trim());
}

/**
 * Vergelijkt de tekst van de gebruiker met de canonieke export. De uitkomst is
 * bedoeld om vóór het downloaden concreet te tonen wat er verandert.
 */
export function normaliseerVerschillen(
  origineel: string,
  canoniek: string,
): NormalisatieVerschil[] {
  const orig = origineel.replace(/\r\n/g, "\n").split("\n");
  const can = canoniek.replace(/\r\n/g, "\n").split("\n");
  const verschillen: NormalisatieVerschil[] = [];

  const commentaar = orig.filter((regel) => regel.trim().startsWith("//"));
  if (commentaar.length > 0) {
    verschillen.push({
      soort: "commentaar",
      aantal: commentaar.length,
      voorbeelden: commentaar.slice(0, 3).map((regel) => regel.trim()),
    });
  }

  const origLeeg = orig.filter((regel) => regel.trim() === "").length;
  const canLeeg = can.filter((regel) => regel.trim() === "").length;
  const verdwenenLeeg = Math.max(0, origLeeg - canLeeg);
  if (verdwenenLeeg > 0) {
    verschillen.push({
      soort: "legeRegel",
      aantal: verdwenenLeeg,
      voorbeelden: [],
    });
  }

  const origRegels = zonderCommentaar(orig);
  const canRegels = zonderCommentaar(can);
  const gelijkAlsVerzameling =
    origRegels.length === canRegels.length &&
    [...origRegels].sort().join("\n") === [...canRegels].sort().join("\n");

  if (gelijkAlsVerzameling) {
    if (origRegels.join("\n") !== canRegels.join("\n")) {
      verschillen.push({
        soort: "volgorde",
        aantal: 1,
        voorbeelden: ["De regels staan in een andere volgorde."],
      });
    }
    return verschillen;
  }

  const sleutelVan = (regel: string): string | null => {
    const pijl = regel.indexOf("=>");
    return pijl < 0 ? null : regel.slice(0, pijl).trim().toLowerCase();
  };
  const waardenVan = (regels: string[]): Map<string, string[]> => {
    const map = new Map<string, string[]>();
    for (const regel of regels) {
      const sleutel = sleutelVan(regel);
      if (sleutel === null) continue;
      const waarde = regel.slice(regel.indexOf("=>") + 2).trim();
      const lijst = map.get(sleutel) ?? [];
      lijst.push(waarde);
      map.set(sleutel, lijst);
    }
    return map;
  };

  const origWaarden = waardenVan(origRegels);
  const canWaarden = waardenVan(canRegels);
  const notatie: string[] = [];

  for (const [sleutel, waarden] of origWaarden) {
    const andere = canWaarden.get(sleutel);
    if (!andere) {
      notatie.push(`${sleutel} => ${waarden[0] ?? ""}`);
      continue;
    }
    const lengte = Math.max(waarden.length, andere.length);
    for (let index = 0; index < lengte; index += 1) {
      const oud = waarden[index] ?? "";
      const nieuw = andere[index] ?? "";
      if (oud !== nieuw) notatie.push(`${sleutel} => ${oud} → ${nieuw}`);
    }
  }

  if (notatie.length > 0) {
    verschillen.push({
      soort: "notatie",
      aantal: notatie.length,
      voorbeelden: notatie.slice(0, 5),
    });
  }

  return verschillen;
}

export interface ReferentieVeld {
  sleutel: string;
  label: string;
  type: string;
  verplicht: boolean;
  standaard?: string;
  waarden?: readonly string[];
  help?: string;
  min?: number;
  max?: number;
}

export interface ReferentieRecord {
  soort: string;
  label: string;
  velden: ReferentieVeld[];
}

export interface ReferentieTool {
  id: string;
  naam: string;
  beschrijving: string;
  velden: ReferentieVeld[];
  records: ReferentieRecord[];
  voorbeeld: string;
}

export interface Referentie {
  pakket: ReferentieVeld[];
  speler: ReferentieVeld[];
  opdracht: ReferentieVeld[];
  tools: ReferentieTool[];
}

function canoniekLabel(label: string): string {
  return label
    .trim()
    .split(/\s+/)
    .map((deel, index) =>
      index === 0 ? deel : deel.charAt(0).toUpperCase() + deel.slice(1),
    )
    .join("");
}

export function veldReferentie(
  velden: Record<string, VeldDef>,
): ReferentieVeld[] {
  return Object.entries(velden).map(([sleutel, veld]) => ({
    sleutel: canoniekLabel(veld.label) || sleutel,
    label: veld.label,
    type: veld.type,
    verplicht: veld.verplicht === true,
    ...(veld.default !== undefined
      ? { standaard: veldTekst(veld, veld.default) }
      : {}),
    ...(veld.waarden ? { waarden: veld.waarden } : {}),
    ...(veld.help ? { help: veld.help } : {}),
    ...(veld.min !== undefined ? { min: veld.min } : {}),
    ...(veld.max !== undefined ? { max: veld.max } : {}),
  }));
}

export const TOOL_BESCHRIJVINGEN: Record<string, string> = {
  timer: "Een klok voor een opdracht, met aftellen en waarschuwing.",
  test: "Vragen, antwoorden, troeven en scores.",
  schermen: "Berichten en scènes op het grote scherm.",
  code: "Sloten, codes en pogingen.",
  portofoon: "Chat binnen de sessie.",
  hoofdkwartier: "Camera's en audio tussen apparaten.",
  mol: "Hints en geheime opdrachten.",
  spelleider: "Draaiboek en bediening.",
  spellen: "Jokers, kas, veiling, koffers, bommen en de jury.",
  speurtocht: "Checkpoints met QR, GPS of een code, in een vaste volgorde.",
  foto: "Foto's inzamelen, beoordelen en één winnaar kiezen.",
  video: "Video's inzamelen, beoordelen en één winnaar kiezen.",
  knop: "Eén gedeeld scherm waarop spelers zo snel mogelijk drukken.",
  biecht: "Vragen aan de mol, zonder dat de mol verraden wordt.",
  molboekje: "Een privéboekje per speler dat de finale voedt.",
  hints: "Hints kopen met punten, geld of een joker.",
  media: "Een leader, muziek, ondertitels en sfeer op het scherm.",
  productie: "Draaiboek, materiaal, crew, locatie, budget en print voor de avond.",
};

export const TOOL_VOORBEELDEN: Record<string, string> = {
  timer: `### Timer
Naam => hoofdklok
Duur => 20m
Aftellen => Ja
Interactief => Stop
Waarschuwing => 2m
Fases => 5m | 10m | 5m
FaseNamen => Verkenning | Uitvoering | Eindspurt
Modus => Aftellen`,
  test: `### Test
Naam => De test van aflevering 1
Modus => Live
Punten => 1
Straf => 0
Winst => MeesteGoed
Troeven => Joker | AntwoordWeg | Overslaan
TroefPerSpeler => 1
Onthul => AanHetEind
Feedback => Ja
Terug => Ja
MaximaleTijd => 10m

#### Wie verliet als eerste de kamer?
Antwoorden => Tiamo | Noor | Bram
Correct => Noor

#### Hoeveel sleutels hingen er aan het bord?
Type => Getal
Correct => 3

#### Wat deed de mol tijdens de opdracht?
Antwoorden => Niets | Saboteerde de klok | Hielp mee
Correct => Saboteerde de klok
Uitleg => De mol draaide de klok terug.`,
  schermen: `### Schermen
Naam => Avondscherm
Volgorde => welkom | opdracht | uitslag
Automatisch => Nee
Loop => Nee
AutomatischDoor => Nee
TijdVertraging => 0s
TijdZichtbaar => 8s
Overgang => Zacht

#### Scherm: welkom
Soort => Tekst
Boodschap => >
  Welkom bij de avond.
Geluid => Gong
Notitie => Groeten doen en de deur dicht.

#### Scherm: opdracht
Soort => Beeld
Beeld => beelden/opdracht.webp
Alt => Een groot bord met de opdracht

#### Scherm: uitslag
Soort => Testuitslag`,
  executie: `### Executie
Naam => De executie
Weergave => Projector
Timing => Handmatig
Afvallers => 1
MolRegel => Ja
Volgorde => Ranglijst
OnthulMol => AanHetEind
TijdPerSpeler => 3s
TijdOnthulling => 2s
Geluid => Ja
Bron => Test
TieBreak => Spelleider
Vrijstelling => Geen
Comeback => Nee
Finale => Nee
Jury => Nee
Molbrief => Nee`,
  code: `### Code
Volgorde => hek

#### Slot: hek
Tekst => Voer de code van het hek in.
Code => 4711
Pogingen => 3`,
  portofoon: `### Portofoon
Kanaal => veld
Anoniem => Ja
MaximaleBerichten => 10`,
  hoofdkwartier: `### Hoofdkwartier
Kanalen => 4
Video => Ja
Audio => Nee
Opnemen => Ja`,

  mol: `### Mol
Rolcheck => Ja
Molpost => Ja
Hints => Ja
Hulpmiddelen => Ja
Codes => 1
MolpostLimiet => 3

#### Hint: De kluis
Hint => Tel de jaartallen op de poster op.
Voor => Noor
Na => 10m
Kosten => 0`,
  spelleider: `### Spelleider
Naam => Regie
PotDoel => 5000
PotStap => 100
Geluid => Ja
Noodknop => Bevestigen
Draaiboek => welkom | test | executie`,
  spellen: `### Spellen
Naam => Spellen
Munteenheid => euro
Kas => groep
PotDoel => 5000
Jokers => Ja
Vrijstellingen => Groen | Zwart | Groep
Pasvragen => Ja
Verdubbelaars => Ja
Veiling => Ja
Koffers => Ja
Bommen => Ja
Dilemmas => Ja
Penningmeester => Noor
Jury => Afgevallen
Finale => Ja

#### Joker: eerste joker
Aantal => 1
Waarde => 1 punt
Verhandelbaar => Ja

#### Vrijstelling: groene kaart
Soort => Groen
Voor => Noor
Verloopt => Ja

#### Koffer: koffer 3
Bedrag => 500
Open => Nee

#### Veiling: kavel 1
Kavel => Joker
Startbod => 100
Stap => 50
Gesloten => Nee

#### Bom: de rode knop
Tijd => 60s
Geld => 250
Zichtbaar => Ja

#### Dilemma: de deur
OptieA => De deur links
OptieB => De deur rechts
GevolgA => >
  De groep verliest 100 euro.
GevolgB => >
  De groep wint een joker.

#### Schuld: Noor
Speler => Noor
Bedrag => 100

#### Transactie: startpot
Van => bank
Naar => pot
Bedrag => 1000
Reden => Start`,
  speurtocht: `### Speurtocht
Naam => Zoektocht
Start => 52.0907, 5.1214
Eind => 52.0931, 5.1288
Radius => 30
Modus => QR
HintKosten => 1
Timer => 45m
Kaart => Ja
Volgorde => start | markt | brug | finish

#### Checkpoint: start
Locatie => 52.0907, 5.1214
Code => 4711
Tekst => >
  Zoek het bord met de jaartallen.
Hint => >
  Bij de kerk.
HintKosten => 1
Foto => Nee

#### Checkpoint: markt
Locatie => 52.0912, 5.1230
Code => 1932
Tekst => >
  Tel de kramen aan de noordkant.

#### Checkpoint: brug
Locatie => 52.0920, 5.1250
Code => Brug-42
Foto => Ja

#### Checkpoint: finish
Locatie => 52.0931, 5.1288
Code => 0000
Foto => Ja`,
  foto: `### Foto
Naam => Fotoreportage
Opdracht => >
  Maak drie foto's die samen het verhaal van de avond vertellen.
Beoordeling => Beide
MaxInzendingen => 20
MaxGrootte => 20
ToonNamen => Ja

#### Opdracht: de deur
Tekst => >
  Maak een foto van de deur waar je als eerste binnenkwam.
Punten => 2
Voor => Iedereen
Verplicht => Ja

#### Opdracht: het detail
Tekst => >
  Maak een foto van een detail dat niemand anders ziet.
Punten => 1`,
  video: `### Video
Naam => Videoreportage
Opdracht => >
  Film een scène van tien seconden.
Beoordeling => Winnaar
MaxInzendingen => 12
MaxGrootte => 20
MaxDuur => 10s
ToonNamen => Ja

#### Opdracht: de gang
Tekst => >
  Film de gang alsof je de mol volgt.
Punten => 2
Verplicht => Ja

#### Opdracht: de reactie
Tekst => >
  Film de reactie van de groep op de uitslag.
Punten => 1`,
  knop: `### Knop
Naam => De knop
Vraag => Wie drukt eerst?
Venster => 50ms
Onthul => NaAfloop
Beloning => 1 punt
Straf => 10 euro
Toetsen => 1 | 2 | 3
Geluid => Ja

#### Ronde: ronde 1
Vraag => Wie drukt eerst?
Beloning => 1 punt
Straf => 10 euro

#### Ronde: ronde 2
Vraag => Wie durft er nog te drukken?
Beloning => 2 punten`,
  biecht: `### Biecht
Naam => De biecht
Modus => WaarOnwaar
Liegen => Wissel
Kosten => 0
Betaal => Gratis
Hint => >
  De mol mag liegen.
MaxVragen => 2

#### Vraag: de sleutel
Vraag => >
  Ligt de sleutel in de kast?
Van => Noor
Onderwerp => De sleutel

#### Vraag: de gang
Vraag => >
  Ben je door de gang gelopen?
Van => Bram
Onderwerp => De gang`,
  molboekje: `### Molboekje
Naam => Molboekje
Reden => Ja
Export => Ja
Finale => Ja
Samenvatting => Beide

#### Ronde: ronde 1
Vraag => Wie verdenk je?

#### Ronde: ronde 2
Vraag => En nu?

#### Ronde: ronde 3
Vraag => Wie is de mol?`,
  hints: `### Hints
Naam => De hintwinkel
Munteenheid => euro
Puntennaam => punten

#### Hint: de deur
Tekst => >
  De sleutel hangt achter de deur.
Prijs => 1
Betaal => Geld
Moment => Na de eerste opdracht
Voor => Iedereen
Max => 2
Categorie => zoeken

#### Hint: de code
Tekst => >
  De code begint met 4.
Prijs => 1
Betaal => Punten
Max => 1
Categorie => code`,
  productie: `### Productie
Naam => De voorbereiding
Locatie => Buurthuis De Brug
Binnen => Ja
Budget => 150
Leeftijd => 16+
Groep => 40
Teams => 4
Presentatoren => 2
EHBO => Bram
Verzekering => Ja
Print => briefgeld | jokers | molboekjes
Checklist => kluis testen | enveloppen vullen

#### Taak: kluis testen
Wie => Bram
Wanneer => 18:00
Status => Open

#### Materiaal: enveloppen
Aantal => 4
Waar => balie

#### Crew: Tiamo
Rol => Spelleider
Telefoon => 0612345678

#### Budgetpost: briefgeld
Bedrag => 25
Soort => Kost`,
  media: `### Media
Naam => De opening
Leader => media/leader.mp4
Muziek => media/intro.mp3
Geluid => media/gong.mp3
Volume => 70
Ondertitels => media/leader.vtt
Sfeer => donker
Duur => 45s
Automatisch => Nee
Loop => Nee
Doel => Scherm

#### Moment: de brief
Soort => Molbrief
Beeld => media/foto/molbrief.webp
Alt => Een gesloten envelop
Op => 30s

#### Moment: de uitslag
Soort => RoodGroen
Tekst => De uitslag
Op => 40s`,
};

export function maakReferentie(opties: VormOpties = {}): Referentie {
  const tools: ReferentieTool[] = FORMAAT_TOOLS.map((tool) => ({
    id: tool.id,
    naam: tool.naam,
    beschrijving: TOOL_BESCHRIJVINGEN[tool.id] ?? "",
    velden: veldReferentie(tool.schema.sleutels),
    records: Object.entries(tool.schema.records).map(([soort, record]) => ({
      soort,
      label: record.label,
      velden: veldReferentie(record.velden),
    })),
    voorbeeld: TOOL_VOORBEELDEN[tool.id] ?? "",
  }));

  for (const [id, schema] of Object.entries(opties.schemas ?? {})) {
    if (tools.some((tool) => tool.id === id)) continue;
    tools.push({
      id,
      naam: opties.toolNamen?.[id] ?? id,
      beschrijving: "Een tool uit een geladen pakket.",
      velden: veldReferentie(schema.sleutels),
      records: Object.entries(schema.records).map(([soort, record]) => ({
        soort,
        label: record.label,
        velden: veldReferentie(record.velden),
      })),
      voorbeeld: "",
    });
  }

  return {
    pakket: veldReferentie(PAKKET_VELDEN),
    speler: veldReferentie(SPELER_VELDEN),
    opdracht: veldReferentie(OPDRACHT_VELDEN),
    tools,
  };
}

function cel(tekst: string): string {
  return tekst.replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

function veldTabel(velden: ReferentieVeld[]): string {
  const regels = [
    "| Sleutel | Type | Verplicht | Standaard | Waarden |",
    "|---------|------|-----------|-----------|---------|",
  ];
  for (const veld of velden) {
    const waarden = veld.waarden?.join(", ") ?? "";
    regels.push(
      `| \`${veld.sleutel}\` | ${veld.type} | ${veld.verplicht ? "ja" : "nee"} | ${
        veld.standaard ? cel(veld.standaard) : "geen"
      } | ${cel(waarden) || "geen"} |`,
    );
  }
  return regels.join("\n");
}

/**
 * De volledige toolreferentie als Markdown. De editor en de documentsite
 * gebruiken dezelfde bron, zodat een veld nooit op twee plekken anders staat.
 */
export function schrijfReferentieMarkdown(): string {
  const referentie = maakReferentie();
  const blokken: string[] = [
    "# Toolreferentie",
    "",
    "Je wilt weten welke sleutels een tool heeft. Deze pagina wordt uit dezelfde",
    "beschrijving gemaakt als de controle in de editor. Ze kan dus niet iets",
    "anders zeggen dan de app zelf.",
    "",
    "Je hoeft deze pagina niet van begin tot eind te lezen. Zoek de tool die je",
    "gebruikt en kijk in de tabel. Een voorbeeld staat eronder.",
    "",
    "## Zo lees je de tabellen",
    "",
    "- **Sleutel** is de naam die je in je tekst schrijft.",
    "- **Type** zegt wat je invult: tekst, een getal, een duur, ja/nee, een",
    "  keuze, een lijst, een kleur of een verwijzing.",
    "- **Verplicht** betekent dat de tool niet zonder die waarde werkt.",
    "- **Standaard** is wat de app gebruikt als je niets invult.",
    "- **Waarden** zijn de toegestane keuzes bij een keuzeveld.",
    "",
    "## Pakket, speler en opdracht",
    "",
    "### `# Pakket`",
    "",
    veldTabel(referentie.pakket),
    "",
    "### Speler",
    "",
    veldTabel(referentie.speler),
    "",
    "### Opdracht",
    "",
    veldTabel(referentie.opdracht),
    "",
    "## Tools",
    "",
  ];

  for (const tool of referentie.tools) {
    blokken.push(`### ${tool.naam}`, "");
    if (tool.beschrijving) blokken.push(tool.beschrijving, "");
    blokken.push(veldTabel(tool.velden), "");
    for (const record of tool.records) {
      blokken.push(`#### Eigenschap: ${record.label}`, "");
      blokken.push(veldTabel(record.velden), "");
    }
    if (tool.voorbeeld) {
      blokken.push("Voorbeeld:", "", "```text", tool.voorbeeld, "```", "");
    }
    blokken.push(
      "Werkt iets niet? Kijk naar de melding in de editor. De naam van de",
      "melding staat in de [formaatreferentie](/formaten/widm).",
      "",
    );
  }

  blokken.push(
    "## Voor ontwikkelaars",
    "",
    "Deze pagina wordt gegenereerd uit `src/core/widm/schemas.ts`. Dezelfde",
    "schema's sturen de parser, de serializer, de vormstand en de naslag in de",
    "editor. `bun run docs:referentie` schrijft het bestand opnieuw.",
    "",
  );

  return blokken.join("\n");
}
