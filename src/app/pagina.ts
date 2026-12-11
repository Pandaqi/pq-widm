/**
 * De pagina buiten de app: titel, beschrijving, deelkaart en sitemap.
 *
 * De build schrijft geen metadata in de HTML. De app zet die bij het starten
 * en bij elke routewissel. Zo blijft elk index.html-bestand klein en staan de
 * waarden maar op één plek.
 */
import { BRAND } from "../brand";
import { t } from "../core/i18n";
import { basisPad } from "./router";
import { routePad, routeVanPad, type Route } from "./routes";

const BASIS = `https://${BRAND.domain}`;
const DEELBEELD = `${BASIS}/og.jpg`;

export interface SeoGegevens {
  titel: string;
  beschrijving: string;
  url: string;
}

export function titelVoorRoute(route: Route): string {
  if (route.naam === "hub") return BRAND.name;
  return `${BRAND.name} · ${t(`route.${route.naam}`)}`;
}

function beschrijvingVoor(route: Route): string {
  switch (route.naam) {
    case "hub":
      return BRAND.description;
    case "tool":
      return `De tool ${route.id} in PQ WIDM. Gratis, offline en zonder account.`;
    case "pakket":
      return `Bekijk het pakket ${route.id} en start de avond in PQ WIDM.`;
    case "editor":
      return "Maak je avond in de editor van PQ WIDM. De app controleert de tekst meteen.";
    case "nieuw":
      return "Maak in vijf stappen een nieuwe avond voor PQ WIDM.";
    case "help":
      return "Korte hulp bij de knoppen en schermen van PQ WIDM.";
    case "thema":
      return "Kies of maak een thema voor je avond in PQ WIDM.";
    case "instellingen":
      return "Stel PQ WIDM in voor jouw avond.";
    case "spelleider":
      return "Het spelleiderpaneel met draaiboek, pot, stand en geluid.";
    case "speler":
      return "Doe mee met de avond op je eigen telefoon.";
    case "scherm":
      return "Het projectiescherm van PQ WIDM.";
    case "rol":
      return "Bekijk je persoonlijke rol in PQ WIDM.";
    default:
      return BRAND.description;
  }
}

export function seoVoorPad(pad: string): SeoGegevens {
  const route = routeVanPad(pad);
  const metSlash = pad === "/" ? "/" : `${pad.replace(/\/+$/, "")}/`;
  return {
    titel: titelVoorRoute(route),
    beschrijving: beschrijvingVoor(route),
    url: `${BASIS}${metSlash}`,
  };
}

export function seoVoorRoute(route: Route): SeoGegevens {
  return seoVoorPad(routePad(route));
}

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** The document title for crawlers, before the app runs. */
export function statischeTitelHtml(pad: string): string {
  return `<title>${escapeAttr(seoVoorPad(pad).titel)}</title>`;
}

/** Metadata that crawlers and link previews see without running the app. */
export function statischeMetaHtml(pad: string): string {
  const seo = seoVoorPad(pad);
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: seo.titel,
    description: seo.beschrijving,
    url: seo.url,
    applicationCategory: "GameApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
  }).replace(/</g, "\\u003c");
  return [
    `<meta name="description" content="${escapeAttr(seo.beschrijving)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${escapeAttr(BRAND.name)}">`,
    `<meta property="og:locale" content="nl_NL">`,
    `<meta property="og:title" content="${escapeAttr(seo.titel)}">`,
    `<meta property="og:description" content="${escapeAttr(seo.beschrijving)}">`,
    `<meta property="og:url" content="${escapeAttr(seo.url)}">`,
    `<meta property="og:image" content="${DEELBEELD}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${escapeAttr(seo.titel)}">`,
    `<meta name="twitter:description" content="${escapeAttr(seo.beschrijving)}">`,
    `<meta name="twitter:image" content="${DEELBEELD}">`,
    `<script type="application/ld+json">${jsonLd}</script>`,
  ].join("\n  ");
}

/** De sitemap met alle echte pagina's van de site. */
export function sitemapXml(paden: readonly string[]): string {
  const urls = paden.map((pad) => {
    const url = seoVoorPad(pad).url;
    return `  <url><loc>${url}</loc></url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
}

function zetMeta(naam: string, inhoud: string, sleutel = "name"): void {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${sleutel}="${naam}"]`,
  );
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(sleutel, naam);
    document.head.append(element);
  }
  element.setAttribute("content", inhoud);
}

function zetLink(rel: string, href: string, type?: string): void {
  let element = document.head.querySelector<HTMLLinkElement>(
    `link[rel="${rel}"]`,
  );
  if (!element) {
    element = document.createElement("link");
    element.rel = rel;
    document.head.append(element);
  }
  element.href = href;
  if (type) element.type = type;
}

/** Zet de titel en de metadata van de huidige route op de pagina. */
export function pasPaginaMetaToe(route: Route): void {
  if (typeof document === "undefined") return;

  const seo = seoVoorRoute(route);
  document.title = seo.titel;
  zetMeta("description", seo.beschrijving);
  zetMeta("theme-color", "#111411");
  zetMeta("og:type", "website", "property");
  zetMeta("og:site_name", BRAND.name, "property");
  zetMeta("og:locale", "nl_NL", "property");
  zetMeta("og:title", seo.titel, "property");
  zetMeta("og:description", seo.beschrijving, "property");
  zetMeta("og:url", seo.url, "property");
  zetMeta("og:image", DEELBEELD, "property");
  zetMeta("twitter:card", "summary_large_image");
  zetMeta("twitter:title", seo.titel);
  zetMeta("twitter:description", seo.beschrijving);
  zetMeta("twitter:image", DEELBEELD);
  zetLink("canonical", seo.url);

  if (location.protocol !== "http:" && location.protocol !== "https:") return;
  const basis = basisPad();
  zetLink("manifest", `${basis}/manifest.webmanifest`);
  zetLink("icon", `${basis}/icon.svg`, "image/svg+xml");
  zetLink("apple-touch-icon", `${basis}/icon-192.png`);
}
