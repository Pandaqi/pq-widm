export type {
  ResultaatAntwoord,
  ResultaatBestandResultaat,
  ResultaatExtraSectie,
  WidmResultaatBestand,
} from "./resultaat-delen/model";
export type { ResultaatJson } from "./resultaat-delen/json";
export {
  parseResultaatBestand,
  serialiseerResultaatBestand,
} from "./resultaat-delen/parse";
export {
  RESULTAAT_JSON_SCHEMA,
  RESULTAAT_JSON_VERSIE,
  naarResultaatJson,
  resultaatNaarJson,
  resultaatVanJson,
  resultaatVanJsonWaarde,
} from "./resultaat-delen/json";
export type {
  SamenvoegbareSessie,
  SamenvoegCode,
  SamenvoegOpties,
  SamenvoegUitkomst,
} from "./resultaat-delen/samenvoegen";
export { voegResultaatToe } from "./resultaat-delen/samenvoegen";
