/**
 * Waar de app haar gegevens bewaart.
 *
 * De voorkeur is localStorage: die overleeft een herlaad en een nieuw tabblad.
 * Weigert de browser die opslag, dan probeert de app sessionStorage. Weigert
 * ook die, dan werkt de app door met een Map in het geheugen. De app laat
 * altijd zien welke laag in gebruik is, zodat niemand denkt dat een avond
 * bewaard blijft terwijl dat niet zo is.
 *
 * Lezen en schrijven zijn twee aparte keuzes. Een volle localStorage kan nog
 * wel gelezen worden. In dat geval blijven de bestaande sessies zichtbaar en
 * gaan nieuwe schrijfacties naar het tabblad. Zo verdwijnt er niets.
 *
 * Een schrijffout tijdens het spelen valt niet stilletjes terug. De oude waarde
 * blijft staan en de aanroeper krijgt `false`.
 */

export type OpslagLaag = "lokaal" | "tabblad" | "geheugen";

export interface OpslagBron {
  getItem(sleutel: string): string | null;
  setItem(sleutel: string, waarde: string): void;
  removeItem(sleutel: string): void;
}

export interface OpslagLagen {
  readonly laag: OpslagLaag;
  lees(sleutel: string): string | null;
  schrijf(sleutel: string, waarde: string): boolean;
  verwijder(sleutel: string): void;
}

interface OpslagBronnen {
  lokaal?: OpslagBron | null;
  tabblad?: OpslagBron | null;
}

const PROEF_SLEUTEL = "pqwidm:v1:opslagproef";
const PROEF_WAARDE = "1";

function pakBron(krijg: () => OpslagBron | null): OpslagBron | null {
  try {
    return krijg();
  } catch {
    // Het lezen van window.localStorage kan zelf al een fout geven.
    return null;
  }
}

/** Test of de bron kan lezen. Een volle bron kan vaak nog wel lezen. */
function bronLeest(bron: OpslagBron | null): bron is OpslagBron {
  if (!bron) return false;
  try {
    bron.getItem(PROEF_SLEUTEL);
    return true;
  } catch {
    return false;
  }
}

/** Test of de bron echt kan schrijven en lezen, niet alleen bestaat. */
function bronWerkt(bron: OpslagBron | null): bron is OpslagBron {
  if (!bron) return false;
  try {
    bron.setItem(PROEF_SLEUTEL, PROEF_WAARDE);
    const terug = bron.getItem(PROEF_SLEUTEL);
    bron.removeItem(PROEF_SLEUTEL);
    return terug === PROEF_WAARDE;
  } catch {
    return false;
  }
}

/** Een bron die altijd werkt, zolang deze pagina open blijft. */
function maakGeheugenBron(): OpslagBron {
  const waarden = new Map<string, string>();
  return {
    getItem: (sleutel) => waarden.get(sleutel) ?? null,
    setItem: (sleutel, waarde) => {
      waarden.set(sleutel, waarde);
    },
    removeItem: (sleutel) => {
      waarden.delete(sleutel);
    },
  };
}

export function maakOpslagLagen(bronnen: OpslagBronnen = {}): OpslagLagen {
  const lokaal =
    "lokaal" in bronnen
      ? (bronnen.lokaal ?? null)
      : pakBron(() =>
          typeof localStorage === "undefined" ? null : localStorage,
        );
  const tabblad =
    "tabblad" in bronnen
      ? (bronnen.tabblad ?? null)
      : pakBron(() =>
          typeof sessionStorage === "undefined" ? null : sessionStorage,
        );

  const leesBron = bronLeest(lokaal)
    ? lokaal
    : bronLeest(tabblad)
      ? tabblad
      : maakGeheugenBron();
  const schrijfBron = bronWerkt(lokaal)
    ? lokaal
    : bronWerkt(tabblad)
      ? tabblad
      : maakGeheugenBron();

  const laag: OpslagLaag =
    schrijfBron === lokaal
      ? "lokaal"
      : schrijfBron === tabblad
        ? "tabblad"
        : "geheugen";

  return {
    laag,
    lees(sleutel) {
      try {
        const vers = schrijfBron.getItem(sleutel);
        if (vers !== null) return vers;
      } catch {
        // Lees hieronder verder bij de oude laag.
      }
      if (leesBron === schrijfBron) return null;
      try {
        return leesBron.getItem(sleutel);
      } catch {
        return null;
      }
    },
    schrijf(sleutel, waarde) {
      try {
        schrijfBron.setItem(sleutel, waarde);
        return true;
      } catch {
        return false;
      }
    },
    verwijder(sleutel) {
      for (const bron of new Set([schrijfBron, leesBron])) {
        try {
          bron.removeItem(sleutel);
        } catch {
          // Zonder opslag is er ook niets te wissen.
        }
      }
    },
  };
}

let standaard: OpslagLagen | null = null;

/** De ene opslagketen van deze app. */
export function standaardOpslag(): OpslagLagen {
  standaard ??= maakOpslagLagen();
  return standaard;
}
