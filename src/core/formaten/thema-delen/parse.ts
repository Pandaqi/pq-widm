import { leesKleur } from "../../widm/waarde";
import { TOKEN_PER_SLEUTEL } from "./model";
import { t } from "../../i18n";
import { normaliseer } from "../../widm/normaliseer";
import { leesDocument, zoekSleutel } from "../document";
import { FONT_GEWICHTEN, THEMA_TOKEN_DEFINITIES, fontBestaat, fontFamilieVanBestand, isVeiligPad, leegThema, padBestaat } from "./model";
import type { LeesOpties, ThemaResultaat, WidmThemaBestand } from "./model";

export function parseThema(
  tekst: string,
  opties: LeesOpties = {},
): ThemaResultaat {
  const document = leesDocument(tekst);
  const diagnoses = [...document.diagnoses];
  const thema = leegThema();
  const bestanden = opties.bestanden ?? [];

  const sectie = document.secties.find(
    (item) => normaliseer(item.titel) === normaliseer("Thema"),
  );
  if (!sectie) {
    diagnoses.push({
      ernst: "fout",
      regel: 1,
      code: "THEMA_GEEN_THEMA",
      bericht: t("thema.geenThema"),
    });
    return { thema, diagnoses };
  }

  for (const andere of document.secties) {
    if (andere === sectie) continue;
    diagnoses.push({
      ernst: "waarschuwing",
      regel: andere.regel,
      code: "THEMA_ONBEKENDE_SECTIE",
      bericht: t("thema.onbekendeSectie", { titel: andere.titel }),
    });
  }

  const naam = zoekSleutel(sectie.sleutels, "Naam");
  thema.naam = naam?.waarde.trim() ?? "";
  if (!thema.naam) {
    diagnoses.push({
      ernst: "fout",
      regel: naam?.regel ?? sectie.regel,
      code: "THEMA_NAAM",
      bericht: t("thema.naamVerplicht"),
    });
    thema.naam = "Naamloos thema";
  }

  for (const { sleutel, waarde, regel } of sectie.sleutels) {
    if (normaliseer(sleutel) === normaliseer("Naam")) continue;
    const token = TOKEN_PER_SLEUTEL.get(normaliseer(sleutel));
    if (!token) {
      thema.extra[sleutel] = waarde;
      diagnoses.push({
        ernst: "waarschuwing",
        regel,
        code: "THEMA_ONBEKENDE_SLEUTEL",
        bericht: t("thema.onbekendeSleutel", { sleutel }),
      });
      continue;
    }

    switch (token.type) {
      case "kleur": {
        const kleur = leesKleur(waarde);
        if (!kleur) {
          diagnoses.push({
            ernst: "fout",
            regel,
            code: "THEMA_KLEUR",
            bericht: t("thema.ongeldigeKleur", {
              sleutel: token.sleutel,
              waarde,
            }),
          });
          continue;
        }
        thema.waarden[token.sleutel] = kleur;
        continue;
      }
      case "font": {
        if (!waarde.trim()) {
          diagnoses.push({
            ernst: "fout",
            regel,
            code: "THEMA_FONT",
            bericht: t("thema.ongeldigFont", { sleutel: token.sleutel }),
          });
          continue;
        }
        if (/url\s*\(|@font-face/i.test(waarde)) {
          diagnoses.push({
            ernst: "fout",
            regel,
            code: "THEMA_FONT",
            bericht: t("thema.ongeldigFont", { sleutel: token.sleutel }),
          });
          continue;
        }
        thema.waarden[token.sleutel] = waarde.trim();
        if (!fontBestaat(waarde, bestanden)) {
          diagnoses.push({
            ernst: "waarschuwing",
            regel,
            code: "THEMA_FONT_ONTBREEKT",
            bericht: t("thema.fontOntbreekt", { waarde }),
          });
        }
        continue;
      }
      case "lengte": {
        const schoon = waarde.trim();
        if (!/^(?:0|\d+(?:[.,]\d+)?(?:px|rem))$/.test(schoon)) {
          diagnoses.push({
            ernst: "fout",
            regel,
            code: "THEMA_LENGTE",
            bericht: t("thema.ongeldigeLengte", { sleutel: token.sleutel }),
          });
          continue;
        }
        thema.waarden[token.sleutel] = schoon.replace(",", ".");
        continue;
      }
      case "keuze": {
        const gekozen = token.keuzes?.find(
          (keuze) => normaliseer(keuze) === normaliseer(waarde),
        );
        if (!gekozen) {
          diagnoses.push({
            ernst: "fout",
            regel,
            code: "THEMA_KEUZE",
            bericht: t("thema.ongeldigeKeuze", {
              sleutel: token.sleutel,
              opties: (token.keuzes ?? []).join(", "),
            }),
          });
          continue;
        }
        thema.waarden[token.sleutel] = gekozen;
        continue;
      }
      case "getal": {
        const getal = Number(waarde.trim().replace(",", "."));
        if (
          !Number.isFinite(getal) ||
          (token.min !== undefined && getal < token.min) ||
          (token.max !== undefined && getal > token.max)
        ) {
          diagnoses.push({
            ernst: "fout",
            regel,
            code: "THEMA_GETAL",
            bericht: t("thema.ongeldigGetal", {
              sleutel: token.sleutel,
              min: token.min ?? 0,
              max: token.max ?? "…",
            }),
          });
          continue;
        }
        thema.waarden[token.sleutel] = getal;
        continue;
      }
      case "pad": {
        const pad = waarde.trim();
        if (normaliseer(pad) !== "geen" && !isVeiligPad(pad)) {
          diagnoses.push({
            ernst: "fout",
            regel,
            code: "THEMA_PAD",
            bericht: t("thema.ongeldigPad", { sleutel: token.sleutel }),
          });
          continue;
        }
        thema.waarden[token.sleutel] = pad;
        if (!padBestaat(pad, bestanden)) {
          diagnoses.push({
            ernst: "waarschuwing",
            regel,
            code: "THEMA_PAD_ONTBREEKT",
            bericht: t("thema.padOntbreekt", { pad }),
          });
        }
        continue;
      }
      case "tekst": {
        thema.waarden[token.sleutel] = waarde;
        continue;
      }
    }
  }

  const versie = thema.waarden.versie;
  thema.versie =
    typeof versie === "number" && Number.isInteger(versie) && versie >= 1
      ? versie
      : 1;
  if (thema.versie > 1) {
    diagnoses.push({
      ernst: "waarschuwing",
      regel: zoekSleutel(sectie.sleutels, "Versie")?.regel ?? sectie.regel,
      code: "THEMA_VERSIE",
      bericht: t("thema.versie", { versie: thema.versie }),
    });
  }

  return { thema, diagnoses };
}

