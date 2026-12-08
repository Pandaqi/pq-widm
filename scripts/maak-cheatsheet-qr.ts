import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

/**
 * De QR op de cheatsheet wijst naar de online documentatie. Zet DOCS_URL om
 * hem naar een eigen domein te laten wijzen.
 */
export const QR_DOEL =
  process.env.DOCS_URL ?? "https://pandaqi.github.io/pq-widm/";

export async function genereerCheatsheetQr(
  doel: string = QR_DOEL,
): Promise<string> {
  const { default: QRCode } = await import("qrcode");
  return QRCode.toString(doel, {
    type: "svg",
    margin: 0,
    width: 220,
    errorCorrectionLevel: "M",
    color: { dark: "#000000", light: "#ffffff" },
  });
}

if (import.meta.main) {
  const wortel = resolve(import.meta.dir, "..");
  const doelPad = join(wortel, "docs", "public", "cheatsheet-qr.svg");
  mkdirSync(dirname(doelPad), { recursive: true });
  writeFileSync(doelPad, await genereerCheatsheetQr(), "utf8");
  console.log(`QR-code voor ${QR_DOEL} geschreven naar ${doelPad}.`);
}
