import { defineConfig } from "vitepress";

const ruweBasis = process.env.DOCS_BASE ?? "/pq-widm/";
const metSlash = ruweBasis.endsWith("/") ? ruweBasis : `${ruweBasis}/`;
const base = metSlash.startsWith("/") ? metSlash : `/${metSlash}`;

const roadmap = [
  ["00-fundament", "M00 · Fundament"],
  ["01-architectuur", "M01 · Architectuur"],
  ["02-pakketformaat", "M02 · Pakketformaat"],
  ["03-themas", "M03 · Thema's"],
  ["04-app-en-sessies", "M04 · App en sessies"],
  ["05-verbindingen", "M05 · Verbindingen"],
  ["06-test", "M06 · Test"],
  ["07-schermen", "M07 · Schermen"],
  ["08-executie", "M08 · Executie"],
  ["09-timer", "M09 · Timer"],
  ["10-code", "M10 · Code"],
  ["11-portofoon", "M11 · Portofoon"],
  ["12-hoofdkwartier", "M12 · Hoofdkwartier"],
  ["13-mol-rollen", "M13 · Mol en rollen"],
  ["14-spelleider", "M14 · Spelleider"],
  ["15-pakketten", "M15 · Pakketten"],
  ["16-documentatie", "M16 · Documentatie"],
  ["17-kwaliteit", "M17 · Kwaliteit"],
  ["20-spelsystemen-en-geld", "M20 · Spelsystemen"],
  ["21-opdrachtvormen", "M21 · Opdrachtvormen"],
  ["22-presentatie-en-media", "M22 · Presentatie"],
  ["23-productie-en-organisatie", "M23 · Productie"],
  ["18-hosting", "M18 · Hosting"],
  ["19-community-en-lancering", "M19 · Community"],
  ["24-laatste-acceptatie", "M24 · Laatste acceptatie"],
  ["25-menselijke-acceptatie", "M25 · Menselijke acceptatie"],
] as const;

const adrs = [
  ["0001-naam-scope-licenties", "ADR-0001 · Naam, scope en licenties"],
  ["0002-toolcontract-en-package-runtime", "ADR-0002 · Toolcontract en runtime"],
  ["0003-stack-en-buildmodi", "ADR-0003 · Stack en buildmodi"],
  ["0004-opslag-en-sessiegrens", "ADR-0004 · Opslag en sessiegrens"],
  ["0005-widm-syntax-en-extensies", "ADR-0005 · Syntax en extensies"],
] as const;

const ontwikkelaar = [
  {
    text: "Ontwikkelaar",
    items: [
      { text: "Architectuur", link: "/architectuur" },
      { text: "Taal en i18n", link: "/i18n" },
      { text: "Kwaliteit en release", link: "/release" },
      { text: "Hosting en releases", link: "/hosting" },
      { text: "Bijdragen", link: "/bijdragen" },
    ],
  },
  {
    text: "ADR's",
    items: adrs.map(([slug, text]) => ({ text, link: `/adr/${slug}` })),
  },
];

export default defineConfig({
  lang: "nl-NL",
  title: "PQ WIDM",
  description:
    "Hulpmiddel voor een Wie is de Mol?-achtige avond. Handleiding, pakketformaat en roadmap.",
  base,
  cleanUrls: true,
  lastUpdated: true,
  head: [
    ["link", { rel: "icon", href: `${base}logo.svg`, type: "image/svg+xml" }],
    ["meta", { name: "theme-color", content: "#1f5c40" }],
  ],
  themeConfig: {
    logo: "/logo.svg",
    siteTitle: "PQ WIDM",
    nav: [
      {
        text: "Snelstart",
        link: "/handleiding/snelstart",
        activeMatch: "/handleiding/snelstart",
      },
      {
        text: "Handleiding",
        link: "/handleiding/",
        activeMatch: "/handleiding/$",
      },
      {
        text: "Naslag",
        link: "/formaten/widm",
        activeMatch: "/formaten/",
      },
      {
        text: "Hulp",
        items: [
          {
            text: "Veelgestelde vragen",
            link: "/handleiding/veelgestelde-vragen",
          },
          { text: "Noodoplossingen", link: "/handleiding/noodoplossingen" },
          { text: "Cheatsheet", link: "/handleiding/cheatsheet" },
          { text: "Wat is nieuw", link: "/changelog" },
        ],
      },
      {
        text: "Ontwikkelaar",
        items: [
          { text: "Architectuur", link: "/architectuur" },
          { text: "Taal en i18n", link: "/i18n" },
          { text: "Visie", link: "/visie" },
          { text: "Roadmap", link: "/roadmap/" },
          { text: "Kwaliteit en release", link: "/release" },
          { text: "Hosting en releases", link: "/hosting" },
          { text: "Bijdragen", link: "/bijdragen" },
          { text: "ADR's", link: "/adr/0001-naam-scope-licenties" },
        ],
      },
    ],
    sidebar: {
      "/handleiding/": [
        {
          text: "Begin hier",
          items: [
            { text: "Overzicht", link: "/handleiding/" },
            { text: "Snelstart", link: "/handleiding/snelstart" },
            { text: "Cheatsheet", link: "/handleiding/cheatsheet" },
          ],
        },
        {
          text: "Je pakket",
          items: [
            { text: "Pakket maken", link: "/handleiding/pakket-maken" },
            { text: "De editor", link: "/handleiding/editor" },
            { text: "Importeren", link: "/handleiding/importeren" },
            { text: "Pakketten en code", link: "/pakketten" },
            {
              text: "Eigen code en thema's",
              link: "/handleiding/eigen-code",
            },
          ],
        },
        {
          text: "Uiterlijk",
          items: [{ text: "Thema's", link: "/handleiding/themas" }],
        },
        {
          text: "Tijdens de avond",
          items: [
            { text: "Samen spelen", link: "/verbindingen" },
            { text: "De test", link: "/handleiding/test" },
            { text: "Schermen", link: "/tools/schermen" },
            { text: "Executie", link: "/tools/executie" },
            { text: "Code", link: "/tools/code" },
            { text: "Portofoon", link: "/tools/portofoon" },
            { text: "Hoofdkwartier", link: "/tools/hoofdkwartier" },
            { text: "Mol", link: "/tools/mol" },
            { text: "Spellen en geld", link: "/tools/spellen" },
            { text: "Opdrachten", link: "/tools/opdrachten" },
            { text: "Speurtocht", link: "/tools/speurtocht" },
            { text: "Foto", link: "/tools/foto" },
            { text: "Video", link: "/tools/video" },
            { text: "Knop", link: "/tools/knop" },
            { text: "Biecht", link: "/tools/biecht" },
            { text: "Molboekje", link: "/tools/molboekje" },
            { text: "Hints", link: "/tools/hints" },
            { text: "Media", link: "/tools/media" },
            { text: "Productie", link: "/handleiding/productie" },
            { text: "Spelleider", link: "/tools/spelleider" },
            { text: "Herinneringen", link: "/tools/herinneringen" },
            { text: "Timer", link: "/handleiding/timer" },
          ],
        },
        {
          text: "Hulp",
          items: [
            {
              text: "Veelgestelde vragen",
              link: "/handleiding/veelgestelde-vragen",
            },
            {
              text: "Noodoplossingen",
              link: "/handleiding/noodoplossingen",
            },
            { text: "Cheatsheet", link: "/handleiding/cheatsheet" },
          ],
        },
      ],
      "/pakketten": [
        {
          text: "Pakketten",
          items: [
            { text: "Pakketten en code", link: "/pakketten" },
            { text: "Het .widm-formaat", link: "/formaten/widm" },
            { text: "Thema", link: "/formaten/thema" },
            { text: "Pakketcode", link: "/roadmap/01-architectuur#pakketcode" },
          ],
        },
      ],
      "/formaten/": [
        {
          text: "Formaten",
          items: [
            { text: "Het .widm-formaat", link: "/formaten/widm" },
            {
              text: "Bestandsnamen",
              link: "/formaten/widm#bestandsnamen",
            },
            { text: "Thema", link: "/formaten/thema" },
            { text: "Sessie", link: "/formaten/sessie" },
            { text: "Resultaat", link: "/formaten/resultaat" },
            { text: "Rol", link: "/formaten/rol" },
            { text: "Toolreferentie", link: "/tools/referentie" },
          ],
        },
      ],
      "/tools/": [
        {
          text: "Naslag",
          items: [
            { text: "Code", link: "/tools/code" },
            { text: "Portofoon", link: "/tools/portofoon" },
            { text: "Hoofdkwartier", link: "/tools/hoofdkwartier" },
            { text: "Mol", link: "/tools/mol" },
            { text: "Spellen en geld", link: "/tools/spellen" },
            { text: "Opdrachten", link: "/tools/opdrachten" },
            { text: "Speurtocht", link: "/tools/speurtocht" },
            { text: "Foto", link: "/tools/foto" },
            { text: "Video", link: "/tools/video" },
            { text: "Knop", link: "/tools/knop" },
            { text: "Biecht", link: "/tools/biecht" },
            { text: "Molboekje", link: "/tools/molboekje" },
            { text: "Hints", link: "/tools/hints" },
            { text: "Media", link: "/tools/media" },
            { text: "Productie", link: "/tools/productie" },
            { text: "Spelleider", link: "/tools/spelleider" },
            { text: "Herinneringen", link: "/tools/herinneringen" },
            { text: "Timer", link: "/tools/timer" },
            { text: "Schermen", link: "/tools/schermen" },
            { text: "Executie", link: "/tools/executie" },
            { text: "Toolreferentie", link: "/tools/referentie" },
          ],
        },
      ],
      "/roadmap/": [
        {
          text: "Roadmap",
          items: [
            { text: "Overzicht", link: "/roadmap/" },
            ...roadmap.map(([slug, text]) => ({
              text,
              link: `/roadmap/${slug}`,
            })),
          ],
        },
      ],
      "/adr/": ontwikkelaar,
      "/architectuur": ontwikkelaar,
      "/i18n": ontwikkelaar,
    },
    search: {
      provider: "local",
      options: {
        translations: {
          button: {
            buttonText: "Zoeken",
            buttonAriaLabel: "Zoeken",
          },
          modal: {
            displayDetails: "Details tonen",
            resetButtonTitle: "Zoeken wissen",
            backButtonTitle: "Terug",
            noResultsText: "Geen resultaten voor",
            footer: {
              selectText: "Selecteren",
              navigateText: "Navigeren",
              closeText: "Sluiten",
              selectKeyAriaLabel: "Enter",
              navigateUpKeyAriaLabel: "Pijl omhoog",
              navigateDownKeyAriaLabel: "Pijl omlaag",
              closeKeyAriaLabel: "Escape",
            },
          },
        },
      },
    },
    skipToContentLabel: "Naar de inhoud",
    navMenuLabel: "Hoofdnavigatie",
    sidebarMenuLabel: "Menu",
    mobileMenuLabel: "Menu",
    extraMenuLabel: "Meer opties",
    langMenuLabel: "Taal wijzigen",
    notFound: {
      title: "Pagina niet gevonden",
      quote: "Deze pagina bestaat niet (meer).",
      linkLabel: "Ga naar de homepage",
      linkText: "Terug naar de homepage",
    },
    editLink: {
      pattern:
        "https://github.com/pandaqi/pq-widm/edit/main/docs/:path",
      text: "Bewerk deze pagina",
    },
    lastUpdated: {
      text: "Laatst bijgewerkt",
    },
    docFooter: {
      prev: "Vorige",
      next: "Volgende",
    },
    outline: {
      label: "Op deze pagina",
      level: [2, 3],
    },
    returnToTopLabel: "Terug naar boven",
    darkModeSwitchLabel: "Weergave",
    lightModeSwitchTitle: "Schakel naar licht",
    darkModeSwitchTitle: "Schakel naar donker",
    footer: {
      message: "MIT-code · CC BY-SA 4.0-documentatie",
      copyright: "PQ WIDM",
    },
  },
});
