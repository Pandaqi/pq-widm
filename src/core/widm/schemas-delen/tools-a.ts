import type { ToolSchema } from "../../types";
import { blok, duur, getal, jaNee, keuze, kleur, lijst, record, tekst } from "./basis";

export const timer: ToolSchema = {
  sleutels: {
    naam: tekst("Naam", {
      help: "De naam die spelers boven de klok zien.",
    }),
    duur: duur("Duur", {
      default: 300000,
      help: "De totale tijd, bijvoorbeeld 5m of 300s. Leeg betekent de som van de fases.",
    }),
    aftellen: jaNee("Aftellen", true, {
      help: "Zet aan om terug te tellen. Zet uit om de tijd op te laten lopen.",
    }),
    interactief: keuze("Interactief", ["Nee", "Stop", "Ja"], "Stop", {
      help: "Stop laat spelers pauzeren. Ja geeft ook knoppen om tijd toe te voegen.",
    }),
    alarm: jaNee("Alarm", true, {
      help: "Laat een geluid horen als de tijd om is.",
    }),
    waarschuwing: duur("Waarschuwing", {
      help: "Hoeveel tijd er nog over is als de waarschuwing klinkt, bijvoorbeeld 1m.",
    }),
    fases: lijst("Fases", {
      help: "Elke fase als duur, gescheiden door een pijp. De som is de totale duur.",
    }),
    fasenamen: lijst("FaseNamen", {
      help: "De naam per fase, in dezelfde volgorde als Fases.",
    }),
    start: keuze("Start", ["Handmatig", "Automatisch"], "Handmatig", {
      help: "Handmatig start de spelleider. Automatisch start de klok zodra dit scherm opent.",
    }),
    geluid: jaNee("Geluid", true, {
      help: "Zet de geluiden van deze timer aan of uit.",
    }),
    weergave: keuze("Weergave", ["Groot", "Compact"], "Groot", {
      help: "Groot toont de klok over het hele scherm. Compact houdt hem klein.",
    }),
    verlengen: duur("Verlengen", {
      default: 60000,
      help: "Hoeveel tijd één klik op Verlengen toevoegt.",
    }),
    perspeler: jaNee("PerSpeler", false, {
      help: "Geeft elke speler een eigen beurt en een eigen klok.",
    }),
    modus: keuze(
      "Modus",
      ["Aftellen", "Opbouwen", "Knop", "Bom", "Veiling"],
      "Aftellen",
      {
        help: "Kies een gewone klok, een opbouwklok, een drukknop, een tikkende bom of een veilingklok.",
      },
    ),
    bommin: duur("BomMin", {
      default: 30000,
      help: "De kortste looptijd die een bom kan krijgen.",
    }),
    bommax: duur("BomMax", {
      default: 120000,
      help: "De langste looptijd die een bom kan krijgen.",
    }),
    bodstap: getal("BodStap", {
      default: 50,
      min: 0,
      help: "Hoeveel elk bod bij de veilingklok stijgt.",
    }),
    synchroniseer: jaNee("Synchroniseer", false, {
      help: "Houdt de klok gelijk op alle verbonden apparaten.",
    }),
    verborgen: jaNee("Verborgen", false, {
      help: "Verbergt de klok voor spelers tot de spelleider hem toont.",
    }),
    tijdalsgeld: jaNee("TijdAlsGeld", false, {
      help: "Rekent de tijd die overblijft om naar geld in de pot.",
    }),
    straf: duur("Straf", {
      default: 0,
      help: "Tijd die van de klok afgaat bij een fout antwoord.",
    }),
  },
  records: {},
};

export const test: ToolSchema = {
  sleutels: {
    naam: tekst("Naam", { help: "De naam van deze test, bijvoorbeeld Test 1." }),
    modus: keuze("Modus", ["Live", "Los", "Gedeeld"], "Live", {
      help: "Live speelt iedereen samen. Los werkt zonder verbinding. Gedeeld laat spelers zelf antwoorden.",
    }),
    punten: getal("Punten", {
      default: 1,
      min: 0,
      help: "Punten per goede vraag als een vraag geen eigen punten heeft.",
    }),
    straf: getal("Straf", {
      default: 0,
      min: 0,
      help: "Punten die van de score afgaan bij een fout antwoord.",
    }),
    winst: keuze(
      "Winst",
      ["MeesteGoed", "Snelste", "SnelsteTijd", "MinsteFouten", "HoogsteScore"],
      "MeesteGoed",
      {
        help: "Hoe je de winnaar kiest. Bij een gelijke stand verliest altijd de langzaamste speler.",
      },
    ),
    troeven: lijst("Troeven", {
      help: "Welke troeven spelers mogen gebruiken, gescheiden door een pijp, bijvoorbeeld Joker | Tijd.",
    }),
    troefperspeler: getal("Troef per speler", {
      default: 1,
      min: 0,
      help: "Hoeveel troeven elke speler aan het begin krijgt.",
    }),
    jokerpunten: getal("Jokerpunten", {
      default: 1,
      min: 0,
      help: "Hoeveel punten een ingezette joker oplevert.",
    }),
    troeftijd: duur("Troef tijd", {
      default: 30000,
      help: "Hoeveel extra tijd een Tijd-troef geeft.",
    }),
    maximaletijd: duur("Maximale tijd", {
      help: "De maximale tijd voor de hele test. Leeg betekent geen limiet.",
    }),
    onthul: keuze(
      "Onthul",
      ["Nooit", "NaElkeVraag", "AanHetEind"],
      "AanHetEind",
      {
        help: "Wanneer spelers zien of een antwoord goed was.",
      },
    ),
    feedback: jaNee("Feedback", false, {
      help: "Laat na elke vraag zien welk antwoord goed was.",
    }),
    terug: jaNee("Terug", true, {
      help: "Laat spelers terug naar een eerdere vraag.",
    }),
    schudantwoorden: jaNee("Schud antwoorden", false, {
      help: "Zet de antwoorden in willekeurige volgorde.",
    }),
  },
  records: {
    vraag: record("Vraag", "Vraag", {
      antwoorden: lijst("Antwoorden", {
        help: "De keuzes, gescheiden door een pijp.",
      }),
      correct: tekst("Correct", {
        help: "Het juiste antwoord. Meerdere goede antwoorden mogen, gescheiden door een pijp.",
      }),
      accepteer: lijst("Accepteer", {
        help: "Extra antwoorden die ook goed zijn, bijvoorbeeld kleine spelfouten.",
      }),
      type: keuze(
        "Type",
        ["Meerkeuze", "Open", "Tekst", "Getal", "JaNee", "WaarNee"],
        "Meerkeuze",
        {
          help: "Meerkeuze toont knoppen. Open en Tekst vragen om typen. Getal vergelijkt een getal.",
        },
      ),
      uitleg: blok("Uitleg", {
        help: "De uitleg die na het antwoord verschijnt.",
      }),
      punten: getal("Punten", {
        min: 0,
        help: "Punten voor deze vraag. Leeg gebruikt de standaard van de test.",
      }),
      marge: getal("Marge", {
        default: 0,
        min: 0,
        help: "Hoeveel een getal mag afwijken om nog goed te zijn.",
      }),
    }),
  },
};

export const schermen: ToolSchema = {
  sleutels: {
    naam: tekst("Naam", { help: "De naam van deze schermenreeks." }),
    volgorde: lijst("Volgorde", {
      help: "De namen van de schermen in deze volgorde, gescheiden door een pijp.",
    }),
    automatisch: jaNee("Automatisch", false, {
      help: "Laat de reeks vanzelf starten.",
    }),
    loop: jaNee("Loop", false, {
      help: "Begin na het laatste scherm weer bij het eerste.",
    }),
    automatischdoor: jaNee("Automatisch door", false, {
      help: "Ga na de ingestelde tijd vanzelf naar het volgende scherm.",
    }),
    tijdvertraging: duur("Tijd vertraging", {
      help: "Hoe lang een scherm wacht voordat het verschijnt.",
    }),
    tijdzichtbaar: duur("Tijd zichtbaar", {
      default: 8000,
      help: "Hoe lang elk scherm zichtbaar blijft voordat het doorgaat.",
    }),
    overgang: keuze("Overgang", ["Hard", "Zacht", "Zwart"], "Zacht", {
      help: "Hoe het ene scherm overgaat in het andere.",
    }),
    thema: tekst("Thema", {
      help: "Een thema voor deze reeks. Leeg gebruikt het thema van het pakket.",
    }),
  },
  records: {
    scherm: record("Scherm", "Scherm", {
      soort: keuze(
        "Soort",
        ["Kleur", "Tekst", "Beeld", "Timer", "Testuitslag", "Executie", "Vrij"],
        "Tekst",
        {
          help: "Wat dit scherm toont: een kleur, tekst, een beeld, een klok of een uitslag.",
        },
      ),
      kleur: kleur("Kleur", {
        help: "De achtergrondkleur van dit scherm.",
      }),
      boodschap: blok("Boodschap", {
        help: "De tekst die groot op het scherm komt.",
      }),
      beeld: tekst("Beeld", {
        help: "Een pad naar een afbeelding in het pakket, bijvoorbeeld media/foto/muur.webp.",
      }),
      alt: tekst("Alt", {
        help: "Korte beschrijving van het beeld voor wie het niet ziet.",
      }),
      geluid: keuze("Geluid", [
        "Spanning",
        "Goed",
        "Fout",
        "Alarm",
        "Gong",
        "Applaus",
      ], undefined, {
        help: "Een geluid dat samen met dit scherm klinkt.",
      }),
      tijdvertraging: duur("Tijd vertraging", {
        help: "Hoe lang dit scherm wacht voordat het verschijnt.",
      }),
      tijdzichtbaar: duur("Tijd zichtbaar", {
        help: "Hoe lang dit scherm blijft staan.",
      }),
      overgang: keuze("Overgang", ["Hard", "Zacht", "Zwart"], undefined, {
        help: "Hoe dit scherm in beeld komt.",
      }),
      notitie: tekst("Notitie", {
        help: "Alleen voor de presentator, nooit op het scherm.",
      }),
    }),
  },
};

export const executie: ToolSchema = {
  sleutels: {
    naam: tekst("Naam", { help: "De naam van deze executie." }),
    weergave: keuze(
      "Weergave",
      ["Projector", "EigenScherm", "Handmatig"],
      "Projector",
      {
        help: "Projector toont alles groot. EigenScherm houdt de uitslag op het spelleiderscherm.",
      },
    ),
    timing: keuze("Timing", ["Handmatig", "Automatisch"], "Handmatig", {
      help: "Handmatig klikt de spelleider verder. Automatisch speelt de ceremonie zichzelf af.",
    }),
    afvallers: getal("Afvallers", {
      default: 1,
      min: 0,
      help: "Hoeveel spelers er deze ronde afvallen.",
    }),
    molregel: jaNee("Molregel", true, {
      help: "Laat de mol altijd doorlopen, ook met de laagste score.",
    }),
    volgorde: keuze(
      "Volgorde",
      ["Ranglijst", "Willekeurig", "Handmatig"],
      "Ranglijst",
      {
        help: "Hoe de kandidaten één voor één langskomen.",
      },
    ),
    onthulmol: keuze(
      "Onthul mol",
      ["AanHetEind", "Nooit", "Direct"],
      "AanHetEind",
      {
        help: "Wanneer de naam van de mol te zien is. AanHetEind hoort bij de finale.",
      },
    ),
    tijdperspeler: duur("Tijd per speler", {
      default: 3000,
      help: "Hoe lang elke kandidaat in beeld blijft.",
    }),
    tijdonthulling: duur("Tijd onthulling", {
      default: 2000,
      help: "Hoe lang de onthulling van de afvaller duurt.",
    }),
    geluid: jaNee("Geluid", true, {
      help: "Laat spanning en uitslag horen.",
    }),
    bron: keuze("Bron", ["Test", "Handmatig"], "Test", {
      help: "Test gebruikt de uitslag van de test. Handmatig vul je de volgorde zelf in.",
    }),
    tiebreak: keuze(
      "TieBreak",
      ["Spelleider", "Snelste", "MinsteFouten"],
      "Spelleider",
      {
        help: "Hoe je een gelijke stand oplost. Snelste kiest de speler die het snelst klaar was.",
      },
    ),
    vrijstelling: keuze(
      "Vrijstelling",
      ["Geen", "Groen", "Zwart", "Groep"],
      "Geen",
      {
        help: "Welke vrijstelling iemand kan inzetten voordat de uitslag komt.",
      },
    ),
    comeback: jaNee("Comeback", false, {
      help: "Laat een afgevallen speler terugkomen.",
    }),
    finale: jaNee("Finale", false, {
      help: "Zet aan als dit de laatste executie is.",
    }),
    jury: keuze("Jury", ["Nee", "Afgevallen", "TienMollen"], "Nee", {
      help: "Laat de jury meestemmen over de uitslag.",
    }),
    molbrief: jaNee("Molbrief", false, {
      help: "Toon na de uitslag een brief van de mol.",
    }),
  },
  records: {},
};

export const code: ToolSchema = {
  sleutels: {
    naam: tekst("Naam", { help: "De naam van dit slot, bijvoorbeeld Kluis." }),
    volgorde: lijst("Volgorde", {
      help: "De sloten achter elkaar, gescheiden door een pijp. Leeg betekent de bestandsvolgorde.",
    }),
    mastercode: tekst("Mastercode", {
      help: "Noodcode voor de spelleider. Opent elk slot en staat in het log.",
    }),
    geluid: jaNee("Geluid", true, {
      help: "Laat een geluid horen bij goed en fout.",
    }),
    thema: tekst("Thema", {
      help: "Aanbeveling voor de hele app, geen lokaal thema.",
    }),
    afsluiten: keuze(
      "Afsluiten",
      ["Automatisch", "Handmatig"],
      "Automatisch",
      {
        help: "Automatisch gaat naar het volgende slot. Handmatig wacht op de spelleider.",
      },
    ),
  },
  records: {
    slot: record("Slot", "Slot", {
      kop: tekst("Kop", {
        default: "Code",
        help: "De titel boven het invoerveld.",
      }),
      tekst: blok("Tekst", {
        help: "De uitleg of opdracht die spelers bij dit slot zien.",
      }),
      type: keuze("Type", ["Tekst", "Getal"], "Tekst", {
        help: "Tekst accepteert letters. Getal accepteert alleen cijfers.",
      }),
      code: tekst("Code", {
        verplicht: true,
        help: "Het juiste antwoord. Meerdere velden scheid je met een pijp.",
      }),
      velden: getal("Velden", {
        default: 1,
        min: 1,
        help: "Hoeveel invoervelden dit slot heeft.",
      }),
      labels: lijst("Labels", {
        help: "Het label boven elk veld, gescheiden door een pijp.",
      }),
      placeholders: lijst("Placeholders", {
        help: "De grijze voorbeeldtekst in elk veld, gescheiden door een pijp.",
      }),
      opmerkingen: lijst("Opmerkingen", {
        help: "Een korte hint onder elk veld, gescheiden door een pijp.",
      }),
      samenvoegen: jaNee("Samenvoegen", false, {
        help: "Plakt alle velden aan elkaar tot één code.",
      }),
      scheidingsteken: tekst("Scheidingsteken", {
        help: "Wat er tussen de velden komt als je ze samenvoegt, bijvoorbeeld een streepje.",
      }),
      pogingen: getal("Pogingen", {
        default: 0,
        min: 0,
        help: "Hoeveel pogingen spelers krijgen. Nul betekent onbeperkt.",
      }),
      hint: tekst("Hint", {
        help: "Een hint die verschijnt na een aantal pogingen.",
      }),
      hintna: getal("HintNa", {
        default: 1,
        min: 1,
        help: "Na hoeveel foute pogingen de hint verschijnt.",
      }),
      toonlengte: jaNee("ToonLengte", false, {
        help: "Laat zien hoeveel tekens de code heeft.",
      }),
      feedbackgoed: tekst("FeedbackGoed", {
        default: "Goed!",
        help: "De tekst die verschijnt bij een juiste code.",
      }),
      feedbackfout: tekst("FeedbackFout", {
        default: "Niet juist. Probeer opnieuw.",
        help: "De tekst die verschijnt bij een foute code.",
      }),
      vrijgave: tekst("Vrijgave", {
        default: "Gefeliciteerd!",
        help: "De tekst die verschijnt als het slot opengaat.",
      }),
      volgende: tekst("Volgende", {
        help: "De naam van het volgende slot. Leeg betekent het volgende in de lijst.",
      }),
      geluid: keuze("Geluid", ["Goed", "Fout", "Alarm", "Geen"], undefined, {
        help: "Het geluid bij een goed of fout antwoord.",
      }),
      stoptimer: tekst("StopTimer", {
        help: "De naam van de timer die stopt als dit slot opengaat.",
      }),
      scherm: tekst("Scherm", {
        help: "Het scherm dat verschijnt als dit slot opengaat.",
      }),
      knop: tekst("Knop", {
        default: "Verstuur",
        help: "De tekst op de knop waarmee spelers de code versturen.",
      }),
      einde: tekst("Einde", {
        default: "Gefaald. Je pogingen zijn op.",
        help: "De tekst die verschijnt als alle pogingen op zijn.",
      }),
      leestekens: jaNee("Leestekens", false, {
        help: "Laat leestekens in het antwoord meewegen.",
      }),
      spaties: keuze("Spaties", ["Negeren", "Behouden"], "Negeren", {
        help: "Negeren maakt spaties in het antwoord onbelangrijk.",
      }),
    }),
  },
};
