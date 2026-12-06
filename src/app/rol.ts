import { linkVoor } from "./router";
import type { Route } from "./routes";

export type Rol = "spelleider" | "speler" | "scherm";

const SLEUTEL = "pqwidm:v1:rol";

export function isRol(waarde: unknown): waarde is Rol {
  return waarde === "spelleider" || waarde === "speler" || waarde === "scherm";
}

/** De rol geldt per tabblad; een link met `?als=` zet hem voor dat tabblad. */
export function leesRol(): Rol {
  if (typeof window === "undefined") return "spelleider";
  const uitUrl = new URLSearchParams(window.location.search).get("als");
  if (isRol(uitUrl)) {
    zetRol(uitUrl);
    return uitUrl;
  }
  try {
    const bewaard = sessionStorage.getItem(SLEUTEL);
    if (isRol(bewaard)) return bewaard;
  } catch {
    // Zonder tabbladopslag is de app gewoon de spelleider.
  }
  return "spelleider";
}

export function zetRol(rol: Rol): void {
  try {
    sessionStorage.setItem(SLEUTEL, rol);
  } catch {
    // De query blijft dan de bron voor deze pagina.
  }
}

/**
 * Een absolute link met de rol in de query. Zo opent een nieuw tabblad meteen
 * met de juiste rol, ook als de app als los bestand of op een subpad draait.
 */
export function rolUrl(route: Route, rol: Rol): string {
  const url = new URL(linkVoor(route), window.location.href);
  url.searchParams.set("als", rol);
  return url.href;
}

/** Hostpagina's die een speler of scherm niet hoeft te zien. */
export function isHostRoute(route: Route): boolean {
  return (
    route.naam === "hub" ||
    route.naam === "pakket" ||
    route.naam === "editor" ||
    route.naam === "nieuw" ||
    route.naam === "thema" ||
    route.naam === "instellingen" ||
    route.naam === "spelleider"
  );
}

export function rolHeeftToegang(rol: Rol, route: Route): boolean {
  if (rol === "spelleider") return true;
  if (route.naam === "help" || route.naam === "rol") return true;
  if (rol === "speler") return route.naam === "speler";
  return route.naam === "scherm";
}
