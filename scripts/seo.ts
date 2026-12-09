/**
 * De SEO-gegevens per pagina. Eén bron voor de titel, de beschrijving, de
 * canonical en de deelkaart. De sitebuild schrijft dit blok in elke pagina.
 */
import type { Route } from "../src/app/routes";
import { routeVanPad } from "../src/app/routes";
import { BRAND } from "../src/brand";
import { t, type BerichtSleutel } from "../src/core/i18n";

const BASIS = `https://${BRAND.domain}`;
const DEELBEELD = `${BASIS}/og.jpg`;

export interface SeoGegevens {
  titel: string;
  beschrijving: string;
  url: string;
}

function labelVoor(route: Route): string {
  if (route.naam === "hub") return BRAND.name;
  if (route.naam === "pakket") return `Pakket ${route.id}`;
  if (route.naam === "tool") {
    switch (route.id) {
      case "code":
        return t("code.titel");
      case "timer":
        return t("timer.titel");
      case "portofoon":
        return t("portofoon.titel");
      case "hoofdkwartier":
        return t("hoofdkwartier.titel");
      case "mol":
        return t("mol.titel");
      default:
        return route.id;
    }
  }
  return t(`route.${route.naam}` as BerichtSleutel);
}

function beschrijvingVoor(route: Route): string {
  switch (route.naam) {
    case "hub":
      return BRAND.description;
    case "tool":
      return `${labelVoor(route)} in PQ WIDM. Gratis, offline en zonder account.`;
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
  const label = labelVoor(route);
  const metSlash = pad === "/" ? "/" : `${pad.replace(/\/+$/, "")}/`;
  return {
    titel: route.naam === "hub" ? BRAND.name : `${BRAND.name} · ${label}`,
    beschrijving: beschrijvingVoor(route),
    url: `${BASIS}${metSlash}`,
  };
}

function attr(waarde: string): string {
  return waarde
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** Eén JSON-LD-blok voor de home: een gratis webapp, Nederlandstalig. */
export function jsonLdVoorHome(): string {
  const data = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: BRAND.name,
    url: `${BASIS}/`,
    description: BRAND.description,
    applicationCategory: "GameApplication",
    operatingSystem: "Web",
    inLanguage: "nl",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "EUR",
    },
  };
  return `    <script type="application/ld+json">${JSON.stringify(data)}</script>\n`;
}

/** Het volledige SEO-blok voor één pagina, inclusief de deelkaart. */
export function seoBlok(pad: string): string {
  const { titel, beschrijving, url } = seoVoorPad(pad);
  const regels = [
    `    <title>${attr(titel)}</title>`,
    `    <meta name="description" content="${attr(beschrijving)}" />`,
    `    <link rel="canonical" href="${attr(url)}" />`,
    `    <meta property="og:type" content="website" />`,
    `    <meta property="og:site_name" content="${attr(BRAND.name)}" />`,
    `    <meta property="og:locale" content="nl_NL" />`,
    `    <meta property="og:title" content="${attr(titel)}" />`,
    `    <meta property="og:description" content="${attr(beschrijving)}" />`,
    `    <meta property="og:url" content="${attr(url)}" />`,
    `    <meta property="og:image" content="${attr(DEELBEELD)}" />`,
    `    <meta property="og:image:type" content="image/jpeg" />`,
    `    <meta property="og:image:width" content="1392" />`,
    `    <meta property="og:image:height" content="752" />`,
    `    <meta property="og:image:alt" content="PQ WIDM, een avond voor wie zelf de mol zoekt." />`,
    `    <meta name="twitter:card" content="summary_large_image" />`,
    `    <meta name="twitter:title" content="${attr(titel)}" />`,
    `    <meta name="twitter:description" content="${attr(beschrijving)}" />`,
    `    <meta name="twitter:image" content="${attr(DEELBEELD)}" />`,
  ];
  const jsonLd = pad === "/" ? jsonLdVoorHome() : "";
  return `${regels.join("\n")}\n${jsonLd}`;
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
