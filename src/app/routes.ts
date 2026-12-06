export type Route =
  | { naam: "hub" }
  | { naam: "tool"; id: string }
  | { naam: "pakket"; id: string }
  | { naam: "editor"; deel?: string }
  | { naam: "nieuw" }
  | { naam: "help" }
  | { naam: "instellingen" }
  | { naam: "spelleider" }
  | { naam: "speler" }
  | { naam: "scherm" }
  | { naam: "rol" }
  | { naam: "onbekend"; pad: string };

export const STATISCHE_ROUTES = [
  "/",
  "/editor",
  "/nieuw",
  "/help",
  "/instellingen",
  "/spelleider",
  "/speler",
  "/scherm",
  "/rol",
  "/tool/timer",
] as const;

function decode(waarde: string): string {
  try {
    return decodeURIComponent(waarde);
  } catch {
    return waarde;
  }
}

function routeVanDelen(delen: string[]): Route {
  const eerste = delen[0];
  if (!eerste) return { naam: "hub" };
  if (eerste === "tool" && delen[1]) {
    return { naam: "tool", id: delen[1] };
  }
  if (eerste === "pakket" && delen[1]) {
    return { naam: "pakket", id: delen[1] };
  }
  if (eerste === "editor") {
    const deel = delen[1];
    return deel ? { naam: "editor", deel } : { naam: "editor" };
  }
  if (eerste === "nieuw") {
    return { naam: "nieuw" };
  }
  if (
    eerste === "help" ||
    eerste === "instellingen" ||
    eerste === "spelleider" ||
    eerste === "speler" ||
    eerste === "scherm" ||
    eerste === "rol"
  ) {
    return { naam: eerste };
  }

  return { naam: "onbekend", pad: `/${delen.join("/")}` };
}

export function leesRoute(hash?: string): Route {
  const bron =
    hash ?? (typeof window !== "undefined" ? window.location.hash : "");
  const pad = bron.replace(/^#/, "").replace(/^\/+/, "");
  return routeVanDelen(pad.split("/").filter(Boolean).map(decode));
}

/**
 * De site-build maakt echte bestanden per route. Bij het openen daarvan
 * normaliseert de app naar de hash-route, zodat een reload op dezelfde plek
 * uitkomt en dezelfde router blijft gelden.
 */
export function routeVanPad(pad: string): Route {
  if (typeof pad !== "string" || !pad.startsWith("/")) {
    return { naam: "hub" };
  }
  const delen = pad
    .split("?")[0]!
    .split("#")[0]!
    .split("/")
    .filter(Boolean)
    .map(decode);
  const laatste = delen[delen.length - 1];
  if (laatste === "index.html") {
    delen.pop();
  } else if (laatste && /\.[a-z0-9]+$/i.test(laatste)) {
    // Een los bestand zoals pq-widm.html is geen sitepad maar de app zelf.
    return { naam: "hub" };
  }

  // De site kan in een submap staan, bijvoorbeeld /pq-widm/tool/timer/.
  // Zoek de eerste bekende routedelen vanaf links en laat een eventuele
  // deploybase ervoor vallen.
  const eersteBekende = delen.findIndex(
    (deel) =>
      deel === "tool" ||
      deel === "pakket" ||
      deel === "editor" ||
      deel === "nieuw" ||
      deel === "help" ||
      deel === "instellingen" ||
      deel === "spelleider" ||
      deel === "speler" ||
      deel === "scherm" ||
      deel === "rol",
  );
  if (eersteBekende > 0) return routeVanDelen(delen.slice(eersteBekende));
  return routeVanDelen(delen);
}

export function routePad(route: Route): string {
  switch (route.naam) {
    case "hub":
      return "/";
    case "tool":
      return `/tool/${encodeURIComponent(route.id)}`;
    case "pakket":
      return `/pakket/${encodeURIComponent(route.id)}`;
    case "editor":
      return route.deel ? `/editor/${route.deel}` : "/editor";
    case "onbekend":
      return route.pad;
    default:
      return `/${route.naam}`;
  }
}

export function hashVoor(route: Route): string {
  return `#${routePad(route)}`;
}
