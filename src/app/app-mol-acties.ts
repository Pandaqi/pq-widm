import { t } from "../core/i18n";
import type {
  MolGeheimStatus,
  MolTellerSoort,
  MolUitslag,
} from "../core/mol";
import { serialiseerSessieBestand } from "../core/formaten";
import {
  molGeheimMeldenSessie,
  molGeheimOnthulSessie,
  molGeheimStatusSessie,
  molHintAccepteerSessie,
  molHintOverslaanSessie,
  molHintSessie,
  molJokerSessie,
  molOpdrachtSessie,
  molPostSessie,
  molPrintSessie,
  molRolBestandSessie,
  molRolcheckSessie,
  molTestJokerSessie,
  molpostAntwoordSessie,
  molpostVerwijderSessie,
  startMolSessie,
  stopMolSessie,
  vernieuwMolCodesSessie,
} from "./mol-sessie";
import { downloadTekst } from "./pakket-import";
import { app } from "./app-context";

export function startMol(toolId: string): void {
  app.wijzigHostSessie((sessie) => startMolSessie(sessie, toolId));
}

export function stopMol(): void {
  app.wijzigHostSessie(stopMolSessie);
}

export function molCodes(): void {
  app.wijzigHostSessie(vernieuwMolCodesSessie);
}

export function molOpdracht(opdracht: string): void {
  app.wijzigHostSessie((sessie) => molOpdrachtSessie(sessie, opdracht));
}

export function molTestJoker(speler: string): boolean {
  const huidig = app.hostSessie;
  if (!huidig) return false;
  const uitkomst = molTestJokerSessie(huidig, speler);
  if (!uitkomst.ok) return false;
  app.bewaarSessies(
    app.sessies.map((sessie) =>
      sessie.id === huidig.id ? uitkomst.sessie : sessie,
    ),
    huidig.id,
  );
  return true;
}

export function molVraag(
  speler: string,
  tekst: string,
): { uitslag: MolUitslag; bericht?: string } {
  const huidig = app.hostSessie;
  if (!huidig) return { uitslag: "onbekend" };
  const uitkomst = molPostSessie(huidig, speler, tekst);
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
    ...(uitkomst.bericht ? { bericht: uitkomst.bericht } : {}),
  };
}

export function molVraagAntwoord(vraagId: string, tekst: string): void {
  app.wijzigHostSessie((sessie) =>
    molpostAntwoordSessie(sessie, vraagId, tekst),
  );
}

export function molVraagVerwijderen(vraagId: string): void {
  app.wijzigHostSessie((sessie) =>
    molpostVerwijderSessie(sessie, vraagId),
  );
}

export function molHintVrij(
  hintId: string,
  betaler?: string,
): { uitslag: MolUitslag; bericht?: string } {
  const huidig = app.hostSessie;
  if (!huidig) return { uitslag: "onbekend" };
  const uitkomst = molHintSessie(huidig, hintId, betaler);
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
    ...(uitkomst.bericht ? { bericht: uitkomst.bericht } : {}),
  };
}

export function molHint(
  speler: string,
  hintId: string,
): { uitslag: MolUitslag; bericht?: string } {
  const huidig = app.hostSessie;
  if (!huidig) return { uitslag: "onbekend" };
  const uitkomst = molHintAccepteerSessie(huidig, speler, hintId);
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
    ...(uitkomst.bericht ? { bericht: uitkomst.bericht } : {}),
  };
}

export function molHintOverslaan(hintId: string): void {
  app.wijzigHostSessie((sessie) =>
    molHintOverslaanSessie(sessie, hintId),
  );
}

export function molGeheimOnthul(geheimId: string): void {
  app.wijzigHostSessie((sessie) =>
    molGeheimOnthulSessie(sessie, geheimId),
  );
}

export function molGeheimMelden(speler: string, geheimId: string): void {
  app.wijzigHostSessie((sessie) =>
    molGeheimMeldenSessie(sessie, speler, geheimId),
  );
}

export function molGeheimStatus(
  geheimId: string,
  status: MolGeheimStatus,
): void {
  app.wijzigHostSessie((sessie) =>
    molGeheimStatusSessie(sessie, geheimId, status),
  );
}

export function molJoker(
  speler: string,
  soort: MolTellerSoort,
  aantal: number,
  reden: string,
): void {
  app.wijzigHostSessie((sessie) =>
    molJokerSessie(sessie, speler, soort, aantal, reden),
  );
}

export function molRolcheck(code: string): {
  ok: boolean;
  rol?: "mol" | "kandidaat";
  code?: string;
} {
  const huidig = app.hostSessie;
  if (!huidig) return { ok: false, code: "uit" };
  const uitslag = molRolcheckSessie(huidig, code);
  return {
    ok: uitslag.ok,
    ...(uitslag.rol ? { rol: uitslag.rol } : {}),
    ...(uitslag.code ? { code: uitslag.code } : {}),
  };
}

export function molRolBestand(speler: string): void {
  const huidig = app.hostSessie;
  if (!huidig) return;
  const bestand = molRolBestandSessie(huidig, speler);
  if (!bestand) return;
  downloadTekst(bestand.tekst, `${huidig.naam}-rol-${speler}`, "rol");
}

export function molPrint(
  soort: "rol" | "join" | "joker" | "vrijstelling",
): void {
  const huidig = app.hostSessie;
  if (!huidig) return;
  const html = molPrintSessie(huidig, soort);
  if (!html) return;
  const venster = window.open("", "_blank");
  if (!venster) {
    app.toonMelding(t("rol.popup"));
    return;
  }
  venster.document.write(html);
  venster.document.close();
  venster.focus();
  venster.print();
}

export function molExportGeheimen(): void {
  const huidig = app.hostSessie;
  if (!huidig) return;
  downloadTekst(
    serialiseerSessieBestand(huidig, { metGeheimen: true }),
    huidig.naam,
    "sessie",
  );
  app.toonMelding(t("mol.paneel.export.klaar"));
}
