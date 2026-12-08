import type { ToolMeta } from "../../core/types";

export const speurtochtMeta: ToolMeta = {
  id: "speurtocht",
  naam: "Speurtocht",
  blurb: "Checkpoints met QR, GPS of een code, in een vaste volgorde.",
  familie: "opdracht",
  rollen: ["spelleider", "speler"],
  heeftWeergave: true,
  tags: ["speurtocht", "qr", "gps", "checkpoint", "buiten"],
};
