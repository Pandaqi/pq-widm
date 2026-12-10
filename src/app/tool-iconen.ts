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

const TOOL_ICONEN: Record<string, IcoonVorm[]> = {
  biecht: biechtIcoon,
  code: codeIcoon,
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
