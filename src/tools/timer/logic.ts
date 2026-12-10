export const STANDAARD_DUUR = 5 * 60;

/**
 * Leest een duur uit `.widm` of uit de parser. De parser levert milliseconden;
 * de losse tool en oudere state gebruiken een korte tekstnotatie. Ongeldige
 * waarden vallen terug op vijf minuten; de parser toont daarnaast een
 * waarschuwing, maar de timer zelf crasht nooit.
 */
export function duurNaarSeconden(duur: unknown): number {
  if (typeof duur === "number" && Number.isFinite(duur) && duur >= 0) {
    return Math.round(duur / 1000);
  }
  if (typeof duur !== "string") return STANDAARD_DUUR;
  const match = duur.trim().match(/^(\d+)\s*(s|m|u|h)?$/i);
  if (!match) return STANDAARD_DUUR;

  const aantal = Number(match[1]);
  if (!Number.isFinite(aantal) || aantal <= 0) return STANDAARD_DUUR;

  switch (match[2]?.toLowerCase()) {
    case "s":
      return aantal;
    case "u":
    case "h":
      return aantal * 60 * 60;
    case "m":
    default:
      return aantal * 60;
  }
}

/**
 * Leest een tijd die iemand zelf typt. `90` is negentig minuten, `1:30` is
 * een minuut en dertig seconden, `1:05:00` is een uur en vijf minuten.
 * Een onleesbare waarde geeft `null`.
 */
export function leesKlokInvoer(tekst: string): number | null {
  const waarde = tekst.trim();
  if (!waarde) return null;
  const delen = waarde.split(":").map((deel) => deel.trim());
  if (delen.some((deel) => !/^\d+$/.test(deel))) return null;

  if (delen.length === 1) {
    const minuten = Number(delen[0]);
    return Number.isFinite(minuten) ? minuten * 60 : null;
  }
  if (delen.length === 2) {
    const minuten = Number(delen[0]);
    const seconden = Number(delen[1]);
    if (seconden > 59) return null;
    return minuten * 60 + seconden;
  }
  if (delen.length === 3) {
    const uren = Number(delen[0]);
    const minuten = Number(delen[1]);
    const seconden = Number(delen[2]);
    if (minuten > 59 || seconden > 59) return null;
    return uren * 3600 + minuten * 60 + seconden;
  }
  return null;
}

export function secondenNaarKlok(seconden: number): string {
  const veilig = Math.max(0, Math.floor(seconden));
  const uren = Math.floor(veilig / 3600);
  const minuten = Math.floor((veilig % 3600) / 60);
  const rest = veilig % 60;
  if (uren > 0) {
    return `${uren}:${String(minuten).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
  }
  return `${String(minuten).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}
