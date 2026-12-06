import type { PakketUi } from "./types";

export const VERTROUWENSVRAAG = "Dit pakket laadt code. Vertrouw je het?";

export class PakketTrustError extends Error {
  constructor() {
    super(VERTROUWENSVRAAG);
    this.name = "PakketTrustError";
  }
}

export function hashPackageCode(code: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < code.length; i += 1) {
    hash ^= code.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

/**
 * De vertrouwensvraag is de enige grens vóór code-uitvoering. De UI beslist
 * hoe de vraag wordt getoond; deze helper houdt de tekst op één plek.
 */
export async function vraagVertrouwen(ui: PakketUi): Promise<boolean> {
  return ui.bevestig(VERTROUWENSVRAAG);
}
