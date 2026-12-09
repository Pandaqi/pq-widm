import { defineConfig } from "vitepress";

const ruweBasis = process.env.DOCS_BASE ?? "/pq-widm/";
const metSlash = ruweBasis.endsWith("/") ? ruweBasis : `${ruweBasis}/`;
const base = metSlash.startsWith("/") ? metSlash : `/${metSlash}`;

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
];

export default defineConfig({
  lang: "nl-NL",
  title: "PQ WIDM",
  description:
    "Hulpmiddel voor een Wie is de Mol?-achtige avond. Handleiding, pakketformaat en release.",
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
        ],
      },
      {
        text: "Ontwikkelaar",
        items: [
          { text: "Architectuur", link: "/architectuur" },
          { text: "Taal en i18n", link: "/i18n" },
          { text: "Visie", link: "/visie" },
          { text: "Kwaliteit en release", link: "/release" },
          { text: "Hosting en releases", link: "/hosting" },
          { text: "Bijdragen", link: "/bijdragen" },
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
            { text: "Pakketcode", link: "/architectuur#toolcontract" },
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
