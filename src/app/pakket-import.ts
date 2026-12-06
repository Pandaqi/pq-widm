export interface MiniPakket {
  naam: string;
  thema: string;
  tools: Record<string, Record<string, string>>;
}

function ontleedRegel(regel: string): { sleutel: string; waarde: string } | null {
  const positie = regel.indexOf("=>");
  if (positie < 0) return null;
  return {
    sleutel: regel.slice(0, positie).trim(),
    waarde: regel.slice(positie + 2).trim(),
  };
}

/**
 * Alleen voor de hub en de importpreview. De volledige grammar, records,
 * diagnostics en serialisatie horen bij M02; deze lezer probeert nooit een
 * ingewikkeld bestand te redden.
 */
export function leesMiniPakket(tekst: string): MiniPakket {
  let naam = "Naamloos pakket";
  let thema = "basis";
  let huidigeTool: string | null = null;
  const tools: Record<string, Record<string, string>> = {};

  for (const rawRegel of tekst.replace(/\r\n/g, "\n").split("\n")) {
    const regel = rawRegel.trim();
    if (!regel || regel.startsWith("//")) continue;

    if (regel.startsWith("# ")) {
      const blok = ontleedRegel(regel.slice(2));
      if (!blok) continue;
      const soort = blok.sleutel.toLowerCase();
      if (soort === "pakket") {
        naam = blok.waarde || naam;
        huidigeTool = null;
      } else if (soort === "tool") {
        const id = blok.waarde;
        if (id) {
          huidigeTool = id;
          tools[id] ??= {};
        }
      } else {
        huidigeTool = null;
      }
      continue;
    }

    if (!huidigeTool) {
      const paar = ontleedRegel(regel);
      if (paar?.sleutel.toLowerCase() === "thema" && paar.waarde) {
        thema = paar.waarde;
      }
      continue;
    }

    const paar = ontleedRegel(regel);
    if (paar && paar.sleutel && paar.waarde) {
      tools[huidigeTool]![paar.sleutel] = paar.waarde;
    }
  }

  return { naam, thema, tools };
}

export function maakInstallatieId(): string {
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `demo-${random.toLowerCase().replace(/[^a-z0-9-]/g, "-")}`;
}
