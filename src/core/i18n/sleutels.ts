import type { kern } from "./teksten/kern";
import type { editorTeksten } from "../../app/teksten/editor";
import type { helpTeksten } from "../../app/teksten/help";
import type { themaTeksten } from "../../app/teksten/thema";
import type { wizardTeksten } from "../../app/teksten/wizard";
import type { timerTeksten } from "../../tools/timer/teksten";
import type { sessieTeksten } from "../../app/teksten/sessie";
import type { verbindingTeksten } from "../../app/teksten/verbinding";
import type { testTeksten } from "../../app/teksten/test";
import type { schermenTeksten } from "../../app/teksten/schermen";
import type { executieTeksten } from "../../app/teksten/executie";
import type { timerPaneelTeksten } from "../../app/teksten/timer";
import type { codeTeksten } from "../../tools/code/teksten";
import type { portofoonTeksten } from "../../tools/portofoon/teksten";
import type { hoofdkwartierTeksten } from "../../tools/hoofdkwartier/teksten";
import type { molTeksten } from "../../tools/mol/teksten";
import type { herinneringenTeksten } from "../../app/teksten/herinneringen";
import type { spelleiderTeksten } from "../../app/teksten/spelleider";
import type { pakkettenTeksten } from "../../app/teksten/pakketten";
import type { toolMetaTeksten } from "../../tools/teksten";
import type { spelUiTeksten } from "../../app/teksten/spel-ui";
import type { spelUiTekstenBiechtOpname } from "../../app/teksten/spelUiTeksten-biecht-opname";
import type { mediaUiTeksten } from "../../app/teksten/media-ui";
import type { kernUiTeksten } from "../../app/teksten/kern-ui";
import type { schemaUiTeksten } from "../../app/teksten/schema-ui";
import type { avondtimerTeksten } from "../../app/teksten/avondtimer";

/**
 * Alle sleutels die in de app kunnen voorkomen. Dit is een type-only lijst:
 * de modules zelf worden pas geladen door het onderdeel dat ze gebruikt.
 */
export type BerichtSleutel =
  | keyof typeof kern
  | keyof typeof editorTeksten
  | keyof typeof helpTeksten
  | keyof typeof themaTeksten
  | keyof typeof wizardTeksten
  | keyof typeof sessieTeksten
  | keyof typeof verbindingTeksten
  | keyof typeof testTeksten
  | keyof typeof schermenTeksten
  | keyof typeof executieTeksten
  | keyof typeof timerPaneelTeksten
  | keyof typeof timerTeksten
  | keyof typeof codeTeksten
  | keyof typeof portofoonTeksten
  | keyof typeof hoofdkwartierTeksten
  | keyof typeof molTeksten
  | keyof typeof herinneringenTeksten
  | keyof typeof spelleiderTeksten
  | keyof typeof pakkettenTeksten
  | keyof typeof toolMetaTeksten
  | keyof typeof spelUiTeksten
  | keyof typeof spelUiTekstenBiechtOpname
  | keyof typeof mediaUiTeksten
  | keyof typeof kernUiTeksten
  | keyof typeof schemaUiTeksten
  | keyof typeof avondtimerTeksten;
