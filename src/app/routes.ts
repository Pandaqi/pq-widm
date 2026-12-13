import type { Onderdeel } from "../core/onderdelen";

export type Route =
  | { naam: "hub" }
  | { naam: "tool"; id: string }
  | { naam: "pakket"; id: string; start?: boolean }
  | { naam: "editor"; deel?: string }
  | { naam: "nieuw" }
  | { naam: "help" }
  | { naam: "thema" }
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
  "/thema",
  "/instellingen",
  "/spelleider",
  "/speler",
  "/scherm",
  "/rol",
  "/tool/code",
  "/tool/timer",
  "/tool/portofoon",
  "/tool/hoofdkwartier",
  "/tool/mol",
  "/tool/pot",
  "/tool/troeven",
  "/tool/afvallers",
  "/tool/veiling",
  "/tool/koffers",
  "/tool/bommen",
  "/tool/dilemma",
  "/tool/jury",
  "/tool/spellen",
  "/tool/speurtocht",
  "/tool/inzending",
  "/tool/foto",
  "/tool/video",
  "/tool/knop",
  "/tool/verhoor",
  "/tool/biecht",
  "/tool/molboekje",
  "/tool/hints",
  "/tool/media",
  "/tool/opdrachten",
  "/tool/productie",
] as const;

const ROUTE_DELEN = new Set([
  "tool",
  "pakket",
  "editor",
  "nieuw",
  "help",
  "thema",
  "instellingen",
  "spelleider",
  "speler",
  "scherm",
  "rol",
]);

export function isBekendeRouteDeel(deel: string): boolean {
  return ROUTE_DELEN.has(deel);
}

/** Het pad van een route als de site er een echte pagina voor heeft. */
export function statischePad(route: Route): string | null {
  const pad = routePad(route);
  return (STATISCHE_ROUTES as readonly string[]).includes(pad) ? pad : null;
}

/** Welk optioneel onderdeel deze pagina nodig heeft, of `null` voor de kern. */
export function routeVereist(pad: string): Onderdeel | null {
  switch (pad) {
    case "/editor":
      return "editor";
    case "/nieuw":
      return "wizard";
    case "/help":
      return "help";
    case "/thema":
      return "thema";
    case "/tool/code":
      return "code";
    case "/tool/timer":
      return "timer";
    case "/tool/portofoon":
      return "portofoon";
    case "/tool/hoofdkwartier":
      return "hoofdkwartier";
    case "/tool/mol":
      return "mol";
    case "/tool/pot":
    case "/tool/troeven":
    case "/tool/afvallers":
    case "/tool/veiling":
    case "/tool/koffers":
    case "/tool/bommen":
    case "/tool/dilemma":
    case "/tool/jury":
    case "/tool/spellen":
      return "spellen";
    case "/tool/speurtocht":
      return "speurtocht";
    case "/tool/inzending":
    case "/tool/foto":
      return "foto";
    case "/tool/video":
      return "video";
    case "/tool/knop":
      return "knop";
    case "/tool/verhoor":
    case "/tool/biecht":
      return "biecht";
    case "/tool/molboekje":
      return "molboekje";
    case "/tool/hints":
      return "hints";
    case "/tool/media":
      return "media";
    case "/tool/opdrachten":
      return "opdrachten";
    case "/tool/productie":
      return "productie";
    default:
      return null;
  }
}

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
    return {
      naam: "pakket",
      id: delen[1],
      ...(delen[2] === "start" ? { start: true } : {}),
    };
  }
  if (eerste === "editor") {
    const deel = delen[1];
    return deel ? { naam: "editor", deel } : { naam: "editor" };
  }
  if (eerste === "nieuw") {
    return { naam: "nieuw" };
  }
  // De losse spelleiderspagina bestaat niet meer. De home pagina is het
  // dashboard voor de spelleider. Oude links blijven werken.
  if (eerste === "spelleider") {
    return { naam: "hub" };
  }
  if (
    eerste === "help" ||
    eerste === "thema" ||
    eerste === "instellingen" ||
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
 * De site-build maakt echte bestanden per route. Bij het openen daarvan leest
 * de app het pad, zodat een reload op dezelfde plek uitkomt en dezelfde router
 * blijft gelden. Een eventuele deploybase vóór de route valt weg.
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
  const eersteBekende = delen.findIndex(isBekendeRouteDeel);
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
      return `/pakket/${encodeURIComponent(route.id)}${
        route.start ? "/start" : ""
      }`;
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
