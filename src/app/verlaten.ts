/**
 * Bepaalt of de pagina een waarschuwing moet tonen voordat iemand hem sluit of
 * herlaadt. Een lopende of gepauzeerde sessie en een open concept zijn werk dat
 * niet vanzelf terugkomt.
 */
export interface VerlatenStand {
  sessieStatus: string | null;
  conceptOpen: boolean;
}

export function moetWaarschuwen(stand: VerlatenStand): boolean {
  if (stand.conceptOpen) return true;
  return (
    stand.sessieStatus === "actief" ||
    stand.sessieStatus === "gepauzeerd" ||
    stand.sessieStatus === "lobby" ||
    stand.sessieStatus === "nieuw"
  );
}

/** Koppelt de waarschuwing aan het venster. Geeft een functie om hem te stoppen. */
export function koppelVerlatenWaarschuwing(lees: () => boolean): () => void {
  if (typeof window === "undefined") return () => {};
  const opVerlaten = (event: BeforeUnloadEvent): void => {
    if (!lees()) return;
    event.preventDefault();
    // Oude browsers tonen alleen hun eigen tekst. Een lege waarde is genoeg.
    event.returnValue = "";
  };
  window.addEventListener("beforeunload", opVerlaten);
  return () => window.removeEventListener("beforeunload", opVerlaten);
}
