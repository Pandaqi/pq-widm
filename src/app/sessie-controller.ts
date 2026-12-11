/**
 * De regels voor het verlaten van een modus en voor de knoppen op een
 * sessiekaart. De functies zijn puur: ze geven de nieuwe lijst en een melding
 * terug. De app bewaart het resultaat en opent zo nodig een rol.
 */
import type { WidmSessieBestand } from "../core/formaten/sessie";
import { serialiseerSessieBestand } from "../core/formaten";
import { t, type BerichtSleutel } from "../core/i18n";
import { verlaatModus, type Modus } from "../core/modus";
import {
  archiveerSessie,
  dupliceerSessie,
  hervatSessie,
  heropenSessie,
  opnieuwSpelen,
  pauzeerAndereActieve,
  pauzeerSessie,
  rondSessieAf,
  startSessie,
} from "../core/sessie/cyclus";
import type { SessieActie } from "./sessie-acties";

export interface SessieUitkomst {
  sessies: WidmSessieBestand[];
  actief: string | null;
  melding?: string;
  naarHub?: boolean;
  actiefPakket?: string | null;
  download?: { tekst: string; naam: string };
}

const KLAAR_TEKST: Record<Modus, BerichtSleutel> = {
  start: "modus.start",
  editen: "modus.klaar.editen",
  spelen: "modus.klaar.spelen",
  afterparty: "modus.klaar.afterparty",
};

function metLog(
  sessie: WidmSessieBestand,
  regel: string,
  nu: string,
): WidmSessieBestand {
  return {
    ...sessie,
    log: [...sessie.log, { tijd: nu, regel }],
  };
}

function vervang(
  sessies: WidmSessieBestand[],
  id: string,
  volgende: WidmSessieBestand,
): WidmSessieBestand[] {
  return sessies.map((sessie) => (sessie.id === id ? volgende : sessie));
}

/** De knop in de header verlaat de huidige modus. */
export function verlaatModusUitkomst(
  modus: Modus,
  sessies: WidmSessieBestand[],
  actieveSessie: WidmSessieBestand | undefined,
  bevestig: (vraag: string) => boolean,
): SessieUitkomst | null {
  const stap = verlaatModus(modus);
  if (stap === "niets") return null;
  if (!bevestig(t(`modus.confirm.${modus}` as BerichtSleutel))) return null;

  const nu = new Date().toISOString();
  let volgende = sessies;
  let actief = actieveSessie?.id ?? null;

  if (stap === "pauzeer" && actieveSessie) {
    volgende = vervang(
      sessies,
      actieveSessie.id,
      metLog(pauzeerSessie(actieveSessie, nu), t("sessie.log.gepauzeerd"), nu),
    );
    actief = null;
  } else if (stap === "archiveer" && actieveSessie) {
    volgende = vervang(
      sessies,
      actieveSessie.id,
      metLog(
        archiveerSessie(actieveSessie, nu),
        t("sessie.log.gearchiveerd"),
        nu,
      ),
    );
    actief = null;
  }

  return {
    sessies: volgende,
    actief,
    melding: t(KLAAR_TEKST[modus]),
    naarHub: true,
    ...(stap === "archiveer" || stap === "stop-editen"
      ? { actiefPakket: null }
      : {}),
  };
}

/** De knop "Rond de avond af" op het dashboard. */
export function rondAvondAfUitkomst(
  sessie: WidmSessieBestand,
  sessies: WidmSessieBestand[],
  bevestig: (vraag: string) => boolean,
): SessieUitkomst | null {
  if (!bevestig(t("dashboard.afrondenConfirm"))) return null;
  const nu = new Date().toISOString();
  const bijgewerkt = metLog(
    rondSessieAf(sessie, nu),
    t("sessie.log.afgerond"),
    nu,
  );
  return {
    sessies: vervang(sessies, sessie.id, bijgewerkt),
    actief: sessie.id,
    melding: t("sessie.afgerond", { naam: sessie.naam }),
    naarHub: true,
  };
}

/** Eén ingang voor alle knoppen van een sessiekaart. */
export function sessieActieUitkomst(
  actie: SessieActie,
  id: string,
  sessies: WidmSessieBestand[],
  actieveSessieId: string | null,
  huidigActiefPakket: string | null,
  bevestig: (vraag: string) => boolean,
): SessieUitkomst | null {
  const sessie = sessies.find((item) => item.id === id);
  if (!sessie) return null;
  const nu = new Date().toISOString();

  switch (actie) {
    case "hervat": {
      let bijgewerkt = sessie;
      if (sessie.status === "nieuw" || sessie.status === "lobby") {
        bijgewerkt = metLog(startSessie(sessie, nu), t("sessie.log.gestart"), nu);
      } else if (sessie.status === "gepauzeerd") {
        bijgewerkt = metLog(hervatSessie(sessie, nu), t("sessie.log.hervat"), nu);
      }
      return {
        sessies: pauzeerAndereActieve(
          vervang(sessies, id, bijgewerkt),
          id,
          nu,
        ),
        actief: id,
        actiefPakket: sessie.pakket.installatieId ?? huidigActiefPakket,
        naarHub: true,
        ...(sessie.status === "gepauzeerd"
          ? { melding: t("sessie.hervat", { naam: sessie.naam }) }
          : {}),
      };
    }
    case "pauzeer":
      return {
        sessies: vervang(
          sessies,
          id,
          metLog(pauzeerSessie(sessie, nu), t("sessie.log.gepauzeerd"), nu),
        ),
        actief: actieveSessieId,
        melding: t("sessie.gepauzeerd", { naam: sessie.naam }),
      };
    case "afronden":
      return {
        sessies: vervang(
          sessies,
          id,
          metLog(rondSessieAf(sessie, nu), t("sessie.log.afgerond"), nu),
        ),
        actief: actieveSessieId,
        melding: t("sessie.afgerond", { naam: sessie.naam }),
      };
    case "heropen":
      return {
        sessies: pauzeerAndereActieve(
          vervang(
            sessies,
            id,
            metLog(heropenSessie(sessie, nu), t("sessie.log.hervat"), nu),
          ),
          id,
          nu,
        ),
        actief: id,
      };
    case "archiveer":
      if (!bevestig(t("sessie.confirm.archief", { naam: sessie.naam }))) {
        return null;
      }
      return {
        sessies: vervang(
          sessies,
          id,
          metLog(archiveerSessie(sessie, nu), t("sessie.log.gearchiveerd"), nu),
        ),
        actief: actieveSessieId === id ? null : actieveSessieId,
        melding: t("sessie.gearchiveerd", { naam: sessie.naam }),
      };
    case "verwijder":
      if (!bevestig(t("sessie.confirm.verwijder", { naam: sessie.naam }))) {
        return null;
      }
      return {
        sessies: sessies.filter((item) => item.id !== id),
        actief: actieveSessieId === id ? null : actieveSessieId,
        melding: t("sessie.verwijderd", { naam: sessie.naam }),
      };
    case "exporteer":
      return {
        sessies,
        actief: actieveSessieId,
        download: {
          tekst: serialiseerSessieBestand(sessie),
          naam: sessie.naam,
        },
      };
    case "dupliceer": {
      const kopie = dupliceerSessie(sessie, nu);
      return {
        sessies: [...sessies, kopie],
        actief: actieveSessieId,
        melding: t("sessie.gedupliceerd", { naam: sessie.naam }),
      };
    }
    case "opnieuw": {
      const nieuw = metLog(opnieuwSpelen(sessie, nu), t("sessie.log.gestart"), nu);
      return {
        sessies: pauzeerAndereActieve([...sessies, nieuw], nieuw.id, nu),
        actief: nieuw.id,
        melding: t("sessie.opnieuw", { naam: sessie.naam }),
        naarHub: true,
      };
    }
    case "scherm":
    case "speler":
      return null;
  }
}
