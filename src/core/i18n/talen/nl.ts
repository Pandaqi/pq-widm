/**
 * De volledige Nederlandse catalogus. Elk onderdeel levert zijn eigen teksten
 * en registreert zichzelf bij het laden. Dit bestand voegt ze samen tot één
 * catalogus, zodat de app ook zonder de editor of een tool alle sleutels kent.
 */
import { kern } from "../teksten/kern";
import { editorTeksten } from "../../../app/teksten/editor";
import { executieTeksten } from "../../../app/teksten/executie";
import { helpTeksten } from "../../../app/teksten/help";
import { herinneringenTeksten } from "../../../app/teksten/herinneringen";
import { pakkettenTeksten } from "../../../app/teksten/pakketten";
import { schermenTeksten } from "../../../app/teksten/schermen";
import { sessieTeksten } from "../../../app/teksten/sessie";
import { spelleiderTeksten } from "../../../app/teksten/spelleider";
import { testTeksten } from "../../../app/teksten/test";
import { themaTeksten } from "../../../app/teksten/thema";
import { timerPaneelTeksten } from "../../../app/teksten/timer";
import { verbindingTeksten } from "../../../app/teksten/verbinding";
import { wizardTeksten } from "../../../app/teksten/wizard";
import { spelUiTeksten } from "../../../app/teksten/spel-ui";
import { mediaUiTeksten } from "../../../app/teksten/media-ui";
import { kernUiTeksten } from "../../../app/teksten/kern-ui";
import { schemaUiTeksten } from "../../../app/teksten/schema-ui";
import { avondtimerTeksten } from "../../../app/teksten/avondtimer";
import { codeTeksten } from "../../../tools/code/teksten";
import { hoofdkwartierTeksten } from "../../../tools/hoofdkwartier/teksten";
import { molTeksten } from "../../../tools/mol/teksten";
import { portofoonTeksten } from "../../../tools/portofoon/teksten";
import { timerTeksten } from "../../../tools/timer/teksten";
import { toolMetaTeksten } from "../../../tools/teksten";
import type { Catalogus } from "../types";

const nl: Catalogus = {
  ...kern,
  ...sessieTeksten,
  ...pakkettenTeksten,
  ...editorTeksten,
  ...helpTeksten,
  ...themaTeksten,
  ...wizardTeksten,
  ...spelUiTeksten,
  ...mediaUiTeksten,
  ...kernUiTeksten,
  ...schemaUiTeksten,
  ...avondtimerTeksten,
  ...schermenTeksten,
  ...executieTeksten,
  ...spelleiderTeksten,
  ...testTeksten,
  ...herinneringenTeksten,
  ...timerPaneelTeksten,
  ...verbindingTeksten,
  ...toolMetaTeksten,
  ...codeTeksten,
  ...timerTeksten,
  ...portofoonTeksten,
  ...hoofdkwartierTeksten,
  ...molTeksten,
};

export default nl;
