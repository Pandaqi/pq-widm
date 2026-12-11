import type {
  Groepsadvies,
  Leeftijdsvariant,
  ProductieBudget,
  ProductieDefinitie,
} from "./types";
export function maakBudget(definitie: ProductieDefinitie): ProductieBudget {
  const inkoop = definitie.budgetposten
    .filter((post) => post.soort === "kost")
    .reduce((som, post) => som + post.bedrag, 0);
  const eigenDekking = definitie.budgetposten
    .filter((post) => post.soort === "dekking")
    .reduce((som, post) => som + post.bedrag, 0);
  const dekking = definitie.budget + eigenDekking;
  const rest = dekking - inkoop;
  return {
    inkoop,
    dekking,
    budget: definitie.budget,
    rest,
    tekort: Math.max(0, -rest),
    posten: definitie.budgetposten,
  };
}

export function groepsadvies(aantal: number): Groepsadvies {
  const schoon = Math.max(0, Math.floor(aantal));
  if (schoon <= 6) {
    return {
      aantal: schoon,
      teams: 1,
      spelleiders: 1,
      helpers: 0,
      crewNodig: false,
      aanpak: "Eén groep en één spelleider. Je hebt geen crew nodig.",
      waarschuwing: null,
    };
  }
  if (schoon <= 16) {
    return {
      aantal: schoon,
      teams: 2,
      spelleiders: 1,
      helpers: 1,
      crewNodig: true,
      aanpak: "Twee teams, één spelleider en één helper.",
      waarschuwing: null,
    };
  }
  if (schoon <= 40) {
    return {
      aantal: schoon,
      teams: 4,
      spelleiders: 2,
      helpers: 2,
      crewNodig: true,
      aanpak:
        "Vier teams, meerdere spelleiders en een duidelijke plek per team.",
      waarschuwing: null,
    };
  }
  if (schoon <= 80) {
    return {
      aantal: schoon,
      teams: 8,
      spelleiders: 4,
      helpers: 4,
      crewNodig: true,
      aanpak:
        "Acht teams. Zet per locatie een hoofdspelleider neer en houd één centrale host.",
      waarschuwing:
        "Boven 40 spelers wordt het scherm minder leesbaar en duurt de test langer.",
    };
  }
  return {
    aantal: schoon,
    teams: 8,
    spelleiders: 4,
    helpers: 8,
    crewNodig: true,
    aanpak:
      "Alleen met een draaiboek, crew en een centrale techniek. Verdeel de groep over meerdere locaties.",
    waarschuwing:
      "Boven 40 spelers wordt het scherm minder leesbaar en duurt de test langer.",
  };
}

export function leeftijdsvariant(
  leeftijd: ProductieDefinitie["leeftijd"],
): Leeftijdsvariant {
  switch (leeftijd) {
    case "8-12":
      return {
        leeftijd,
        geld: false,
        dilemmas: false,
        alcohol: false,
        engeLocaties: false,
        korteOpdrachten: true,
        teams: false,
        uitsluiting: false,
        toelichting:
          "Korte opdrachten, geen geld en geen dilemma's met verraad. Duidelijke regels en geen uitsluiting.",
      };
    case "12-16":
      return {
        leeftijd,
        geld: true,
        dilemmas: false,
        alcohol: false,
        engeLocaties: false,
        korteOpdrachten: false,
        teams: true,
        uitsluiting: true,
        toelichting:
          "Iets langere test, teams, geen alcohol en geen enge locaties.",
      };
    case "18+":
      return {
        leeftijd,
        geld: true,
        dilemmas: true,
        alcohol: true,
        engeLocaties: true,
        korteOpdrachten: false,
        teams: true,
        uitsluiting: true,
        toelichting:
          "Alles kan, met verantwoorde dilemma's en een duidelijk noodplan.",
      };
    case "familie":
      return {
        leeftijd,
        geld: true,
        dilemmas: false,
        alcohol: false,
        engeLocaties: false,
        korteOpdrachten: true,
        teams: true,
        uitsluiting: false,
        toelichting:
          "Gemengde teams, korte rondes en geen uitsluiting. Iedereen doet mee.",
      };
    case "16+":
    default:
      return {
        leeftijd: "16+",
        geld: true,
        dilemmas: true,
        alcohol: false,
        engeLocaties: true,
        korteOpdrachten: false,
        teams: true,
        uitsluiting: true,
        toelichting:
          "De volledige set met geld en dilemma's, zonder alcohol.",
      };
  }
}

export function productieWaarschuwingen(
  definitie: ProductieDefinitie,
): string[] {
  const waarschuwingen: string[] = [];
  for (const regel of definitie.draaiboek) {
    if (regel.binnen === false && !regel.reserve.trim()) {
      waarschuwingen.push(
        `Opdracht "${regel.naam}" is buiten en heeft geen binnenalternatief.`,
      );
    }
  }
  if (definitie.groep > 40) {
    waarschuwingen.push(
      "De groep is groter dan 40 spelers. Het scherm wordt minder leesbaar en de test duurt langer.",
    );
  }
  if (definitie.groep >= 17 && definitie.teams > 0 && definitie.teams < 4) {
    waarschuwingen.push(
      `Bij ${definitie.groep} spelers passen vier teams. Pas het aantal teams aan.`,
    );
  }
  if (definitie.groep > 40 && definitie.presentatoren < 2) {
    waarschuwingen.push(
      "Bij meer dan 40 spelers is een tweede presentator nodig.",
    );
  }
  if (!definitie.ehbo.trim()) {
    waarschuwingen.push(
      "Er is geen EHBO'er of aanspreekpunt ingevuld. Regel minimaal één persoon met een EHBO-kit.",
    );
  }
  if (
    definitie.groep > 0 &&
    definitie.binnen === false &&
    !definitie.verzekering
  ) {
    waarschuwingen.push(
      "Controleer de verzekering voor een activiteit buiten.",
    );
  }
  return waarschuwingen;
}

