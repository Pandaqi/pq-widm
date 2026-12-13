import type { IcoonVorm } from "../core/icoon";
import { biechtIcoon } from "../tools/biecht/icoon";
import { codeIcoon } from "../tools/code/icoon";
import { executieIcoon } from "../tools/executie/icoon";
import { fotoIcoon } from "../tools/foto/icoon";
import { hintsIcoon } from "../tools/hints/icoon";
import { hoofdkwartierIcoon } from "../tools/hoofdkwartier/icoon";
import { knopIcoon } from "../tools/knop/icoon";
import { mediaIcoon } from "../tools/media/icoon";
import { molIcoon } from "../tools/mol/icoon";
import { molboekjeIcoon } from "../tools/molboekje/icoon";
import { opdrachtenIcoon } from "../tools/opdrachten/icoon";
import { portofoonIcoon } from "../tools/portofoon/icoon";
import { productieIcoon } from "../tools/productie/icoon";
import { spellenIcoon } from "../tools/spellen/icoon";
import { speurtochtIcoon } from "../tools/speurtocht/icoon";
import { timerIcoon } from "../tools/timer/icoon";
import { videoIcoon } from "../tools/video/icoon";

/**
 * De twee vaste onderdelen zonder eigen toolmap. Hun icoon staat hier, bij de
 * index, zodat de app geen lege plek toont.
 */
const testIcoon: IcoonVorm[] = [
  { soort: "cirkel", cx: 12, cy: 12, r: 9 },
  {
    soort: "pad",
    d: "M9.5 9a2.5 2.5 0 1 1 3.8 2.1c-.8.5-1.3 1-1.3 2.1",
  },
  { soort: "pad", d: "M12 17h.01" },
];

const schermenIcoon: IcoonVorm[] = [
  { soort: "rechthoek", x: 3, y: 4, breedte: 18, hoogte: 12, rx: 2 },
  { soort: "pad", d: "M8 20h8" },
  { soort: "pad", d: "M12 16v4" },
];

const potIcoon: IcoonVorm[] = [
  { soort: "cirkel", cx: 12, cy: 12, r: 8 },
  { soort: "pad", d: "M12 8v8" },
  { soort: "pad", d: "M9 10h6" },
  { soort: "pad", d: "M9 14h6" },
];

const troevenIcoon: IcoonVorm[] = [
  { soort: "pad", d: "m12 4 2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4L4.2 9.7l5.4-.8Z" },
];

const afvallersIcoon: IcoonVorm[] = [
  { soort: "cirkel", cx: 9, cy: 8, r: 3 },
  { soort: "pad", d: "M3 19c0-3 2.7-5 6-5 1.4 0 2.7.4 3.7 1.1" },
  { soort: "pad", d: "m16 16 5 5M21 16l-5 5" },
];

const veilingIcoon: IcoonVorm[] = [
  { soort: "pad", d: "m5 15 8-8 4 4-8 8Z" },
  { soort: "pad", d: "m13 7 4 4" },
  { soort: "pad", d: "M4 21h10" },
];

const koffersIcoon: IcoonVorm[] = [
  { soort: "rechthoek", x: 3, y: 8, breedte: 18, hoogte: 11, rx: 2 },
  { soort: "pad", d: "M9 8V6a3 3 0 0 1 6 0v2" },
  { soort: "pad", d: "M3 13h18" },
];

const bommenIcoon: IcoonVorm[] = [
  { soort: "cirkel", cx: 11, cy: 14, r: 6 },
  { soort: "pad", d: "M15 9c1-2 3-2 4-4" },
  { soort: "pad", d: "M19 4h2" },
];

const dilemmaIcoon: IcoonVorm[] = [
  { soort: "pad", d: "M12 20V9" },
  { soort: "pad", d: "M12 9 6 4M12 9l6-5" },
  { soort: "pad", d: "M4 4h4M16 4h4" },
];

const juryIcoon: IcoonVorm[] = [
  { soort: "cirkel", cx: 7, cy: 8, r: 2.2 },
  { soort: "cirkel", cx: 17, cy: 8, r: 2.2 },
  { soort: "cirkel", cx: 12, cy: 15, r: 2.2 },
  { soort: "pad", d: "M4 14c0-1.5 1.4-2.5 3-2.5M20 14c0-1.5-1.4-2.5-3-2.5M9 20c0-1.5 1.4-2.5 3-2.5s3 1 3 2.5" },
];

const inzendingIcoon: IcoonVorm[] = [
  { soort: "rechthoek", x: 3, y: 6, breedte: 14, hoogte: 12, rx: 2 },
  { soort: "pad", d: "m10 10 3.5 2-3.5 2Z" },
  { soort: "pad", d: "m17 10 4-2v8l-4-2Z" },
];

const verhoorIcoon: IcoonVorm[] = [
  { soort: "pad", d: "M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5Z" },
  { soort: "pad", d: "M9.5 10a2.5 2.5 0 1 1 3.8 2.1c-.8.5-1.3 1-1.3 2.1" },
  { soort: "pad", d: "M12 17h.01" },
];

const TOOL_ICONEN: Record<string, IcoonVorm[]> = {
  biecht: biechtIcoon,
  code: codeIcoon,
  pot: potIcoon,
  troeven: troevenIcoon,
  afvallers: afvallersIcoon,
  veiling: veilingIcoon,
  koffers: koffersIcoon,
  bommen: bommenIcoon,
  dilemma: dilemmaIcoon,
  jury: juryIcoon,
  inzending: inzendingIcoon,
  verhoor: verhoorIcoon,
  executie: executieIcoon,
  foto: fotoIcoon,
  hints: hintsIcoon,
  hoofdkwartier: hoofdkwartierIcoon,
  knop: knopIcoon,
  media: mediaIcoon,
  mol: molIcoon,
  molboekje: molboekjeIcoon,
  opdrachten: opdrachtenIcoon,
  portofoon: portofoonIcoon,
  productie: productieIcoon,
  schermen: schermenIcoon,
  spellen: spellenIcoon,
  speurtocht: speurtochtIcoon,
  test: testIcoon,
  timer: timerIcoon,
  video: videoIcoon,
};

const TERUGVAL: IcoonVorm[] = [
  {
    soort: "pad",
    d: "M14.5 4.5a4.5 4.5 0 0 0 5 5L10 19a2.8 2.8 0 0 1-4-4Z",
  },
  { soort: "pad", d: "m5 5 3 3" },
];

/** Het icoon van een hulpmiddel. Onbekend krijgt het gereedschapsicoon. */
export function toolIcoon(id: string): IcoonVorm[] {
  return TOOL_ICONEN[id] ?? TERUGVAL;
}
