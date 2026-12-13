import { BRAND } from "../brand";

/**
 * De vaste plek van elk onderdeel in de documentatie. Zo gaat "Lees meer"
 * nooit naar de homepage als er een precieze pagina bestaat.
 */
const BASIS = BRAND.docs.replace(/\/+$/, "");

const TOOL_PADEN: Record<string, string> = {
  afvallers: "tools/afvallers",
  biecht: "tools/biecht",
  bommen: "tools/bommen",
  code: "tools/code",
  dilemma: "tools/dilemma",
  inzending: "tools/inzending",
  jury: "tools/jury",
  koffers: "tools/koffers",
  pot: "tools/pot",
  troeven: "tools/troeven",
  veiling: "tools/veiling",
  verhoor: "tools/verhoor",
  executie: "tools/executie",
  foto: "tools/foto",
  herinneringen: "tools/herinneringen",
  hints: "tools/hints",
  hoofdkwartier: "tools/hoofdkwartier",
  knop: "tools/knop",
  media: "tools/media",
  mol: "tools/mol",
  molboekje: "tools/molboekje",
  opdrachten: "tools/opdrachten",
  portofoon: "tools/portofoon",
  productie: "tools/productie",
  schermen: "tools/schermen",
  spelleider: "tools/spelleider",
  spellen: "tools/spellen",
  speurtocht: "tools/speurtocht",
  test: "handleiding/test",
  timer: "tools/timer",
  video: "tools/video",
};

const ROUTE_PADEN: Record<string, string> = {
  "/": "handleiding/snelstart",
  "/editor": "handleiding/editor",
  "/instellingen": "handleiding/snelstart",
  "/nieuw": "handleiding/pakket-maken",
  "/spelleider": "tools/spelleider",
  "/thema": "handleiding/themas",
};

function url(pad: string): string {
  return pad ? `${BASIS}/${pad.replace(/^\/+/, "")}` : `${BASIS}/`;
}

/** De documentatiepagina van een hulpmiddel. */
export function docsVoorTool(id: string | undefined): string {
  if (!id) return url("");
  return url(TOOL_PADEN[id] ?? "");
}

/** De documentatiepagina van een pagina of route. */
export function docsVoorRoute(pad: string): string {
  const schoon = `/${pad.replace(/^\/+|\/+$/g, "")}`;
  if (schoon === "/") return url(ROUTE_PADEN["/"]!);
  if (ROUTE_PADEN[schoon]) return url(ROUTE_PADEN[schoon]);

  const pakket = schoon.match(/^\/pakket(?:\/|$)/);
  if (pakket) return url("pakketten");

  const tool = schoon.match(/^\/tool\/([a-z0-9-]+)/);
  if (tool?.[1]) return docsVoorTool(tool[1]);

  return url("");
}

export type VeldSoort = "tool" | "record";
export type PakketVeldSoort =
  | "pakket"
  | "speler"
  | "opdracht"
  | "tool"
  | "eigenschap";

/**
 * Het algemene anker per tool. Een veld zonder eigen uitzondering verwijst
 * hierheen. Elk anker is een bestaande kop in de documentatie.
 */
const STANDAARD_ANKERS: Record<
  string,
  { tool: string; record?: string }
> = {
  afvallers: { tool: "sleutels" },
  biecht: { tool: "sleutels" },
  bommen: { tool: "sleutels", record: "bom" },
  dilemma: { tool: "sleutels", record: "dilemma" },
  inzending: { tool: "sleutels", record: "opdracht" },
  jury: { tool: "sleutels" },
  koffers: { tool: "sleutels", record: "koffer" },
  pot: { tool: "sleutels", record: "schuld" },
  troeven: { tool: "sleutels", record: "joker" },
  veiling: { tool: "sleutels", record: "veiling" },
  verhoor: { tool: "sleutels", record: "vraag" },
  code: {
    tool: "alle-sleutels-van-het-code-blok",
    record: "alle-sleutels-van-een-slot",
  },
  executie: { tool: "alle-sleutels" },
  foto: { tool: "sleutels", record: "opdracht" },
  herinneringen: { tool: "zo-gebruik-je-het" },
  hints: { tool: "sleutels", record: "hint" },
  hoofdkwartier: { tool: "alle-sleutels", record: "alle-sleutels" },
  knop: { tool: "sleutels", record: "ronde" },
  media: { tool: "alle-sleutels", record: "moment" },
  mol: { tool: "alle-sleutels", record: "alle-sleutels" },
  molboekje: { tool: "sleutels", record: "ronde" },
  opdrachten: { tool: "zo-werkt-een-opdracht" },
  portofoon: { tool: "alle-sleutels" },
  productie: { tool: "de-sleutels", record: "de-eigenschappen" },
  schermen: { tool: "alle-sleutels", record: "alle-sleutels" },
  spelleider: { tool: "alle-sleutels" },
  spellen: { tool: "alle-sleutels", record: "alle-sleutels" },
  speurtocht: { tool: "sleutels", record: "checkpoint" },
  test: {
    tool: "alle-sleutels-van-de-test",
    record: "alle-sleutels-van-een-vraag",
  },
  timer: { tool: "alle-sleutels" },
  video: { tool: "sleutels", record: "opdracht" },
};

/** Velden met een eigen, preciezere sectie dan het algemene anker. */
const VELD_ANKERS: Record<
  string,
  Partial<Record<VeldSoort, Record<string, string>>>
> = {
  code: {
    tool: {
      volgorde: "een-reeks",
      mastercode: "de-mastercode",
      geluid: "geluid-en-timer",
      afsluiten: "een-reeks",
    },
    record: {
      kop: "een-slot",
      tekst: "een-slot",
      type: "een-slot",
      code: "een-slot",
      velden: "meerdere-velden",
      labels: "meerdere-velden",
      placeholders: "meerdere-velden",
      opmerkingen: "meerdere-velden",
      samenvoegen: "een-veld-voor-alle-delen",
      scheidingsteken: "een-veld-voor-alle-delen",
      pogingen: "pogingen-en-feedback",
      hint: "pogingen-en-feedback",
      hintna: "pogingen-en-feedback",
      toonlengte: "een-slot",
      feedbackgoed: "pogingen-en-feedback",
      feedbackfout: "pogingen-en-feedback",
      vrijgave: "pogingen-en-feedback",
      volgende: "een-reeks",
      geluid: "geluid-en-timer",
      stoptimer: "geluid-en-timer",
      scherm: "geluid-en-timer",
      knop: "alle-sleutels-van-een-slot",
      einde: "pogingen-en-feedback",
      leestekens: "normalisatie",
      spaties: "normalisatie",
    },
  },
  timer: {
    tool: {
      fases: "fasen",
      fasenamen: "fasen",
      interactief: "wie-mag-wat",
      verlengen: "zo-lees-je-de-knoppen",
      perspeler: "beurten",
      modus: "spelvormen",
      bommin: "spelvormen",
      bommax: "spelvormen",
      bodstap: "spelvormen",
    },
  },
};

const PAKKET_ANKERS: Record<PakketVeldSoort, string> = {
  pakket: "pakket",
  speler: "spelers",
  opdracht: "opdrachten",
  tool: "tool",
  eigenschap: "eigenschap",
};

/** De documentatiepagina voor een veld, met het anker van de uitleg. */
export function docsVoorVeld(
  toolId: string | undefined,
  sleutel: string,
  soort: VeldSoort = "tool",
): string {
  const pagina = docsVoorTool(toolId);
  if (!toolId || pagina === url("")) return pagina;
  const anker =
    VELD_ANKERS[toolId]?.[soort]?.[sleutel] ??
    STANDAARD_ANKERS[toolId]?.[soort];
  return anker ? `${pagina}#${anker}` : pagina;
}

/** De documentatiepagina voor een veld buiten een tool. */
export function docsVoorPakketVeld(soort: PakketVeldSoort): string {
  return `${docsVoorRoute("/nieuw")}#${PAKKET_ANKERS[soort]}`;
}

/** De documentatiepagina die bij een paneel- of paginakop hoort. */
export function docsVoorKop(id: string | undefined): string | undefined {
  if (!id) return undefined;
  const basis = id
    .replace(/-paneel-kop$/, "")
    .replace(/-kop$/, "")
    .replace(/-paneel$/, "");
  if (TOOL_PADEN[basis]) return docsVoorTool(basis);
  return undefined;
}
