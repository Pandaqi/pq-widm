import { t } from "../../i18n";
import { normaliseer } from "../../widm/normaliseer";
import { duurNaarTekst, leesDuur } from "../../widm/waarde";
import {
  leesDocument,
  schrijfDocument,
  zoekSleutel,
  type DocumentRecord,
  type DocumentSectie,
  type DocumentUitvoerSectie,
} from "../document";
import { BEKENDE_SLEUTELS, ANTWOORD_SLEUTELS, leegResultaat, leesAntwoord, leesGetal, leesJaNee, bewaarSectie } from "./model";
import type { ResultaatAntwoord, ResultaatBestandResultaat, WidmResultaatBestand } from "./model";

export function parseResultaatBestand(tekst: string): ResultaatBestandResultaat {
  const document = leesDocument(tekst);
  const diagnoses = [...document.diagnoses];
  const resultaat = leegResultaat();
  const meld = (regel: number, code: string, bericht: string): void => {
    diagnoses.push({ ernst: "fout", regel: Math.max(1, regel), code, bericht });
  };

  const secties = document.secties.filter(
    (sectie) => normaliseer(sectie.titel) === normaliseer("Resultaat"),
  );
  const antwoordSecties = document.secties.filter(
    (sectie) => normaliseer(sectie.titel) === normaliseer("Antwoorden"),
  );

  if (secties.length > 1) {
    diagnoses.push({
      ernst: "waarschuwing",
      regel: secties[1]?.regel ?? 1,
      code: "RESULTAAT_DUBBELE_SECTIE",
      bericht: t("resultaat.dubbeleSectie"),
    });
  }

  const sectie = secties[0];
  if (!sectie) {
    meld(1, "RESULTAAT_GEEN_RESULTAAT", t("resultaat.geenResultaat"));
  } else {
    for (const { sleutel, waarde, regel } of sectie.sleutels) {
      const sleutelNaam = normaliseer(sleutel);
      if (!BEKENDE_SLEUTELS.has(sleutelNaam)) {
        resultaat.extra[sleutel] = waarde;
        continue;
      }
      switch (sleutelNaam) {
        case "versie": {
          const versie = leesGetal(waarde);
          if (versie === null || !Number.isInteger(versie) || versie < 1) {
            meld(regel, "RESULTAAT_VERSIE", t("resultaat.ongeldigeVersie"));
            break;
          }
          resultaat.versie = versie;
          if (versie > 1) {
            diagnoses.push({
              ernst: "waarschuwing",
              regel,
              code: "RESULTAAT_TOEKOMSTIGE_VERSIE",
              bericht: t("resultaat.versie", { versie }),
            });
          }
          break;
        }
        case "sessie":
          resultaat.sessieId = waarde.trim();
          break;
        case "pakket":
          resultaat.pakketNaam = waarde.trim() || undefined;
          break;
        case "speler":
          resultaat.speler = waarde.trim();
          break;
        case "tool":
          resultaat.tool = waarde.trim();
          break;
        case "onderdeel":
          resultaat.onderdeel = waarde.trim() || undefined;
          break;
        case "ingediend":
          resultaat.ingediend = waarde.trim() || undefined;
          break;
        case "tijd": {
          const tijd = leesDuur(waarde);
          if (tijd === null) {
            meld(regel, "RESULTAAT_DUUR", t("resultaat.ongeldigeDuur", {
              veld: "Tijd",
            }));
            break;
          }
          resultaat.tijd = tijd;
          break;
        }
        		case "score":
		case "pot": {
		  const getal = leesGetal(waarde);
		  if (getal === null) {
			meld(regel, "RESULTAAT_GETAL", t("resultaat.ongeldigGetal", {
			  veld: sleutel,
			}));
			break;
		  }
		  if (sleutelNaam === "score") resultaat.score = getal;
		  else resultaat.pot = getal;
		  break;
		}
      }
    }

    if (!resultaat.sessieId) {
      meld(
        zoekSleutel(sectie.sleutels, "Sessie")?.regel ?? sectie.regel,
        "RESULTAAT_SESSIE",
        t("resultaat.verplicht", { veld: "Sessie" }),
      );
    }
    if (!resultaat.speler) {
      meld(
        zoekSleutel(sectie.sleutels, "Speler")?.regel ?? sectie.regel,
        "RESULTAAT_SPELER",
        t("resultaat.verplicht", { veld: "Speler" }),
      );
    }
    if (!resultaat.tool) {
      meld(
        zoekSleutel(sectie.sleutels, "Tool")?.regel ?? sectie.regel,
        "RESULTAAT_TOOL",
        t("resultaat.verplicht", { veld: "Tool" }),
      );
    }
  }

  for (const antwoordSectie of antwoordSecties) {
    for (const record of antwoordSectie.records) {
      resultaat.antwoorden.push(leesAntwoord(record, meld));
    }
  }

  for (const andere of document.secties) {
    if (andere === sectie || antwoordSecties.includes(andere)) continue;
    resultaat.extraSecties.push(bewaarSectie(andere));
  }

  return { resultaat, diagnoses };
}

/** Schrijft een canoniek `.widm-resultaat`. */
export function serialiseerResultaatBestand(
  resultaat: WidmResultaatBestand,
): string {
  const sleutels: Array<readonly [string, string]> = [
    ["Versie", String(resultaat.versie)],
    ["Sessie", resultaat.sessieId],
  ];
  if (resultaat.pakketNaam) sleutels.push(["Pakket", resultaat.pakketNaam]);
  sleutels.push(
    ["Speler", resultaat.speler],
    ["Tool", resultaat.tool],
  );
  if (resultaat.onderdeel) sleutels.push(["Onderdeel", resultaat.onderdeel]);
  if (resultaat.ingediend) sleutels.push(["Ingediend", resultaat.ingediend]);
  if (resultaat.tijd !== undefined) {
    sleutels.push(["Tijd", duurNaarTekst(resultaat.tijd)]);
  }
  if (resultaat.score !== undefined) {
    sleutels.push(["Score", String(resultaat.score)]);
  }
  if (resultaat.pot !== undefined) {
    sleutels.push(["Pot", String(resultaat.pot)]);
  }
  for (const [sleutel, waarde] of Object.entries(resultaat.extra)) {
    sleutels.push([sleutel, waarde]);
  }

  const secties: DocumentUitvoerSectie[] = [
    { titel: "Resultaat", sleutels },
  ];

  if (resultaat.antwoorden.length > 0) {
    secties.push({
      titel: "Antwoorden",
      records: resultaat.antwoorden.map((antwoord) => {
        const antwoordSleutels: Array<readonly [string, string]> = [];
        if (antwoord.vraag !== undefined) {
          antwoordSleutels.push(["Vraag", antwoord.vraag]);
        }
        if (antwoord.antwoord !== undefined) {
          antwoordSleutels.push(["Antwoord", antwoord.antwoord]);
        }
        if (antwoord.correct !== undefined) {
          antwoordSleutels.push(["Correct", antwoord.correct ? "Ja" : "Nee"]);
        }
        if (antwoord.punten !== undefined) {
          antwoordSleutels.push(["Punten", String(antwoord.punten)]);
        }
        if (antwoord.troef !== undefined) {
          antwoordSleutels.push(["Troef", antwoord.troef]);
        }
        for (const [sleutel, waarde] of Object.entries(antwoord.extra)) {
          antwoordSleutels.push([sleutel, waarde]);
        }
        return { titel: antwoord.nummer, sleutels: antwoordSleutels };
      }),
    });
  }

  for (const extra of resultaat.extraSecties) {
    secties.push({
      titel: extra.titel,
      sleutels: extra.sleutels,
      records: extra.records,
    });
  }

  return schrijfDocument(secties);
}

