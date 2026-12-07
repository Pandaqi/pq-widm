import { normaliseer } from "../widm/normaliseer";
import type { TestVraag } from "./types";

/**
 * Antwoorden vergelijken is bewust voorspelbaar. We trimmen, negeren
 * hoofdletters, diakritische tekens, dubbele spaties en leestekens aan het
 * eind. Geen magie zoals "A" dat automatisch optie A wordt.
 */
export function normaliseerTestAntwoord(waarde: string): string {
  return normaliseer(
    String(waarde ?? "")
      .trim()
      .replace(/^["'“”‘’]+|["'“”‘’]+$/g, "")
      .replace(/[.,!?:;]+$/g, ""),
  );
}

function waarNee(waarde: string): "waar" | "nietwaar" | null {
  const schoon = normaliseerTestAntwoord(waarde);
  if (["waar", "ja", "juist", "true", "1", "aan"].includes(schoon)) {
    return "waar";
  }
  if (
    ["nietwaar", "onwaar", "nee", "onjuist", "false", "0", "uit"].includes(
      schoon,
    )
  ) {
    return "nietwaar";
  }
  return null;
}

function getal(waarde: string): number | null {
  const schoon = waarde
    .trim()
    .replace(/\s/g, "")
    .replace(/\.(?=\d{3}(?:\D|$))/g, "")
    .replace(",", ".");
  if (!/^[+-]?\d+(?:\.\d+)?$/.test(schoon)) return null;
  const nummer = Number(schoon);
  return Number.isFinite(nummer) ? nummer : null;
}

function inLijst(waarde: string, lijst: readonly string[]): boolean {
  const doel = normaliseerTestAntwoord(waarde);
  return lijst.some((item) => normaliseerTestAntwoord(item) === doel);
}

/** Is dit antwoord goed volgens de vraag? Lege antwoorden zijn nooit goed. */
export function isTestAntwoordGoed(vraag: TestVraag, waarde: string): boolean {
  if (!vraag.scorebaar) return false;
  const antwoord = String(waarde ?? "").trim();
  if (!antwoord) return false;

  if (vraag.type === "getal") {
    const gegeven = getal(antwoord);
    if (gegeven === null) return false;
    return vraag.correct.some((item) => {
      const verwacht = getal(item);
      return verwacht !== null && Math.abs(gegeven - verwacht) <= vraag.marge;
    });
  }

  if (vraag.type === "waarne") {
    const gegeven = waarNee(antwoord);
    if (!gegeven) return false;
    return vraag.correct.some((item) => waarNee(item) === gegeven);
  }

  if (vraag.type === "meerkeuze") {
    return inLijst(antwoord, vraag.correct);
  }

  return (
    inLijst(antwoord, vraag.correct) || inLijst(antwoord, vraag.accepteer)
  );
}

/** Een korte, leesbare weergave van het juiste antwoord. */
export function juisteAntwoordTekst(vraag: TestVraag): string {
  return vraag.correct.join(" of ");
}
