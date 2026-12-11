import type { ProductiePrintOpties } from "./print";
import { escapeHtml } from "./print-hulp";
export function qrBlok(opties: ProductiePrintOpties): string {
  if (!opties.qr && !opties.link) return "";
  return `<section class="kaart qrblok">
    <p class="nummer">Digitaal</p>
    ${
      opties.qr
        ? `<img class="qr" src="${escapeHtml(opties.qr)}" alt="QR-code" />`
        : ""
    }
    <p class="code">${escapeHtml(opties.link ?? "")}</p>
  </section>`;
}

/**
 * Maakt één printbaar document. De app opent het in een nieuw venster en roept
 * `print()` aan. De print zelf opent geen netwerkverbinding.
 */
