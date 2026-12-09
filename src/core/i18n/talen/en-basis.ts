/**
 * Het eerste deel van de Engelse catalogus: de shell, het pakketformaat en de
 * vaste schermen. Dit deel is samen met `en-schermen.ts` de volledige
 * vertaling. De splitsing houdt elke luie chunk onder het chunkplafond.
 */
import { kernEn } from "../teksten/kern.en";
import { editorTekstenEn } from "../../../app/teksten/editor.en";
import { helpTekstenEn } from "../../../app/teksten/help.en";
import { pakkettenTekstenEn } from "../../../app/teksten/pakketten.en";
import { schermenTekstenEn } from "../../../app/teksten/schermen.en";
import { sessieTekstenEn } from "../../../app/teksten/sessie.en";
import { themaTekstenEn } from "../../../app/teksten/thema.en";
import { wizardTekstenEn } from "../../../app/teksten/wizard.en";
import { schemaUiTekstenEn } from "../../../app/teksten/schema-ui.en";
import type { Catalogus } from "../types";

const enBasis: Catalogus = {
  ...kernEn,
  ...sessieTekstenEn,
  ...pakkettenTekstenEn,
  ...editorTekstenEn,
  ...helpTekstenEn,
  ...themaTekstenEn,
  ...wizardTekstenEn,
  ...schemaUiTekstenEn,
  ...schermenTekstenEn,
};

export default enBasis;
