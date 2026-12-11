/**
 * Het tweede deel van de Engelse catalogus: de spelschermen, de executie en de
 * tools. Dit deel is samen met `en-basis.ts` de volledige vertaling.
 */
import { executieTekstenEn } from "../../../app/teksten/executie.en";
import { herinneringenTekstenEn } from "../../../app/teksten/herinneringen.en";
import { spelleiderTekstenEn } from "../../../app/teksten/spelleider.en";
import { testTekstenEn } from "../../../app/teksten/test.en";
import { timerPaneelTekstenEn } from "../../../app/teksten/timer.en";
import { verbindingTekstenEn } from "../../../app/teksten/verbinding.en";
import { spelUiTekstenEn } from "../../../app/teksten/spel-ui.en";
import { mediaUiTekstenEn } from "../../../app/teksten/media-ui.en";
import { kernUiTekstenEn } from "../../../app/teksten/kern-ui.en";
import { avondtimerTekstenEn } from "../../../app/teksten/avondtimer.en";
import { codeTekstenEn } from "../../../tools/code/teksten.en";
import { hoofdkwartierTekstenEn } from "../../../tools/hoofdkwartier/teksten.en";
import { molTekstenEn } from "../../../tools/mol/teksten.en";
import { portofoonTekstenEn } from "../../../tools/portofoon/teksten.en";
import { timerTekstenEn } from "../../../tools/timer/teksten.en";
import { toolMetaTekstenEn } from "../../../tools/teksten.en";
import type { Catalogus } from "../types";

const enSchermen: Catalogus = {
  ...spelUiTekstenEn,
  ...mediaUiTekstenEn,
  ...kernUiTekstenEn,
  ...avondtimerTekstenEn,
  ...executieTekstenEn,
  ...spelleiderTekstenEn,
  ...testTekstenEn,
  ...herinneringenTekstenEn,
  ...timerPaneelTekstenEn,
  ...verbindingTekstenEn,
  ...toolMetaTekstenEn,
  ...codeTekstenEn,
  ...timerTekstenEn,
  ...portofoonTekstenEn,
  ...hoofdkwartierTekstenEn,
  ...molTekstenEn,
};

export default enSchermen;
