import { t } from "../core/i18n";
import type {
  PortofoonBijlage,
  PortofoonUitslag,
} from "../core/portofoon";
import {
  portofoonBerichtSessie,
  portofoonDempSessie,
  portofoonGezienSessie,
  portofoonLidSessie,
  portofoonSluitSessie,
  portofoonTranscriptSessie,
  portofoonVerwijderBerichtSessie,
  portofoonVerwijderLidSessie,
  portofoonWisSessie,
  startPortofoonSessie,
  stopPortofoonSessie,
} from "./portofoon-sessie";
import { downloadTekst } from "./pakket-import";
import { app } from "./app-context";

export function startPortofoon(toolId: string): void {
  app.wijzigHostSessie((sessie) =>
    startPortofoonSessie(sessie, toolId),
  );
}

export function stopPortofoon(): void {
  app.wijzigHostSessie(stopPortofoonSessie);
}

export function portofoonBericht(
  speler: string,
  tekst: string,
  bijlage?: PortofoonBijlage,
): { uitslag: PortofoonUitslag; wachtMs?: number } {
  const huidig = app.hostSessie;
  if (!huidig) return { uitslag: "onbekend" };
  const uitkomst = portofoonBerichtSessie(
    huidig,
    speler,
    tekst,
    Date.now(),
    bijlage,
  );
  if (uitkomst.uitslag === "ok") {
    app.bewaarSessies(
      app.sessies.map((sessie) =>
        sessie.id === huidig.id ? uitkomst.sessie : sessie,
      ),
      huidig.id,
    );
  }
  return {
    uitslag: uitkomst.uitslag,
    ...(uitkomst.wachtMs !== undefined ? { wachtMs: uitkomst.wachtMs } : {}),
  };
}

export function portofoonVerwijderBericht(
  speler: string,
  id: string,
): void {
  const huidig = app.hostSessie;
  if (!huidig) return;
  const uitkomst = portofoonVerwijderBerichtSessie(huidig, speler, id);
  if (uitkomst.uitslag === "ok") {
    app.bewaarSessies(
      app.sessies.map((sessie) =>
        sessie.id === huidig.id ? uitkomst.sessie : sessie,
      ),
      huidig.id,
    );
  }
}

export function portofoonGezien(speler: string, id: string): void {
  const huidig = app.hostSessie;
  if (!huidig) return;
  const volgende = portofoonGezienSessie(huidig, speler, id);
  if (volgende !== huidig) {
    app.bewaarSessies(
      app.sessies.map((sessie) =>
        sessie.id === huidig.id ? volgende : sessie,
      ),
      huidig.id,
    );
  }
}

export function portofoonDemp(naam: string, gedempt: boolean): void {
  app.wijzigHostSessie((sessie) =>
    portofoonDempSessie(sessie, naam, gedempt),
  );
}

export function portofoonVerwijderLid(naam: string): void {
  const huidig = app.hostSessie;
  if (!huidig) return;
  const uitkomst = portofoonVerwijderLidSessie(huidig, naam);
  if (uitkomst.sessie !== huidig) {
    app.bewaarSessies(
      app.sessies.map((sessie) =>
        sessie.id === huidig.id ? uitkomst.sessie : sessie,
      ),
      huidig.id,
    );
  }
}

export function portofoonLid(naam: string): void {
  app.wijzigHostSessie((sessie) => portofoonLidSessie(sessie, naam));
}

export function portofoonWis(kanaal?: string): void {
  app.wijzigHostSessie((sessie) =>
    portofoonWisSessie(sessie, Date.now(), kanaal),
  );
}

export function portofoonSluit(): void {
  app.wijzigHostSessie((sessie) => portofoonSluitSessie(sessie));
}

export function portofoonExport(): void {
  const huidig = app.hostSessie;
  if (!huidig) return;
  const tekst = portofoonTranscriptSessie(huidig);
  if (!tekst) return;
  downloadTekst(tekst, `portofoon-${huidig.naam}`, "tekst");
  app.toonMelding(t("portofoon.paneel.exportKlaar"));
}
