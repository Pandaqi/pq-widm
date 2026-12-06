import {
  hashVoor,
  isBekendeRouteDeel,
  leesRoute,
  routeVanPad,
  statischePad,
  type Route,
} from "./routes";

/**
 * Eén router voor beide soorten uitvoer:
 *
 * - de site-build gebruikt echte paden (`/help/`), zodat elke pagina zijn eigen
 *   URL houdt en de browser terug/verder werkt;
 * - de SPA, de single-file build en de losse tools gebruiken hash-routes
 *   (`#/help`), zodat ze ook vanaf `file://` werken.
 *
 * Pakketten en pakket-tools hebben geen statische pagina en blijven altijd een
 * hash-route. Een pagina kan dus een pad hebben en daarnaast een hash voor een
 * pakket.
 */

let basis: string | null = null;

function padModus(): boolean {
  return typeof __PQ_PAD_ROUTER__ === "undefined" ? false : __PQ_PAD_ROUTER__;
}

/** Het deel van het pad vóór de route, bijvoorbeeld `/pq-widm` in een submap. */
export function basisPad(): string {
  if (basis !== null) return basis;
  if (!padModus() || typeof location === "undefined") {
    basis = "";
    return basis;
  }

  const pad = location.pathname.replace(/\/index\.html$/i, "/");
  const delen = pad.split("/").filter(Boolean);
  const eersteRoute = delen.findIndex(isBekendeRouteDeel);
  basis =
    eersteRoute >= 0
      ? `/${delen.slice(0, eersteRoute).join("/")}`.replace(/\/+$/, "")
      : pad.replace(/\/+$/, "");
  return basis;
}

/** De href van een link: een echt pad op de site, anders een hash. */
export function linkVoor(route: Route): string {
  const pad = statischePad(route);
  if (padModus() && pad) {
    return `${basisPad()}${pad === "/" ? "/" : `${pad}/`}`;
  }
  return hashVoor(route);
}

/** De route die nu in de adresbalk staat. Een hash gaat voor een pad. */
export function huidigeRoute(): Route {
  if (typeof window === "undefined") return { naam: "hub" };

  const hash = window.location.hash.replace(/^#/, "");
  if (hash && hash !== "/") return leesRoute();

  if (!padModus()) return leesRoute();

  const route = routeVanPad(window.location.pathname);
  if (route.naam === "onbekend") {
    // De root van een submap heeft geen routedeel; de build zet daar
    // `data-route="/"` op de pagina.
    const data = document.body.dataset.route;
    if (data) return leesRoute(`#${data}`);
  }
  return route;
}

/** Gaat naar een route zonder de pagina te herladen. */
export function navigeer(route: Route, vervang = false): void {
  const pad = statischePad(route);
  if (padModus() && pad) {
    const href = `${basisPad()}${pad === "/" ? "/" : `${pad}/`}`;
    if (vervang) history.replaceState(null, "", href);
    else history.pushState(null, "", href);
    window.dispatchEvent(new Event("pq:navigatie"));
    return;
  }

  const hash = hashVoor(route);
  if (vervang) history.replaceState(null, "", hash);
  else window.location.hash = hash;
  if (vervang) window.dispatchEvent(new Event("pq:navigatie"));
}

/**
 * Vangt een klik op een interne link af. Met Ctrl/Cmd,Shift of de middelste
 * muisknop doet de browser zelf alsof het een gewone link is.
 */
export function volgLink(event: MouseEvent, route: Route): void {
  const pad = statischePad(route);
  if (!padModus() || !pad) return;
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }
  event.preventDefault();
  navigeer(route);
}

/**
 * Zet de startroute goed. Offline bestanden openen een vaste tool via
 * `data-start-route`; de site laat het pad de baas zijn.
 */
export function startRouteToepassen(): void {
  if (typeof document === "undefined") return;

  const startRoute = document.body.dataset.startRoute;
  if (startRoute) {
    if (window.location.hash !== `#${startRoute}`) {
      window.location.hash = `#${startRoute}`;
    }
    return;
  }

  if (padModus()) return;

  const dataRoute = document.body.dataset.route;
  if (!window.location.hash && dataRoute) {
    window.location.hash = hashVoor(leesRoute(`#${dataRoute}`));
  } else if (!window.location.hash && window.location.protocol !== "file:") {
    const route = routeVanPad(window.location.pathname);
    if (route.naam !== "hub") {
      window.location.hash = hashVoor(route);
    }
  }

  if (!window.location.hash) window.location.hash = "#/";
}
