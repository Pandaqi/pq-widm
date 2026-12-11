import type { BerichtSleutel } from "../core/i18n";
import type {
  DraaiboekStatus,
  SpelleiderCue,
  SpelleiderLogSoort,
  SpelleiderUitslag,
} from "../core/spelleider";

export const uitslagTeksten: Record<SpelleiderUitslag, BerichtSleutel> = {
  ok: "spelleider.uitslag.onbekend",
  onbekend: "spelleider.uitslag.onbekend",
  leeg: "spelleider.uitslag.leeg",
  bovenDoel: "spelleider.uitslag.bovenDoel",
  alBezig: "spelleider.uitslag.alBezig",
  alOngedaan: "spelleider.uitslag.alOngedaan",
  alActief: "spelleider.uitslag.alActief",
  nietActief: "spelleider.uitslag.nietActief",
};

export const statusTeksten: Record<DraaiboekStatus, BerichtSleutel> = {
  teDoen: "spelleider.draaiboek.status.teDoen",
  bezig: "spelleider.draaiboek.status.bezig",
  klaar: "spelleider.draaiboek.status.klaar",
  overgeslagen: "spelleider.draaiboek.status.overgeslagen",
};

export const preflightTeksten: Record<string, BerichtSleutel> = {
  thema: "spelleider.preflight.thema",
  projectie: "spelleider.preflight.projectie",
  geluid: "spelleider.preflight.geluid",
  lobby: "spelleider.preflight.lobby",
  mol: "spelleider.preflight.mol",
  timers: "spelleider.preflight.timers",
  backup: "spelleider.preflight.backup",
  stroom: "spelleider.preflight.stroom",
  netwerk: "spelleider.preflight.netwerk",
  noodknop: "spelleider.preflight.noodknop",
};

export const cueTeksten: Record<SpelleiderCue, BerichtSleutel> = {
  spanning: "spelleider.geluid.spanning",
  goed: "spelleider.geluid.goed",
  fout: "spelleider.geluid.fout",
  alarm: "spelleider.geluid.alarm",
  gong: "spelleider.geluid.gong",
  applaus: "spelleider.geluid.applaus",
  tik: "spelleider.geluid.tik",
};

export const logTeksten: Record<SpelleiderLogSoort, BerichtSleutel> = {
  opdracht: "spelleider.log.opdracht",
  pot: "spelleider.log.pot",
  preflight: "spelleider.log.preflight",
  geluid: "spelleider.log.geluid",
  projectie: "spelleider.log.projectie",
  nood: "spelleider.log.nood",
  sessie: "spelleider.log.sessie",
};

export const logSoorten: SpelleiderLogSoort[] = [
  "opdracht",
  "pot",
  "preflight",
  "geluid",
  "projectie",
  "nood",
  "sessie",
];
