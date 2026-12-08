/**
 * Beelden in een pakket. Een scène wijst naar `beelden/…`; de app maakt van
 * dat pad een lokaal adres. De regels staan hier zodat import, editor,
 * projectie en tests dezelfde grens gebruiken.
 */

export const BEELD_MAX_BYTES = 10 * 1024 * 1024;
export const PAKKET_MAX_BYTES = 40 * 1024 * 1024;

const BEELD_MIME: Readonly<Record<string, string>> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  svg: "image/svg+xml",
};

const TOEGESTANE_TYPES = "png, jpeg, webp, gif of svg";

function extensie(pad: string): string {
  const schoon = pad.replace(/\\/g, "/").split("/").pop() ?? pad;
  const punt = schoon.lastIndexOf(".");
  return punt < 0 ? "" : schoon.slice(punt + 1).toLowerCase();
}

export function isBeeldPad(pad: string): boolean {
  return Boolean(BEELD_MIME[extensie(pad)]);
}

export function mimeVoorBeeld(pad: string): string | undefined {
  return BEELD_MIME[extensie(pad)];
}

/** Een pad binnen het pakket, zonder `..`, absolute paden of schijven. */
export function isVeiligPakketPad(pad: string): boolean {
  if (!pad || typeof pad !== "string") return false;
  const schoon = pad.replace(/\\/g, "/").replace(/^\.\//, "");
  if (!schoon || schoon.startsWith("/") || /^[a-zA-Z]:/.test(schoon)) {
    return false;
  }
  if (schoon.includes("\0")) return false;
  return !schoon.split("/").some((deel) => deel === ".." || deel === "");
}

function normaliseer(pad: string): string {
  return pad.replace(/\\/g, "/").replace(/^\.\//, "");
}

/**
 * Controleert één beeld. De melding is meteen bruikbaar in de UI; `null`
 * betekent goed.
 */
export function controleerPakketBeeld(
  pad: string,
  bytes: Uint8Array,
): string | null {
  if (!isVeiligPakketPad(pad)) {
    return `Het pad "${pad}" is niet veilig en valt buiten het pakket.`;
  }
  if (!isBeeldPad(pad)) {
    return `"${pad}" is geen beeld. Gebruik ${TOEGESTANE_TYPES}.`;
  }
  if (bytes.byteLength > BEELD_MAX_BYTES) {
    return `"${pad}" is groter dan 10 MB.`;
  }
  return null;
}

export function controleerPakketGrootte(bytes: number): string | null {
  return bytes > PAKKET_MAX_BYTES
    ? "Het pakket is groter dan 40 MB. Verklein de beelden."
    : null;
}

export interface GekozenBeelden {
  beelden: Record<string, Uint8Array>;
  geweigerd: Array<{ pad: string; reden: string }>;
  /** De totale grootte van de beelden en thema-assets, in bytes. */
  totaal: number;
}

/**
 * Kiest de beelden uit alle pakketbestanden. Alles onder `thema/` hoort bij
 * het thema en krijgt daar zijn eigen adres. Een niet-beeld onder `beelden/`
 * is een fout die de gebruiker moet zien.
 */
export function kiesPakketBeelden(
  bestanden: Readonly<Record<string, Uint8Array>>,
): GekozenBeelden {
  const beelden: Record<string, Uint8Array> = {};
  const geweigerd: Array<{ pad: string; reden: string }> = [];
  let totaal = 0;

  for (const [pad, bytes] of Object.entries(bestanden)) {
    const schoon = normaliseer(pad);
    if (schoon.startsWith("thema/")) {
      totaal += bytes.byteLength;
      continue;
    }
    if (schoon.startsWith("code/")) continue;

    if (isBeeldPad(schoon)) {
      const fout = controleerPakketBeeld(schoon, bytes);
      if (fout) geweigerd.push({ pad: schoon, reden: fout });
      else {
        beelden[schoon] = bytes;
        totaal += bytes.byteLength;
      }
      continue;
    }

    if (schoon.startsWith("beelden/")) {
      geweigerd.push({
        pad: schoon,
        reden: `"${schoon}" is geen beeld. Gebruik ${TOEGESTANE_TYPES}.`,
      });
    }
  }

  return { beelden, geweigerd, totaal };
}

/**
 * Zoekt het lokale adres van een beeld. Een pad met `..` of een absoluut pad
 * komt er nooit door, ook niet als de map toevallig zo'n sleutel heeft.
 */
export function losBeeldPadOp(
  pad: string,
  adressen: Readonly<Record<string, string>>,
): string | undefined {
  if (!isVeiligPakketPad(pad)) return undefined;
  const schoon = normaliseer(pad);
  const direct = adressen[schoon];
  if (direct) return direct;
  for (const [naam, adres] of Object.entries(adressen)) {
    if (normaliseer(naam) === schoon) return adres;
  }
  return undefined;
}
