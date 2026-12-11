import { t } from "../core/i18n";
import type { Kamer, Verbindingsstatus } from "../core/verbinding";
import type {
  TestProjectie,
  TestSpelerStand,
  TestTroef,
} from "../core/test";
import type {
  TestSpelerAntwoorden,
  TestSpelerFase,
  TestSpelerTroeven,
} from "./test-speler-hulp";

type Vraag = TestProjectie["vragen"][number];

export interface TestSpelerActiesContext {
  test: () => TestProjectie;
  naam: () => string;
  status: () => Verbindingsstatus;
  kamer: () => Kamer | null;
  fase: () => TestSpelerFase;
  zetFase: (fase: TestSpelerFase) => void;
  antwoorden: () => TestSpelerAntwoorden;
  zetAntwoorden: (antwoorden: TestSpelerAntwoorden) => void;
  troeven: () => TestSpelerTroeven;
  zetTroeven: (troeven: TestSpelerTroeven) => void;
  huidige: () => Vraag | undefined;
  aantal: () => number;
  index: () => number;
  zetIndex: (index: number) => void;
  startTijd: () => number;
  zetStartTijd: (tijd: number) => void;
  tijd: () => number;
  zetTijd: (tijd: number) => void;
  ingediend: () => string | undefined;
  zetIngediend: (ingediend: string | undefined) => void;
  nietVerstuurd: () => boolean;
  zetNietVerstuurd: (waarde: boolean) => void;
  wachtOpAck: () => boolean;
  zetWachtOpAck: (waarde: boolean) => void;
  ackPogingen: () => number;
  zetAckPogingen: (waarde: number) => void;
  bevestigLeeg: () => boolean;
  zetBevestigLeeg: (waarde: boolean) => void;
  leegWaarschuwing: () => boolean;
  zetLeegWaarschuwing: (waarde: boolean) => void;
  melding: () => string;
  zetMelding: (waarde: string) => void;
  troefTijd: () => number;
  zichtbareTroeven: () => TestTroef[];
  zichtbareOpties: () => string[];
  beschikbareTroeven: () => number;
  jokerAantal: () => number | undefined;
  antwoord: () => { waarde: string; troef?: TestTroef };
  voortgangTimer: () => ReturnType<typeof setTimeout> | null;
  zetVoortgangTimer: (timer: ReturnType<typeof setTimeout> | null) => void;
  bewaar: () => void;
  planAckControle: () => void;
  startAckControle: () => void;
}

export function maakTestSpelerActies(ctx: TestSpelerActiesContext) {
  function begin(): void {
    if (ctx.fase() !== "intro") return;
    ctx.zetFase("bezig");
    ctx.zetStartTijd(Date.now());
    ctx.zetTijd(0);
    ctx.bewaar();
  }

  function kies(waarde: string): void {
    const huidige = ctx.huidige();
    if (!huidige) return;
    ctx.zetAntwoorden({
      ...ctx.antwoorden(),
      [huidige.id]: { ...(ctx.antwoorden()[huidige.id] ?? {}), waarde },
    });
    ctx.zetLeegWaarschuwing(false);
    ctx.bewaar();
    stuurVoortgang();
  }

  function zetTekst(waarde: string): void {
    kies(waarde);
  }

  function heeftTroef(troef: TestTroef): boolean {
    const huidige = ctx.huidige();
    if (!huidige) return false;
    return ctx.antwoorden()[huidige.id]?.troef === troef;
  }

  function gebruikTroef(troef: TestTroef): void {
    const huidige = ctx.huidige();
    const test = ctx.test();
    const uitSpellen =
      troef === "pasvraag" || troef === "verdubbelaar" || troef === "inzet";
    if (
      !huidige ||
      heeftTroef(troef) ||
      !ctx.zichtbareTroeven().includes(troef) ||
      (!uitSpellen &&
        !(troef === "joker" && !test.troeven.includes("joker")) &&
        ctx.beschikbareTroeven() <= 0)
    ) {
      return;
    }
    if (ctx.antwoorden()[huidige.id]?.troef) return;
    if (
      troef === "joker" &&
      ctx.jokerAantal() !== undefined &&
      (ctx.jokerAantal() ?? 0) < 1
    ) {
      ctx.zetMelding(t("test.speler.joker.geen"));
      return;
    }
    if (troef === "pasvraag" && (test.spellen?.pasvragen ?? 0) < 1) {
      ctx.zetMelding(t("test.speler.spellen.geen"));
      return;
    }
    if (
      troef === "verdubbelaar" &&
      (test.spellen?.verdubbelaars ?? 0) < 1
    ) {
      ctx.zetMelding(t("test.speler.spellen.geen"));
      return;
    }
    if (
      troef === "inzet" &&
      (!test.spellen ||
        test.spellen.inzet <= 0 ||
        test.spellen.geld < test.spellen.inzet)
    ) {
      ctx.zetMelding(t("test.speler.inzet.geen"));
      return;
    }

    ctx.zetMelding("");
    if (troef === "antwoordweg") {
      if (huidige.type !== "meerkeuze") {
        ctx.zetMelding(t("test.speler.antwoordweg.alleenMeerkeuze"));
        return;
      }
      if (ctx.zichtbareOpties().length < 3) {
        ctx.zetMelding(t("test.speler.antwoordweg.teWeinig"));
        return;
      }
      if (ctx.status() !== "verbonden") {
        ctx.zetMelding(t("test.speler.offline"));
        return;
      }
    }
    if (troef === "tijd") {
      if (!test.maxTijd) {
        ctx.zetMelding(t("test.speler.tijd.geenTijd"));
        return;
      }
      ctx.zetStartTijd(ctx.startTijd() + ctx.troefTijd());
      ctx.zetTijd(Math.max(0, Date.now() - ctx.startTijd()));
    }

    const bestaand = ctx.antwoorden()[huidige.id];
    ctx.zetAntwoorden({
      ...ctx.antwoorden(),
      [huidige.id]: {
        waarde: troef === "overslaan" ? "" : (bestaand?.waarde ?? ""),
        troef,
      },
    });
    if (
      !uitSpellen &&
      !(troef === "joker" && !test.troeven.includes("joker"))
    ) {
      ctx.zetTroeven({
        ...ctx.troeven(),
        [troef]: ctx.troeven()[troef] + 1,
      });
    }
    ctx.bewaar();
    stuurTroef(troef);
    stuurVoortgang();
  }

  function stuurTroef(troef: TestTroef): void {
    const huidige = ctx.huidige();
    const kamer = ctx.kamer();
    if (!huidige || !kamer || ctx.status() !== "verbonden") return;
    kamer.stuur("intentie", {
      actie: "test:troef",
      speler: ctx.naam(),
      vraagId: huidige.id,
      troef,
    });
  }

  function volgende(): void {
    const huidige = ctx.huidige();
    if (!huidige) return;
    const magLeeg =
      ctx.antwoorden()[huidige.id]?.troef === "overslaan" ||
      ctx.antwoorden()[huidige.id]?.troef === "pasvraag";
    if (!ctx.antwoord().waarde.trim() && !magLeeg) {
      ctx.zetLeegWaarschuwing(true);
      return;
    }
    if (ctx.index() < ctx.aantal() - 1) {
      ctx.zetIndex(ctx.index() + 1);
      ctx.zetLeegWaarschuwing(false);
      ctx.bewaar();
    }
  }

  function vorige(): void {
    if (ctx.index() > 0) {
      ctx.zetIndex(ctx.index() - 1);
      ctx.zetLeegWaarschuwing(false);
      ctx.bewaar();
    }
  }

  function vraagInleveren(): void {
    const leeg = ctx.test().vragen.some((vraag) => {
      const troef = ctx.antwoorden()[vraag.id]?.troef;
      return (
        !(ctx.antwoorden()[vraag.id]?.waarde ?? "").trim() &&
        troef !== "overslaan" &&
        troef !== "pasvraag"
      );
    });
    if (leeg) {
      ctx.zetBevestigLeeg(true);
      return;
    }
    leverIn();
  }

  function leverIn(): void {
    if (ctx.fase() === "klaar") return;
    ctx.zetTijd(Math.max(0, Date.now() - ctx.startTijd()));
    ctx.zetFase("klaar");
    ctx.zetIngediend(new Date().toISOString());
    ctx.zetBevestigLeeg(false);
    const verstuurd = stuurAntwoorden();
    if (verstuurd) ctx.startAckControle();
    else {
      ctx.zetNietVerstuurd(true);
      ctx.zetWachtOpAck(false);
    }
    ctx.bewaar();
  }

  function maakStand(afgerond = ctx.fase() === "klaar"): TestSpelerStand {
    return {
      antwoorden: Object.fromEntries(
        ctx.test().vragen.map((vraag) => [
          vraag.id,
          {
            waarde: ctx.antwoorden()[vraag.id]?.waarde ?? "",
            tijd: 0,
            ...(ctx.antwoorden()[vraag.id]?.troef
              ? { troef: ctx.antwoorden()[vraag.id]?.troef }
              : {}),
          },
        ]),
      ),
      klaar: afgerond,
      ...(ctx.ingediend() ? { ingediend: ctx.ingediend() } : {}),
      tijd: ctx.tijd(),
      troeven: { ...ctx.troeven() },
      hints: {},
    };
  }

  function stuurAntwoorden(afgerond = true): boolean {
    const kamer = ctx.kamer();
    if (!kamer || ctx.status() !== "verbonden") return false;
    const stand = maakStand(afgerond);
    kamer.stuur("intentie", {
      actie: "test:antwoord",
      speler: ctx.naam(),
      antwoorden: stand.antwoorden,
      tijd: stand.tijd,
      klaar: afgerond,
      ingediend: stand.ingediend,
    });
    return true;
  }

  function stuurVoortgang(): void {
    if (ctx.fase() !== "bezig") return;
    const bestaand = ctx.voortgangTimer();
    if (bestaand) clearTimeout(bestaand);
    ctx.zetVoortgangTimer(
      setTimeout(() => {
        ctx.zetVoortgangTimer(null);
        if (ctx.fase() !== "bezig") return;
        if (stuurAntwoorden(false)) ctx.zetNietVerstuurd(false);
        else ctx.zetNietVerstuurd(true);
      }, 450),
    );
  }

  function opnieuw(): void {
    const verstuurd = stuurAntwoorden();
    ctx.zetNietVerstuurd(!verstuurd);
    ctx.zetWachtOpAck(verstuurd);
    if (verstuurd) ctx.startAckControle();
    ctx.bewaar();
  }

  function startAckControle(): void {
    ctx.zetWachtOpAck(true);
    ctx.zetAckPogingen(1);
    ctx.planAckControle();
    ctx.bewaar();
  }

  return {
    begin,
    kies,
    zetTekst,
    heeftTroef,
    gebruikTroef,
    volgende,
    vorige,
    vraagInleveren,
    leverIn,
    maakStand,
    stuurAntwoorden,
    stuurVoortgang,
    opnieuw,
    startAckControle,
  };
}
