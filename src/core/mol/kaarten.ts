/**
 * Printbare kaarten. De joinkaart bevat alleen een naam en een code. De
 * rolkaart bevat alleen de eigen uitkomst en gaat dicht in een envelop. De
 * joker- en vrijstellingskaarten komen uit het grootboek, één per token.
 * Alle soorten zijn A4 met een vouwlijn, zodat je ze op papier kunt knippen.
 */
import { normaliseer } from "../widm/normaliseer";
import { molTeller } from "./kern";
import type { MolDefinitie, MolState } from "./types";

function escapeHtml(waarde: string): string {
  return waarde
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const STIJL = `
  @page { size: A4; margin: 12mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: Georgia, "Times New Roman", serif;
    color: #14180f;
    background: #fff;
  }
  h1 { font-size: 16pt; margin: 0 0 8mm; }
  .kaart {
    border: 1.5pt dashed #6b7263;
    border-radius: 4mm;
    padding: 12mm 10mm;
    margin: 0 0 10mm;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .label {
    margin: 0 0 4mm;
    font-family: Arial, sans-serif;
    font-size: 8pt;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #4b5344;
  }
  .naam { font-size: 22pt; margin: 0 0 6mm; }
  .code {
    font-family: "Courier New", monospace;
    font-size: 26pt;
    letter-spacing: 0.16em;
    margin: 0 0 6mm;
  }
  .rol { font-size: 20pt; font-weight: 700; margin: 0 0 6mm; }
  .klein { font-size: 10pt; line-height: 1.5; margin: 0; }
  .vouw {
    margin-top: 8mm;
    padding-top: 4mm;
    border-top: 1pt dashed #6b7263;
    font-family: Arial, sans-serif;
    font-size: 8pt;
    color: #4b5344;
  }
`;

function kaartInhoud(inhoud: string): string {
  return `<section class="kaart">${inhoud}</section>`;
}

/**
 * Bouwt de printpagina. `join` is de open kaart met naam en code. `rol` is de
 * dichte kaart met alleen de eigen uitkomst. `joker` en `vrijstelling` printen
 * één kaart per token. Geen enkele kaart bevat een lijst met alle rollen.
 */
export function molPrintHtml(
  definitie: MolDefinitie,
  state: MolState,
  soort: "rol" | "join" | "joker" | "vrijstelling",
): string {
  const kaarten: string[] = [];
  if (soort === "join") {
    for (const speler of state.spelers) {
      const eigen = state.codes.filter((item) => item.speler === speler);
      const codes: Array<{ code: string }> =
        eigen.length > 0 ? eigen : [{ code: "------" }];
      for (const { code } of codes) {
        kaarten.push(
          kaartInhoud(
            `<p class="label">Toegang voor de lobby</p>` +
              `<h2 class="naam">${escapeHtml(speler)}</h2>` +
              `<p class="code">${escapeHtml(code)}</p>` +
              `<p class="klein">Open de rolcheck op je eigen telefoon, typ deze code in en wacht op antwoord. Houd je scherm voor jezelf.</p>` +
              `<p class="vouw">Vouw hier dicht of knip hier langs.</p>`,
          ),
        );
      }
    }
  } else if (soort === "rol") {
    for (const speler of state.spelers) {
      const isMol = state.mol === speler;
      const rol = isMol ? "Jij bent de mol" : "Jij bent kandidaat";
      const molinfo =
        isMol && definitie.molinfo
          ? `<p class="klein"><strong>Alleen voor jou:</strong> ${escapeHtml(definitie.molinfo)}</p>`
          : "";
      const geheimen = definitie.geheimen
        .filter(
          (geheim) =>
            geheim.onthul === "bijstart" &&
            normaliseer(geheim.voor) === normaliseer(speler),
        )
        .map(
          (geheim) =>
            `<p class="klein"><strong>${escapeHtml(geheim.naam)}:</strong> ${escapeHtml(geheim.tekst)}</p>`,
        )
        .join("");
      kaarten.push(
        kaartInhoud(
          `<p class="label">Persoonlijke rolkaart</p>` +
            `<h2 class="naam">${escapeHtml(speler)}</h2>` +
            `<p class="rol">${rol}</p>` +
            molinfo +
            geheimen +
            `<p class="klein">Open deze kaart pas als je alleen bent. Vouw hem daarna dicht of stop hem terug in de envelop.</p>` +
            `<p class="vouw">Vouw hier dicht en plak vast.</p>`,
        ),
      );
    }
  } else {
    const naam = soort === "joker" ? "Joker" : "Vrijstelling";
    const uitleg =
      soort === "joker"
        ? "Lever deze kaart in bij de spelleider. Hij noteert de inzet in het grootboek."
        : "Lever deze kaart in bij de spelleider. Hij maakt je veilig bij de executie en noteert het in het grootboek.";
    for (const speler of state.spelers) {
      const aantal = molTeller(state, speler)[
        soort === "joker" ? "jokers" : "vrijstellingen"
      ];
      for (let index = 0; index < aantal; index += 1) {
        kaarten.push(
          kaartInhoud(
            `<p class="label">${naam}kaart</p>` +
              `<h2 class="naam">${escapeHtml(speler)}</h2>` +
              `<p class="rol">${naam}</p>` +
              `<p class="klein">${uitleg}</p>` +
              `<p class="vouw">Vouw hier dicht of knip hier langs.</p>`,
          ),
        );
      }
    }
  }

  const titel =
    soort === "join"
      ? `Joinkaarten · ${definitie.naam}`
      : soort === "rol"
        ? `Rolkaarten · ${definitie.naam}`
        : soort === "joker"
          ? `Jokerkaarten · ${definitie.naam}`
          : `Vrijstellingskaarten · ${definitie.naam}`;
  return `<!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(titel)}</title>
<style>${STIJL}</style>
</head>
<body>
<h1>${escapeHtml(titel)}</h1>
${kaarten.join("\n")}
</body>
</html>
`;
}
