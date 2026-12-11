import type {
  HoofdkwartierApparaat,
  HoofdkwartierApparaatInvoer,
  HoofdkwartierBericht,
  HoofdkwartierDefinitie,
  HoofdkwartierInstellingen,
  HoofdkwartierKanaalStand,
  HoofdkwartierState,
} from "./types";

/** Kleuren zijn een aanvulling. De naam staat er altijd bij. */
export const HOOFDKWARTIER_KLEUREN = [
  "#e4572e",
  "#3b82f6",
  "#22a06b",
  "#a855f7",
  "#d97706",
  "#0891b2",
  "#db2777",
  "#65a30d",
] as const;

export const ALGEMEEN_KANAAL = "algemeen";

export function hoofdkwartierKleur(index: number): string {
  const veilig = Math.abs(Math.floor(index));
  return HOOFDKWARTIER_KLEUREN[veilig % HOOFDKWARTIER_KLEUREN.length]!;
}

export function metRevisie(
  state: HoofdkwartierState,
  wijziging: Partial<HoofdkwartierState>,
): HoofdkwartierState {
  return { ...state, ...wijziging, revisie: state.revisie + 1 };
}

export function schoneTekst(tekst: string): string {
  return tekst
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim();
}

export function vindKanaal(
  state: HoofdkwartierState,
  kanaalId: string,
): HoofdkwartierKanaalStand | null {
  return state.kanalen[kanaalId] ?? null;
}

export function zelfdeApparaat(
  a: HoofdkwartierApparaat,
  b: HoofdkwartierApparaatInvoer,
  naam: string,
): boolean {
  return (
    a.peerId === b.peerId &&
    a.naam === naam &&
    a.kanaalId === b.kanaalId &&
    a.bron === b.bron &&
    a.video === b.video &&
    a.audio === b.audio
  );
}

export function instellingenVan(
  definitie: HoofdkwartierDefinitie,
): HoofdkwartierInstellingen {
  const {
    toolId: _toolId,
    toolNaam: _toolNaam,
    naam: _naam,
    kanalen: _kanalen,
    problemen: _problemen,
    ...instellingen
  } = definitie;
  return instellingen;
}

export function tijdTekst(waarde: number): string {
  const datum = new Date(waarde);
  return `${String(datum.getHours()).padStart(2, "0")}:${String(
    datum.getMinutes(),
  ).padStart(2, "0")}`;
}

export function berichtTekst(bericht: HoofdkwartierBericht): string {
  return `${tijdTekst(bericht.tijd)} · ${bericht.van ?? "Systeem"}: ${bericht.tekst}`;
}
