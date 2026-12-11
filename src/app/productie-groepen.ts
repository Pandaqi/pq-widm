import { t } from "../core/i18n";
import {
  MAX_GROEPEN,
  hernoemGroep,
  koppelKanaal,
  markeerPapier,
  telGroepOp,
  verwijderGroep,
  voegGroepToe as voegGroepToeKern,
  voegPapierSamen,
  wijsSpelerToe,
  zetGroepStand,
  type GroepenState,
} from "../core/groepen";
import {
  bewaarGroepenState,
  groepenStateVanSessie,
  startGroepenSessie,
} from "./groepen-sessie";
import { bewaarSessieOpslag, leesSessieOpslag } from "./sessie-opslag";
import { werkPortofoonKanalenBij } from "./portofoon-sessie";

export interface ProductieGroepenContext {
  sessie: () => { id: string; kamer?: string } | undefined;
  groepen: () => GroepenState | null;
  teams: () => number;
  zetGroepen: (state: GroepenState) => void;
  melding: (tekst: string) => void;
  isOpslagFout: () => boolean;
  zetOpslagFout: (fout: boolean) => void;
}

export function maakProductieGroepen(ctx: ProductieGroepenContext) {
  function bewaar(nieuw: GroepenState, regel?: string): void {
    const sessie = ctx.sessie();
    if (!sessie) {
      ctx.melding(t("spel.productie.sessie.nodig"));
      return;
    }
    const huidig = leesSessieOpslag();
    const inOpslag = huidig.sessies.find((item) => item.id === sessie.id);
    if (!inOpslag) {
      ctx.zetOpslagFout(true);
      ctx.melding(t("spel.productie.sessie.weg"));
      return;
    }
    const metGroepen = bewaarGroepenState(inOpslag, nieuw, regel);
    const bijgewerkt = werkPortofoonKanalenBij(metGroepen, nieuw);
    const gelukt = bewaarSessieOpslag({
      ...huidig,
      sessies: huidig.sessies.map((item) =>
        item.id === bijgewerkt.id ? bijgewerkt : item,
      ),
    });
    ctx.zetOpslagFout(!gelukt || ctx.isOpslagFout());
    ctx.zetGroepen(nieuw);
    window.dispatchEvent(new Event("pq:sessies-bijgewerkt"));
  }

  function start(): void {
    const sessie = ctx.sessie();
    if (!sessie) {
      ctx.melding(t("spel.productie.groepen.nodig"));
      return;
    }
    const huidig = leesSessieOpslag();
    const inOpslag = huidig.sessies.find((item) => item.id === sessie.id);
    if (!inOpslag) {
      ctx.zetOpslagFout(true);
      ctx.melding(t("spel.productie.sessie.weg"));
      return;
    }
    const gestart = startGroepenSessie(inOpslag, Math.max(1, ctx.teams()));
    const state = groepenStateVanSessie(gestart);
    if (!state) {
      ctx.melding(t("spel.productie.groepen.fout"));
      return;
    }
    const metKanalen = werkPortofoonKanalenBij(gestart, state);
    bewaarSessieOpslag({
      ...huidig,
      sessies: huidig.sessies.map((item) =>
        item.id === metKanalen.id ? metKanalen : item,
      ),
    });
    ctx.zetGroepen(state);
    window.dispatchEvent(new Event("pq:sessies-bijgewerkt"));
    ctx.melding(
      t("spel.productie.groepen.klaar", { aantal: state.groepen.length }),
    );
  }

  function voeg(naam: string, kanaal: string): boolean {
    const groepen = ctx.groepen();
    if (!groepen) return false;
    const uitkomst = voegGroepToeKern(
      groepen,
      { naam, kanaal },
      ctx.sessie()?.kamer ?? "pq-widm",
    );
    if (uitkomst.uitslag === "kanaalDubbel") {
      ctx.melding(t("spel.productie.kanaal.dubbel"));
      return false;
    }
    if (uitkomst.uitslag === "vol") {
      ctx.melding(t("spel.productie.groepen.vol", { maximum: MAX_GROEPEN }));
      return false;
    }
    if (!uitkomst.groep) return false;
    bewaar(
      uitkomst.state,
      t("spel.productie.groep.toegevoegd", {
        naam: uitkomst.groep.naam,
        kanaal: uitkomst.groep.kanaal,
      }),
    );
    ctx.melding(
      t("spel.productie.groep.kanaal", {
        naam: uitkomst.groep.naam,
        kanaal: uitkomst.groep.kanaal,
      }),
    );
    return true;
  }

  function hernoem(id: string, naam: string): boolean {
    const groepen = ctx.groepen();
    if (!groepen) return false;
    const uitkomst = hernoemGroep(groepen, id, naam);
    if (uitkomst.uitslag === "leeg") {
      ctx.melding(t("spel.productie.naam.nodig"));
      return false;
    }
    if (!uitkomst.groep || uitkomst.state === groepen) return true;
    bewaar(
      uitkomst.state,
      t("spel.productie.groep.hernoemd", { naam: uitkomst.groep.naam }),
    );
    ctx.melding(t("spel.productie.groep.heet", { naam: uitkomst.groep.naam }));
    return true;
  }

  function koppel(id: string, kanaal: string): boolean {
    const groepen = ctx.groepen();
    if (!groepen) return false;
    const uitkomst = koppelKanaal(groepen, id, kanaal);
    if (uitkomst.uitslag === "kanaalDubbel") {
      ctx.melding(t("spel.productie.kanaal.dubbel"));
      return false;
    }
    if (uitkomst.uitslag === "leeg") {
      ctx.melding(t("spel.productie.kanaal.nodig"));
      return false;
    }
    if (!uitkomst.groep || uitkomst.state === groepen) return true;
    bewaar(
      uitkomst.state,
      t("spel.productie.groep.koppelt", {
        naam: uitkomst.groep.naam,
        kanaal: uitkomst.groep.kanaal,
      }),
    );
    ctx.melding(
      t("spel.productie.kanaal.nu", { kanaal: uitkomst.groep.kanaal }),
    );
    return true;
  }

  function zetStand(id: string, punten: number): void {
    const groepen = ctx.groepen();
    if (!groepen) return;
    const nieuw = zetGroepStand(groepen, id, punten);
    if (nieuw !== groepen) bewaar(nieuw);
  }

  function stap(id: string, punten: number): void {
    const groepen = ctx.groepen();
    if (!groepen) return;
    bewaar(telGroepOp(groepen, id, punten));
  }

  function zetPapier(id: string, opPapier: boolean): void {
    const groepen = ctx.groepen();
    if (!groepen) return;
    const nieuw = markeerPapier(groepen, id, opPapier);
    if (nieuw === groepen) return;
    const groep = nieuw.groepen.find((item) => item.id === id);
    bewaar(
      nieuw,
      `${groep?.naam ?? id}: ${
        opPapier
          ? t("spel.groepen.papier.verder")
          : t("spel.groepen.online")
      }`,
    );
    ctx.melding(
      opPapier
        ? t("spel.productie.papier.verder")
        : t("spel.productie.weer.online"),
    );
  }

  function voegSamenMetPapier(id: string, punten: number): boolean {
    const groepen = ctx.groepen();
    if (!groepen) return false;
    const nieuw = voegPapierSamen(groepen, id, punten);
    if (nieuw === groepen) return false;
    const groep = nieuw.groepen.find((item) => item.id === id);
    bewaar(
      nieuw,
      t("spel.productie.papier.samen.log", {
        naam: groep?.naam ?? id,
        punten,
      }),
    );
    ctx.melding(
      t("spel.productie.papier.samen.klaar", { naam: groep?.naam ?? id }),
    );
    return true;
  }

  function wijsSpeler(naam: string, groepId: string | null): void {
    const groepen = ctx.groepen();
    if (!groepen) return;
    const uitkomst = wijsSpelerToe(groepen, naam, groepId);
    if (uitkomst.state === groepen) return;
    bewaar(
      uitkomst.state,
      uitkomst.groep
        ? t("spel.productie.speler.naar", {
            naam,
            groep: uitkomst.groep.naam,
          })
        : t("spel.productie.speler.zonder", { naam }),
    );
    ctx.melding(
      uitkomst.groep
        ? t("spel.productie.speler.zit", { naam, groep: uitkomst.groep.naam })
        : t("spel.productie.speler.geen", { naam }),
    );
  }

  function verwijder(id: string): void {
    const groepen = ctx.groepen();
    if (!groepen) return;
    const groep = groepen.groepen.find((item) => item.id === id);
    const nieuw = verwijderGroep(groepen, id);
    if (nieuw === groepen) return;
    bewaar(
      nieuw,
      t("spel.productie.groep.verwijderd", { naam: groep?.naam ?? id }),
    );
    ctx.melding(t("spel.productie.groep.weg"));
  }

  return {
    bewaar,
    start,
    voeg,
    hernoem,
    koppel,
    zetStand,
    stap,
    zetPapier,
    voegSamenMetPapier,
    wijsSpeler,
    verwijder,
  };
}
