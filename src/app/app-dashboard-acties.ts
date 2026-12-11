import { t } from "../core/i18n";
import type { SpelleiderUitslag } from "../core/spelleider";
import {
  spelleiderActieSessie,
  type SpelleiderActie,
} from "./spelleider-sessie";
import {
  kiesAvondTimer as kiesAvondTimerInSessie,
  pauzeerAvondTimerInSessie,
  resetAvondTimerInSessie,
  startAvondTimerInSessie,
  startOpdrachtZonderSpelleider,
  stopOpdrachtZonderSpelleider,
} from "./speel-controller";
import { downloadTekst } from "./pakket-import";
import { app } from "./app-context";

export function spelleiderActie(actie: SpelleiderActie): {
  uitslag: SpelleiderUitslag;
  bericht?: string;
  volgende?: string | null;
} {
  const huidig = app.hostSessie;
  if (!huidig) return { uitslag: "onbekend" };
  const uitkomst = spelleiderActieSessie(huidig, actie);
  if (uitkomst.sessie !== huidig) {
    app.bewaarSessies(
      app.sessies.map((sessie) =>
        sessie.id === huidig.id ? uitkomst.sessie : sessie,
      ),
      huidig.id,
    );
  }
  return {
    uitslag: uitkomst.uitslag,
    ...(uitkomst.bericht ? { bericht: uitkomst.bericht } : {}),
    ...(uitkomst.volgende !== undefined
      ? { volgende: uitkomst.volgende }
      : {}),
  };
}

export function startOpdrachtVanafDashboard(id: string): void {
  if (app.hostSpelleider) {
    const uitkomst = spelleiderActie({ soort: "startopdracht", id });
    if (uitkomst.bericht) app.toonMelding(uitkomst.bericht);
    return;
  }
  app.wijzigHostSessie((sessie) =>
    startOpdrachtZonderSpelleider(sessie, id),
  );
}

export function stopOpdrachtVanafDashboard(id: string): void {
  if (app.hostSpelleider) {
    const uitkomst = spelleiderActie({ soort: "stopopdracht", id });
    if (uitkomst.bericht) app.toonMelding(uitkomst.bericht);
    return;
  }
  app.wijzigHostSessie((sessie) =>
    stopOpdrachtZonderSpelleider(sessie, id),
  );
}

export function kiesAvondTimer(minuten: number): void {
  app.wijzigHostSessie((sessie) =>
    kiesAvondTimerInSessie(sessie, minuten),
  );
}

export function startAvondTimerOpnieuw(): void {
  app.wijzigHostSessie((sessie) => startAvondTimerInSessie(sessie));
}

export function pauzeerAvondTimerOpnieuw(): void {
  app.wijzigHostSessie((sessie) => pauzeerAvondTimerInSessie(sessie));
}

export function resetAvondTimerOpnieuw(): void {
  app.wijzigHostSessie((sessie) => resetAvondTimerInSessie(sessie));
}

export function herinneringenExport(tekst: string): void {
  const huidig = app.hostSessie;
  if (!huidig) return;
  downloadTekst(tekst, `herinneringen-${huidig.naam}`, "tekst");
  app.toonMelding(t("herinneringen.export.klaar"));
}
