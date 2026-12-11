/**
 * Het printcentrum van M23. Elke print is één HTML-document dat de app in een
 * nieuw venster opent. De print gebruikt het thema, heeft snij- en vouwhints
 * en bevat nooit scripts.
 */
import type { WidmPakket, WidmRecord } from "../widm/types";
import { productieDefinitieVanPakket } from "./definitie";
import {
  formatteerProductieDuur,
  maakMateriaallijst,
  maakProductiePlanning,
} from "./kern";
import type { ProductieDefinitie, ProductiePrintSoort } from "./types";
import { escapeHtml, klok, kop, lijstOfLeeg } from "./print-hulp";
import { bordjes, briefgeld, enveloppen, jokers, molboekjesHtml, naamkaartjes, testformulieren, vrijstellingen } from "./print-kaarten";
import { qrBlok } from "./print-qr";

export interface PrintThema {
  accent: string;
  accentTekst: string;
  achtergrond: string;
  tekst: string;
}

export interface ProductiePrintOpties {
  thema?: Partial<PrintThema>;
  /** Een data-URL van de QR-code. */
  qr?: string;
  /** De link onder de QR-code. */
  link?: string;
  /** ISO-datum voor de voettekst. */
  nu?: string;
  /** Toon namen op het printmateriaal. Standaard waar als molboekjes gevraagd zijn. */
  namen?: boolean;
}

const STANDAARD_THEMA: PrintThema = {
  accent: "#1f5c40",
  accentTekst: "#ffffff",
  achtergrond: "#fffdf7",
  tekst: "#141414",
};

function draaiboekHtml(
  pakket: WidmPakket,
  definitie: ProductieDefinitie,
  pocket: boolean,
): string {
  const start = Date.now();
  const planning = maakProductiePlanning(definitie, start);
  const regels = definitie.draaiboek
    .map((regel, index) => {
      const tijd = planning[index];
      return `<section class="kaart">
        <p class="nummer">Opdracht ${index + 1} · ${
          tijd ? `${klok(tijd.startMs)}–${klok(tijd.eindMs)}` : "tijd onbekend"
        }</p>
        <h2>${escapeHtml(regel.naam)}</h2>
        <p class="sterk">${escapeHtml(
          regel.tijdMs === null
            ? "Duur onbekend"
            : formatteerProductieDuur(regel.tijdMs),
        )}${regel.binnen === false ? " · buiten" : regel.binnen === true ? " · binnen" : ""}</p>
        <div class="rij">
          <div>
            <h3>Materiaal</h3>
            ${lijstOfLeeg(regel.materiaal)}
          </div>
          <div>
            <h3>Crew</h3>
            ${lijstOfLeeg(regel.crew)}
          </div>
        </div>
        <h3>Opzet</h3>
        <p class="blok">${escapeHtml(regel.opzet || "Nog niet ingevuld.")}</p>
        <h3>Binnenalternatief</h3>
        <p class="blok">${escapeHtml(regel.reserve || "Nog geen binnenalternatief.")}</p>
        ${
          pocket
            ? ""
            : `<h3>Checklist en print</h3>
        ${lijstOfLeeg([...regel.checklist, ...regel.print])}`
        }
      </section>`;
    })
    .join("");

  return `${kop(
    pakket,
    pocket ? "Draaiboek in zakformaat" : "Draaiboek",
    pocket
      ? "Voor de spelleider. Houd dit bij de hand."
      : "Tijd, materiaal, crew, opzet en het binnenalternatief.",
  )}
  <p class="snijhint">Knip langs de stippellijn als je de kaarten los wilt knippen.</p>
  ${regels || '<p class="leeg">Dit pakket heeft geen opdrachten.</p>'}
  <section class="kaart">
    <h2>Materiaallijst</h2>
    ${materiaalTabel(definitie)}
  </section>`;
}

function materiaalTabel(definitie: ProductieDefinitie): string {
  const lijst = maakMateriaallijst(definitie);
  if (lijst.length === 0) return '<p class="leeg">Geen materiaal ingevuld.</p>';
  return `<table>
    <thead><tr><th>Aantal</th><th>Materiaal</th><th>Waar</th><th>Wie</th></tr></thead>
    <tbody>${lijst
      .map(
        (regel) =>
          `<tr><td>${regel.aantal}</td><td>${escapeHtml(regel.naam)}</td><td>${escapeHtml(
            regel.waar,
          )}</td><td>${escapeHtml(regel.wie)}</td></tr>`,
      )
      .join("")}</tbody>
  </table>`;
}

function checklistHtml(
  pakket: WidmPakket,
  definitie: ProductieDefinitie,
): string {
  const taken = definitie.taken
    .map(
      (taak) => `<tr>
        <td class="vakje"></td>
        <td>${escapeHtml(taak.naam)}</td>
        <td>${escapeHtml(taak.wie)}</td>
        <td>${escapeHtml(taak.wanneer)}</td>
      </tr>`,
    )
    .join("");
  const checklist = definitie.checklist
    .map(
      (item) => `<li><span class="vakje"></span>${escapeHtml(item)}</li>`,
    )
    .join("");
  const materiaal = maakMateriaallijst(definitie)
    .map(
      (regel) =>
        `<li><span class="vakje"></span>${regel.aantal} ${escapeHtml(regel.naam)}${
          regel.waar ? ` · ${escapeHtml(regel.waar)}` : ""
        }</li>`,
    )
    .join("");
  const planning = maakProductiePlanning(definitie, Date.now());
  const tijden = planning
    .map(
      (regel) =>
        `<tr><td>${klok(regel.startMs)}</td><td>${escapeHtml(regel.naam)}</td><td>${formatteerProductieDuur(
          regel.duurMs,
        )}</td></tr>`,
    )
    .join("");

  return `${kop(
    pakket,
    "Checklist",
    "Vink af voordat de spelers binnenkomen.",
  )}
  <p class="snijhint">Knip langs de stippellijn als je hem wilt ophangen.</p>
  <section class="kaart">
    <h2>Taken</h2>
    <table><thead><tr><th>Klaar</th><th>Taak</th><th>Wie</th><th>Wanneer</th></tr></thead><tbody>${
      taken || '<tr><td class="vakje"></td><td>Geen taken ingevuld.</td><td></td><td></td></tr>'
    }</tbody></table>
  </section>
  <section class="kaart">
    <h2>Afvinken</h2>
    <p class="klein">Je kunt elke regel afvinken voordat de spelers komen.</p>
    ${checklist ? `<ul class="checks">${checklist}</ul>` : '<p class="leeg">Geen checklistpunten.</p>'}
    <h3>Materiaal</h3>
    ${materiaal ? `<ul class="checks">${materiaal}</ul>` : '<p class="leeg">Geen materiaal.</p>'}
  </section>
  <section class="kaart">
    <h2>Tijdlijn</h2>
    <table><thead><tr><th>Start</th><th>Opdracht</th><th>Duur</th></tr></thead><tbody>${
      tijden || '<tr><td></td><td>Geen opdrachten.</td><td></td></tr>'
    }</tbody></table>
  </section>`;
}

export function maakProductiePrintHtml(
  pakket: WidmPakket,
  soort: ProductiePrintSoort,
  opties: ProductiePrintOpties = {},
): string {
  const definitie = productieDefinitieVanPakket(pakket);
  const thema: PrintThema = { ...STANDAARD_THEMA, ...opties.thema };
  const namen =
    opties.namen ??
    (definitie.print.includes("molboekjes") || definitie.print.includes("naamkaartjes"));
  const a5 = soort === "molboekjes";
  const pocket = soort === "pocket";

  let inhoud: string;
  switch (soort) {
    case "draaiboek":
      inhoud = draaiboekHtml(pakket, definitie, false);
      break;
    case "pocket":
      inhoud = draaiboekHtml(pakket, definitie, true);
      break;
    case "briefgeld":
      inhoud = `${kop(pakket, "Briefgeld", "Knip de briefjes uit.")}${briefgeld()}`;
      break;
    case "jokers":
      inhoud = jokers(pakket, definitie);
      break;
    case "vrijstellingen":
      inhoud = `${kop(pakket, "Vrijstellingen", "Drie soorten, elk met eigen regels.")}${vrijstellingen()}`;
      break;
    case "enveloppen":
      inhoud = `${kop(pakket, "Enveloppen", "Voor de molbrief, hints en opdrachten.")}${enveloppen()}`;
      break;
    case "molboekjes":
      inhoud = molboekjesHtml(pakket, definitie, namen);
      break;
    case "testformulieren":
      inhoud = testformulieren(pakket);
      break;
    case "naamkaartjes":
      inhoud = `${kop(pakket, "Naamkaartjes", "Voor spelers en crew.")}${naamkaartjes(
        pakket,
        definitie,
      )}`;
      break;
    case "bordjes":
      inhoud = `${kop(pakket, "Bordjes", "Groot genoeg voor op de deur of tafel.")}${bordjes()}`;
      break;
    case "checklist":
      inhoud = checklistHtml(pakket, definitie);
      break;
    default:
      inhoud = "";
  }

  inhoud += qrBlok(opties);

  const datum = opties.nu
    ? new Date(opties.nu).toLocaleDateString("nl-NL")
    : new Date().toLocaleDateString("nl-NL");

  return `<!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(pakket.naam)} · ${soort}</title>
<style>
  @page { size: ${a5 ? "A5" : "A4"}; margin: 12mm; }
  :root {
    --thema-accent: ${thema.accent};
    --thema-accent-tekst: ${thema.accentTekst};
    --thema-achtergrond: ${thema.achtergrond};
    --thema-tekst: ${thema.tekst};
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #fff; color: var(--thema-tekst); }
  body {
    font-family: Georgia, "Times New Roman", serif;
    font-size: ${pocket ? "9pt" : "11pt"};
    line-height: 1.4;
  }
  .kop { border-bottom: 3px solid var(--thema-accent); margin-bottom: 7mm; padding-bottom: 2mm; }
  .merk { margin: 0 0 1.5mm; font-family: Arial, sans-serif; font-size: 7.5pt; letter-spacing: 0.14em; text-transform: uppercase; color: var(--thema-accent); }
  h1 { margin: 0; font-size: ${pocket ? "18pt" : "25pt"}; line-height: 1.05; }
  h2 { margin: 0 0 1.5mm; font-size: ${pocket ? "12pt" : "15pt"}; line-height: 1.15; }
  h3 { margin: 2.5mm 0 1mm; font-family: Arial, sans-serif; font-size: 8pt; text-transform: uppercase; letter-spacing: 0.08em; color: var(--thema-accent); }
  .pakket { margin: 1.5mm 0 0; font-size: 12pt; font-weight: 700; }
  .onder, .klein, .leeg { color: #444; }
  .onder { margin: 1mm 0 0; }
  p { margin: 0 0 2mm; }
  ul { margin: 1mm 0 2mm; padding-left: 5mm; }
  li { margin-bottom: 0.8mm; }
  .kaart { border: 1px solid var(--thema-tekst); padding: 4mm; margin: 0 0 4mm; break-inside: avoid; page-break-inside: avoid; }
  .kaart h2 { color: var(--thema-tekst); }
  .nummer { margin: 0 0 1mm; font-family: Arial, sans-serif; font-size: 7.5pt; text-transform: uppercase; letter-spacing: 0.1em; color: #555; }
  .sterk { font-weight: 700; }
  .blok { white-space: pre-line; }
  .rij { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; }
  table { width: 100%; border-collapse: collapse; }
  th, td { border: 1px solid var(--thema-tekst); padding: 2mm; text-align: left; vertical-align: top; }
  th { font-family: Arial, sans-serif; font-size: 8pt; background: color-mix(in srgb, var(--thema-accent) 12%, white); }
  .groot { margin: 0; font-size: ${pocket ? "13pt" : "19pt"}; font-weight: 700; }
  .code { font-family: "Courier New", monospace; letter-spacing: 0.08em; }
  .vel { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; }
  .briefje { border: 2px solid var(--thema-accent); border-radius: 2mm; padding: 4mm; min-height: 42mm; background: var(--thema-achtergrond); }
  .bedrag { margin: 2mm 0; font-size: 24pt; font-weight: 700; color: var(--thema-accent); }
  .joker { border: 2px solid var(--thema-accent); background: var(--thema-achtergrond); text-align: center; }
  .vrijstelling { border-width: 3px; text-align: center; min-height: 45mm; }
  .vrij--groen { border-color: #1f7a3d; background: #eef9f0; }
  .vrij--zwart { border-color: #111; background: #f2f2f2; }
  .vrij--groep { border-color: #1f5c40; background: #edf5f1; }
  .envelop { border: 1px dashed var(--thema-accent); padding: 6mm; min-height: 55mm; text-align: center; background: var(--thema-achtergrond); }
  .boekje { page-break-after: always; min-height: 120mm; }
  .rondes td { height: 14mm; }
  .vraag .antwoorden { list-style: none; padding: 0; margin: 2mm 0 0; }
  .vraag .antwoorden li { display: flex; gap: 3mm; align-items: center; min-height: 8mm; }
  .vakje { display: inline-block; inline-size: 5mm; block-size: 5mm; border: 1px solid var(--thema-tekst); margin-right: 2mm; vertical-align: middle; }
  .sleutel { border-style: dashed; }
  .naamkaart { min-height: 48mm; text-align: center; }
  .bord { min-height: 55mm; display: grid; align-content: center; text-align: center; border-width: 3px; }
  .bord .groot { font-size: 26pt; color: var(--thema-accent); }
  .checks { list-style: none; padding: 0; }
  .checks li { display: flex; gap: 2mm; align-items: center; min-height: 8mm; border-bottom: 1px dotted #999; }
  .lijn { min-height: 18mm; border-bottom: 1px solid var(--thema-tekst); margin: 3mm 0; }
  .snijlijn { border: 1px dashed #777; }
  .vouw { border: 1px dashed #777; }
  .snijhint, .vouwhint { margin: 4mm 0; padding: 2mm 3mm; border-left: 3px solid var(--thema-accent); background: color-mix(in srgb, var(--thema-accent) 8%, white); font-family: Arial, sans-serif; font-size: 8pt; }
  .qrblok { text-align: center; }
  .qr { display: block; inline-size: 45mm; block-size: 45mm; margin: 2mm auto; object-fit: contain; }
  footer { margin-top: 8mm; border-top: 1px solid #999; padding-top: 2mm; font-size: 8pt; color: #444; }
  @media print {
    .kaart { break-inside: avoid; page-break-inside: avoid; }
    a { color: inherit; text-decoration: none; }
  }
  @media screen {
    body { max-width: 190mm; margin: 10mm auto; }
  }
</style>
</head>
<body>
${inhoud}
<footer>PQ WIDM · ${escapeHtml(datum)} · ${escapeHtml(pakket.naam)}</footer>
</body>
</html>`;
}
