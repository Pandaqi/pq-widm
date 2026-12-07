import { isTestProjectie } from "./definitie";
import type { TestProjectie } from "./types";

/**
 * Een losse test is de publieke projectie plus genoeg context om het resultaat
 * later aan de juiste sessie te koppelen. De sleutel zit er nooit in.
 */
export interface LosTest {
  versie: 1;
  sessieId: string;
  pakketNaam: string;
  spelers: string[];
  test: TestProjectie;
}

function naarBase64Url(bytes: Uint8Array): string {
  let tekst = "";
  for (const byte of bytes) tekst += String.fromCharCode(byte);
  return btoa(tekst).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function vanBase64Url(waarde: string): Uint8Array | null {
  try {
    const normaal = waarde.replace(/-/g, "+").replace(/_/g, "/");
    const aangevuld = normaal.padEnd(
      normaal.length + ((4 - (normaal.length % 4)) % 4),
      "=",
    );
    const tekst = atob(aangevuld);
    const bytes = new Uint8Array(tekst.length);
    for (let index = 0; index < tekst.length; index += 1) {
      bytes[index] = tekst.charCodeAt(index);
    }
    return bytes;
  } catch {
    return null;
  }
}

export function codeerLosTest(data: LosTest): string {
  return naarBase64Url(new TextEncoder().encode(JSON.stringify(data)));
}

export function leesLosTest(code: string): LosTest | null {
  if (!code || code.length > 200_000) return null;
  const bytes = vanBase64Url(code.trim());
  if (!bytes) return null;
  try {
    const waarde: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (!waarde || typeof waarde !== "object" || Array.isArray(waarde)) {
      return null;
    }
    const data = waarde as Record<string, unknown>;
    if (
      data.versie !== 1 ||
      typeof data.sessieId !== "string" ||
      typeof data.pakketNaam !== "string" ||
      !Array.isArray(data.spelers) ||
      !data.spelers.every((naam) => typeof naam === "string") ||
      !isTestProjectie(data.test)
    ) {
      return null;
    }
    return {
      versie: 1,
      sessieId: data.sessieId,
      pakketNaam: data.pakketNaam,
      spelers: data.spelers.slice(0, 100),
      test: data.test as TestProjectie,
    };
  } catch {
    return null;
  }
}

export function maakLosTest(
  sessieId: string,
  pakketNaam: string,
  spelers: readonly string[],
  test: TestProjectie,
): LosTest {
  return {
    versie: 1,
    sessieId,
    pakketNaam,
    spelers: [...spelers],
    test: { ...test, status: "actief" },
  };
}