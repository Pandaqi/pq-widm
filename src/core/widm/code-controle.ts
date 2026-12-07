/**
 * De regels van een codeslot die de parser ook moet kennen. Zo geeft een
 * ongeldige combinatie van Velden, Samenvoegen en Code een fout met het
 * regelnummer van het slot, nog voordat de tool iets probeert te doen.
 */

/** Splitst `Code => 06 | 1234 | 5678` in delen. */
export function splitsCodeDelen(code: unknown): string[] {
  if (Array.isArray(code)) {
    return code
      .filter((deel): deel is string => typeof deel === "string")
      .map((deel) => deel.trim())
      .filter(Boolean);
  }
  if (typeof code !== "string") return [];
  return code
    .split("|")
    .map((deel) => deel.trim())
    .filter(Boolean);
}

function isGetal(waarde: unknown): waarde is number {
  return typeof waarde === "number" && Number.isFinite(waarde);
}

/**
 * Controleert één slotrecord. Een lege Code laten we aan het verplichte veld
 * van het schema over, zodat de melding daar niet dubbel komt.
 */
export function codeRecordProblemen(
  waarden: Record<string, unknown>,
): string[] {
  const delen = splitsCodeDelen(waarden.code);
  if (delen.length === 0) return [];

  const problemen: string[] = [];
  const samenvoegen = waarden.samenvoegen === true;
  const veldenGegeven = isGetal(waarden.velden);
  const velden = veldenGegeven
    ? Math.max(1, Math.floor(waarden.velden as number))
    : 1;

  if (samenvoegen) {
    if (veldenGegeven && velden > 1 && velden !== delen.length) {
      problemen.push(
        `Samenvoegen => Ja met Velden => ${velden} vraagt ${velden} delen in Code, maar Code heeft er ${delen.length}.`,
      );
    }
    return problemen;
  }

  if (velden !== delen.length) {
    problemen.push(
      `Velden => ${velden} past niet bij de ${delen.length} ${
        delen.length === 1 ? "deel" : "delen"
      } in Code.`,
    );
  }
  return problemen;
}
