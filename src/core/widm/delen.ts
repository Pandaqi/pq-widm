export const MAX_DEEL_BYTES = 12 * 1024;

/**
 * Codeert tekst als base64url voor een deel-link. Geeft `null` als de tekst
 * groter is dan 12 KB; de editor valt dan terug op een bestand.
 */
export function codeerDeel(tekst: string): string | null {
  const bytes = new TextEncoder().encode(tekst);
  if (bytes.byteLength > MAX_DEEL_BYTES) return null;

  let binair = "";
  for (const byte of bytes) binair += String.fromCharCode(byte);
  return btoa(binair).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeerDeel(deel: string): string | null {
  if (!deel) return null;
  try {
    const basis = deel.replace(/-/g, "+").replace(/_/g, "/");
    const aangevuld = basis.padEnd(Math.ceil(basis.length / 4) * 4, "=");
    const binair = atob(aangevuld);
    const bytes = Uint8Array.from(binair, (teken) => teken.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}
