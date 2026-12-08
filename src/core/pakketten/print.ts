import type { WidmPakket, WidmTool } from "../widm";

export type PrintSoort =
  | "draaiboek"
  | "spelers"
  | "codekaarten"
  | "hintkaarten"
  | "qr"
  | "testvel";

export const PRINT_SOORTEN: readonly PrintSoort[] = [
  "draaiboek",
  "spelers",
  "codekaarten",
  "hintkaarten",
  "qr",
  "testvel",
];

export interface PrintOpties {
  /** Een data-URL van de QR-code, gemaakt door de app. */
  qr?: string;
  /** De joinlink die onder de QR staat. */
  link?: string;
  /** ISO-datum voor de voettekst. */
  nu?: string;
}

function escapeHtml(waarde: string): string {
  return waarde
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function duurTekst(milliseconden: number | undefined): string {
  if (milliseconden === undefined) return "";
  const minuten = Math.round(milliseconden / 60000);
  if (minuten < 60) return `${minuten} min`;
  const uren = Math.floor(minuten / 60);
  const rest = minuten % 60;
  return rest === 0 ? `${uren} uur` : `${uren} uur ${rest} min`;
}

function potTekst(bedrag: number): string {
  return `€ ${bedrag.toLocaleString("nl-NL")}`;
}

function toolDuur(tool: WidmTool): string {
  const waarde = tool.waarden.duur;
  return typeof waarde === "number" ? duurTekst(waarde) : "";
}

function alleTools(pakket: WidmPakket, type: string): Array<{
  opdracht: string;
  tool: WidmTool;
}> {
  const uit: Array<{ opdracht: string; tool: WidmTool }> = [];
  for (const opdracht of pakket.opdrachten) {
    for (const tool of opdracht.tools) {
      if (tool.type === type) uit.push({ opdracht: opdracht.naam, tool });
    }
  }
  return uit;
}

function kop(pakket: WidmPakket, titel: string, onder: string): string {
  return `<header class="kop">
    <p class="merk">PQ WIDM</p>
    <h1>${escapeHtml(titel)}</h1>
    <p class="pakket">${escapeHtml(pakket.naam)}</p>
    <p class="onder">${escapeHtml(onder)}</p>
  </header>`;
}

function draaiboek(pakket: WidmPakket): string {
  const totaleDuur = pakket.opdrachten.reduce((totaal, opdracht) => {
    for (const tool of opdracht.tools) {
      const duur = tool.waarden.duur;
      if (typeof duur === "number") return totaal + duur;
    }
    return totaal;
  }, 0);

  const blokken = pakket.opdrachten
    .map((opdracht, index) => {
      const tools = opdracht.tools
        .map((tool) => {
          const duur = toolDuur(tool);
          return `<li>${escapeHtml(tool.naam)}${
            duur ? ` <span class="zwak">(${escapeHtml(duur)})</span>` : ""
          }</li>`;
        })
        .join("");
      return `<section class="kaart">
        <p class="nummer">Opdracht ${index + 1}</p>
        <h2>${escapeHtml(opdracht.naam)}</h2>
        ${opdracht.intro ? `<p>${escapeHtml(opdracht.intro)}</p>` : ""}
        ${opdracht.pot !== undefined ? `<p><strong>Pot:</strong> ${potTekst(opdracht.pot)}</p>` : ""}
        <ul class="tools">${tools || "<li>Geen tools.</li>"}</ul>
        <div class="notitie"><span>Notities</span></div>
      </section>`;
    })
    .join("");

  return `${kop(
    pakket,
    "Draaiboek",
    `${pakket.spelers.length} spelers · ${pakket.opdrachten.length} opdrachten · ${duurTekst(totaleDuur) || "duur onbekend"}`,
  )}${blokken}`;
}

function spelers(pakket: WidmPakket): string {
  const rijen = pakket.spelers
    .map(
      (speler, index) =>
        `<tr><td>${index + 1}</td><td>${escapeHtml(speler.naam)}</td><td class="code">${escapeHtml(speler.code ?? "")}</td><td>${escapeHtml(speler.team ?? "")}</td><td class="vak"></td></tr>`,
    )
    .join("");

  return `${kop(
    pakket,
    "Spelerslijst",
    "alleen voor de spelleider",
  )}<table>
    <thead><tr><th>#</th><th>Naam</th><th>Rolcode</th><th>Team</th><th>Aanwezig</th></tr></thead>
    <tbody>${rijen}</tbody>
  </table>
  <p class="klein">Deze lijst bevat rolcodes. Houd hem buiten het projectiescherm.</p>`;
}

function codekaarten(pakket: WidmPakket): string {
  const kaarten = alleTools(pakket, "code")
    .flatMap(({ opdracht, tool }) =>
      tool.records.map((record) => {
        const pogingen = record.waarden.pogingen;
        const hint =
          typeof record.waarden.hint === "string" ? record.waarden.hint : "";
        return `<section class="kaart kaart--half">
          <p class="nummer">Codekaart</p>
          <h2>${escapeHtml(record.naam)}</h2>
          <p class="zwak">${escapeHtml(opdracht)}</p>
          <p><strong>Code:</strong> <span class="code">${escapeHtml(String(record.waarden.code ?? ""))}</span></p>
          ${typeof pogingen === "number" ? `<p><strong>Pogingen:</strong> ${pogingen}</p>` : ""}
          ${hint ? `<p><strong>Hint:</strong> ${escapeHtml(hint)}</p>` : ""}
          ${record.waarden.tekst ? `<p>${escapeHtml(String(record.waarden.tekst))}</p>` : ""}
          <div class="notitie"><span>Genoteerd antwoord</span></div>
        </section>`;
      }),
    )
    .join("");

  return `${kop(pakket, "Codekaarten", "knip uit en leg bij het slot")}${kaarten || '<p class="klein">Dit pakket heeft geen code.</p>'}`;
}

function hintkaarten(pakket: WidmPakket): string {
  const hints: Array<{
    hint: string;
    opdracht: string;
    kosten: number;
  }> = [];

  for (const { opdracht, tool } of alleTools(pakket, "mol")) {
    for (const record of tool.records) {
      if (record.soort !== "hint") continue;
      const hint = String(record.waarden.hint ?? "").trim();
      if (!hint) continue;
      const kosten = record.waarden.kosten;
      hints.push({
        hint,
        opdracht:
          typeof record.waarden.opdracht === "string" &&
          record.waarden.opdracht.trim()
            ? String(record.waarden.opdracht)
            : opdracht,
        kosten: typeof kosten === "number" ? kosten : 0,
      });
    }
  }

  // Een codehint is ook een hintkaart, ook zonder mol-tool.
  for (const { opdracht, tool } of alleTools(pakket, "code")) {
    for (const record of tool.records) {
      const hint = String(record.waarden.hint ?? "").trim();
      if (!hint) continue;
      hints.push({ hint, opdracht, kosten: 0 });
    }
  }

  const kaarten = hints
    .map(
      (item) => `<section class="kaart kaart--half">
        <p class="nummer">Hintkaart</p>
        <h2>${escapeHtml(item.opdracht)}</h2>
        <p class="hint">${escapeHtml(item.hint)}</p>
        <p class="klein">Kosten: ${item.kosten > 0 ? potTekst(item.kosten) : "gratis"}</p>
      </section>`,
    )
    .join("");

  return `${kop(pakket, "Hintkaarten", "alleen uitdelen als de spelleider het zegt")}${kaarten || '<p class="klein">Dit pakket heeft geen hints.</p>'}`;
}

function qrPoster(pakket: WidmPakket, opties: PrintOpties): string {
  const link = opties.link ?? "";
  const qr = opties.qr
    ? `<img class="qr" src="${escapeHtml(opties.qr)}" alt="QR-code" />`
    : `<div class="qr qr--leeg"><span>QR</span></div>`;
  const uitleg = opties.qr
    ? "Scan mij met je telefoon."
    : "Start eerst een sessie. Dan verschijnt hier de QR-code.";

  return `${kop(pakket, "QR-poster", "plak op de deur of leg op tafel")}
    <section class="kaart qr-poster">
      <h2>Scan mij</h2>
      ${qr}
      <p class="groot">${escapeHtml(uitleg)}</p>
      <p class="code">${escapeHtml(link)}</p>
    </section>`;
}

function testvel(pakket: WidmPakket): string {
  const blokken = alleTools(pakket, "test")
    .map(({ opdracht, tool }) => {
      const vragen = tool.records
        .map((record, index) => {
          const antwoorden = Array.isArray(record.waarden.antwoorden)
            ? record.waarden.antwoorden.map(String)
            : [];
          const correct = String(record.waarden.correct ?? "");
          return `<section class="kaart vraag">
            <p class="nummer">Vraag ${index + 1}</p>
            <h2>${escapeHtml(record.naam)}</h2>
            ${
              antwoorden.length > 0
                ? `<ol class="antwoorden">${antwoorden
                    .map((antwoord) => `<li>${escapeHtml(antwoord)}</li>`)
                    .join("")}</ol>`
                : '<div class="notitie"><span>Antwoord</span></div>'
            }
          </section>`;
        })
        .join("");
      return `<div class="testblok"><p class="zwak">${escapeHtml(opdracht)}</p>${vragen}</div>`;
    })
    .join("");

  const sleutel = alleTools(pakket, "test")
    .flatMap(({ tool }) =>
      tool.records.map(
        (record, index) =>
          `<li><strong>${index + 1}.</strong> ${escapeHtml(record.naam)}: ${escapeHtml(String(record.waarden.correct ?? ""))}</li>`,
      ),
    )
    .join("");

  return `${kop(pakket, "Testvel", "vragen voor de spelers")}${blokken}${
    sleutel
      ? `<section class="kaart sleutel"><p class="nummer">Alleen voor de spelleider</p><h2>Correctiesleutel</h2><ol>${sleutel}</ol></section>`
      : ""
  }`;
}

const CSS = `
  @page { size: A4; margin: 12mm; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #fff; color: #000; }
  body {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 11pt;
    line-height: 1.45;
  }
  .kop { border-bottom: 2px solid #000; margin-bottom: 8mm; padding-bottom: 3mm; }
  .merk { margin: 0 0 2mm; font-family: Arial, sans-serif; font-size: 8pt; letter-spacing: 0.14em; text-transform: uppercase; }
  h1 { margin: 0; font-size: 26pt; line-height: 1.05; }
  h2 { margin: 0 0 2mm; font-size: 15pt; line-height: 1.15; }
  .pakket { margin: 2mm 0 0; font-size: 13pt; font-weight: 700; }
  .onder, .zwak { color: #444; }
  .onder { margin: 1mm 0 0; }
  .kaart {
    border: 1px solid #000;
    padding: 5mm;
    margin: 0 0 6mm;
  }
  .kaart--half { min-height: 60mm; }
  .nummer { margin: 0 0 1mm; font-family: Arial, sans-serif; font-size: 8pt; text-transform: uppercase; letter-spacing: 0.1em; }
  .tools { margin: 3mm 0 0; padding-left: 5mm; }
  .notitie { min-height: 14mm; margin-top: 4mm; border-top: 1px dashed #000; padding-top: 2mm; font-size: 8pt; color: #444; }
  table { width: 100%; border-collapse: collapse; }
  th, td { border: 1px solid #000; padding: 2.5mm; text-align: left; vertical-align: top; }
  th { font-family: Arial, sans-serif; font-size: 9pt; }
  .code { font-family: "Courier New", monospace; letter-spacing: 0.08em; }
  .vak { width: 18mm; height: 8mm; }
  .klein { font-size: 9pt; color: #333; }
  .hint { font-size: 14pt; }
  .qr-poster { text-align: center; padding: 12mm 6mm; }
  .qr { display: block; width: 70mm; height: 70mm; margin: 6mm auto; object-fit: contain; }
  .qr--leeg { display: grid; place-content: center; border: 1px dashed #000; font-size: 22pt; font-family: Arial, sans-serif; }
  .groot { font-size: 16pt; }
  .antwoorden { margin: 2mm 0 0; padding-left: 6mm; }
  .sleutel { border-style: dashed; }
  .sleutel ol { margin: 0; padding-left: 6mm; }
  @media print {
    .kaart { break-inside: avoid; page-break-inside: avoid; }
    .testblok { break-inside: avoid; page-break-inside: avoid; }
    a { color: #000; text-decoration: none; }
  }
  @media screen {
    body { max-width: 190mm; margin: 10mm auto; }
  }
`;

/** Maakt één printbaar document. De app opent het en roept `print()` aan. */
export function maakPrintHtml(
  pakket: WidmPakket,
  soort: PrintSoort,
  opties: PrintOpties = {},
): string {
  let inhoud: string;
  switch (soort) {
    case "draaiboek":
      inhoud = draaiboek(pakket);
      break;
    case "spelers":
      inhoud = spelers(pakket);
      break;
    case "codekaarten":
      inhoud = codekaarten(pakket);
      break;
    case "hintkaarten":
      inhoud = hintkaarten(pakket);
      break;
    case "qr":
      inhoud = qrPoster(pakket, opties);
      break;
    case "testvel":
      inhoud = testvel(pakket);
      break;
  }

  const datum = opties.nu
    ? new Date(opties.nu).toLocaleDateString("nl-NL")
    : new Date().toLocaleDateString("nl-NL");

  return `<!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(pakket.naam)} · ${soort}</title>
<style>${CSS}</style>
</head>
<body>
${inhoud}
<footer class="klein">PQ WIDM · ${escapeHtml(datum)}</footer>
</body>
</html>`;
}
