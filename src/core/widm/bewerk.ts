/**
 * Kleine, veilige aanpassingen aan de tekst van een pakket. De rest van het
 * bestand blijft staan, inclusief commentaar, lege regels en regelafbrekingen.
 */

const PAKKET_KOP = /^#\s+pakket\s*$/i;
const NIEUWE_KOP = /^#\s+/;

/** Zet `DigitaleTools` in het pakketblok. Zonder pakketblok verandert niets. */
export function zetDigitaleTools(tekst: string, aan: boolean): string {
  const bom = tekst.startsWith("\uFEFF") ? "\uFEFF" : "";
  const zonderBom = bom ? tekst.slice(1) : tekst;
  const regeleinde = zonderBom.includes("\r\n") ? "\r\n" : "\n";
  const regels = zonderBom.replace(/\r\n?/g, "\n").split("\n");

  const pakketIndex = regels.findIndex((regel) => PAKKET_KOP.test(regel.trim()));
  if (pakketIndex < 0) return tekst;

  let eind = regels.length;
  for (let index = pakketIndex + 1; index < regels.length; index += 1) {
    if (NIEUWE_KOP.test((regels[index] ?? "").trim())) {
      eind = index;
      break;
    }
  }

  const nieuweRegel = `DigitaleTools => ${aan ? "Ja" : "Nee"}`;
  const bestaand = regels.findIndex(
    (regel, index) =>
      index > pakketIndex &&
      index < eind &&
      /^\s*digitale\s*tools\s*=>/i.test(regel),
  );

  if (bestaand >= 0) {
    regels[bestaand] = nieuweRegel;
  } else {
    let invoeg = eind;
    while (invoeg > pakketIndex + 1 && !(regels[invoeg - 1] ?? "").trim()) {
      invoeg -= 1;
    }
    regels.splice(invoeg, 0, nieuweRegel);
  }

  return bom + regels.join(regeleinde);
}
