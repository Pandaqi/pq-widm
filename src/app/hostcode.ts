const SLEUTEL = "pqwidm-hostcode";

/** Een hostcode bestaat uit precies vier cijfers. */
export function geldigeHostcode(code: string): boolean {
  return /^\d{4}$/.test(code);
}

export function heeftHostcode(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return geldigeHostcode(window.localStorage.getItem(SLEUTEL) ?? "");
  } catch {
    return false;
  }
}

export function stelHostcodeIn(code: string): boolean {
  if (!geldigeHostcode(code)) return false;
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(SLEUTEL, code);
    return true;
  } catch {
    return false;
  }
}

export function hostcodeKlopt(code: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(SLEUTEL) === code;
  } catch {
    return false;
  }
}

/** De host wist de code. De volgende opening vraagt om een nieuwe code. */
export function verwijderHostcode(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SLEUTEL);
  } catch {
    // Zonder opslag blijft de code alleen voor deze pagina gelden.
  }
}
