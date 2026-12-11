import { expect, type Page } from "@playwright/test";
import type { WidmSessieBestand } from "../../src/core/formaten/sessie";
import { maakGroepenState, wijsSpelerToe } from "../../src/core/groepen";
import { VOORBEELD_WIDM } from "../../src/core/widm/voorbeeld";

export const KAMER = "4F7K2M";
export const SESSIE_ID = "e2e-sessie";

/** Open een ingeklapt paneel op naam. */
export async function openPaneel(page: Page, naam: string): Promise<void> {
  const paneel = page.getByRole("region", { name: naam });
  const knop = paneel.locator(".paneel-inklap");
  if ((await knop.getAttribute("aria-expanded")) !== "true") {
    await knop.click();
  }
  await expect(knop).toHaveAttribute("aria-expanded", "true");
}

/** Een pakket met acht scènes, zoals de acceptatie van M07 vraagt. */
export const SCHERMEN_WIDM = `# Pakket
Naam => Schermavond
Thema => basis

# Spelers
## Tiamo
## Noor

# Mol
## Noor

# Opdrachten
## De avond
### Schermen
Naam => Avondscherm
Volgorde => welkom | opdracht | tussen | timer | uitslag | executie | einde | pauze
Automatisch => Nee
Loop => Nee
TijdVertraging => 0s
TijdZichtbaar => 8s
Overgang => Zacht

#### welkom
Soort => Tekst
Boodschap => Welkom bij de avond.
Geluid => Gong
Notitie => Groeten doen en de deur dicht.

#### opdracht
Soort => Tekst
Boodschap => De opdracht begint bij het bord.

#### tussen
Soort => Tekst
Boodschap => Even ademhalen.

#### timer
Soort => Timer
Boodschap => Nog tien minuten.

#### uitslag
Soort => Testuitslag

#### executie
Soort => Executie

#### einde
Soort => Vrij
Boodschap => Tot de volgende keer.

#### pauze
Soort => Kleur
Kleur => #000000
Boodschap => Even pauze.
`;

/** Een pakket met een executie zonder test, zodat de spelleider kiest. */
export const EXECUTIE_WIDM = `# Pakket
Naam => Executieavond
Thema => basis

# Spelers
## Tiamo
## Noor
## Bram
## Raf

# Mol
## Noor

# Opdrachten
## De avond
### Executie
Naam => De executie
Weergave => Projector
Timing => Handmatig
Afvallers => 1
MolRegel => Ja
Volgorde => Ranglijst
OnthulMol => AanHetEind
TijdPerSpeler => 2s
TijdOnthulling => 1s
Geluid => Ja
Bron => Handmatig
TieBreak => Spelleider
Vrijstelling => Geen
Comeback => Nee
Finale => Nee
Jury => Nee
Molbrief => Nee
`;

/** Een pakket met een timer van twee minuten en twee fasen. */
export const TIMER_WIDM = `# Pakket
Naam => Timeravond
Thema => basis

# Spelers
## Tiamo
## Noor
## Bram

# Mol
## Noor

# Opdrachten
## De avond
### Timer
Naam => hoofdklok
Duur => 2m
Aftellen => Ja
Interactief => Stop
Alarm => Ja
Waarschuwing => 30s
Fases => 1m | 1m
FaseNamen => Start | Slot
Start => Handmatig
Geluid => Nee
Weergave => Groot
Verlengen => 1m
PerSpeler => Nee
Modus => Aftellen
BomMin => 30s
BomMax => 2m
BodStap => 50
Synchroniseer => Nee
Verborgen => Nee
TijdAlsGeld => Nee
Straf => 10s
`;

/** Een pakket met een tijdelijke chat en een maximum van drie berichten. */
export const PORTOFOON_WIDM = `# Pakket
Naam => Chatavond
Thema => basis

# Spelers
## Tiamo
## Noor
## Bram

# Mol
## Noor

# Opdrachten
## De avond
### Portofoon
Naam => Kanaal Noord
Kanaal => pq-widm-e2e-noord
Anoniem => Nee
MaximaleBerichten => 3
Geschiedenis => 5
Moderatie => Ja
Snelheid => 20
`;

/** Een sessie met de portofoon en drie proefspelers, elk in een eigen groep. */
export async function seedGroepenPortofoonSessie(page: Page): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Chatavond";
  sessie.spelers = [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }];
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Chatavond",
    tekst: PORTOFOON_WIDM,
    thema: "basis",
  };
  let groepen = maakGroepenState(2, KAMER);
  groepen = wijsSpelerToe(groepen, "Tiamo", "groep-1").state;
  groepen = wijsSpelerToe(groepen, "Noor", "groep-2").state;
  sessie.extra = { ...sessie.extra, groepen: { versie: 1, state: groepen } };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een sessie met de portofoon en drie proefspelers. */
export async function seedPortofoonSessie(page: Page): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Chatavond";
  sessie.spelers = [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }];
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Chatavond",
    tekst: PORTOFOON_WIDM,
    thema: "basis",
  };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een pakket met twee codesloten, een hint en een mastercode. */
export const CODE_WIDM = `# Pakket
Naam => Codeavond
Thema => basis

# Spelers
## Tiamo
## Noor

# Mol
## Noor

# Opdrachten
## De avond
### Code
Naam => De kluis
Volgorde => hek | kluis
Mastercode => 0000
Geluid => Nee
Afsluiten => Handmatig

#### Slot: hek
Kop => Het hek
Tekst => Voer de code van het hek in.
Type => Getal
Code => 4711
Pogingen => 3
Hint => Kijk op het bord.
HintNa => 2
ToonLengte => Ja
Vrijgave => Het hek zwaait open.
Volgende => kluis

#### Slot: kluis
Kop => De kluis
Velden => 3
Labels => Jaartal | Naam | Stad
Code => 1932 | Noor | Amsterdam
Pogingen => 0
`;

/** Een sessie met de code en twee proefspelers. */
export async function seedCodeSessie(
  page: Page,
  tekst: string = CODE_WIDM,
): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Codeavond";
  sessie.spelers = [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }];
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Codeavond",
    tekst,
    thema: "basis",
  };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een sessie met de timer en drie proefspelers. */
export async function seedTimerSessie(
  page: Page,
  tekst: string = TIMER_WIDM,
): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Timeravond";
  sessie.spelers = [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }];
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Timeravond",
    tekst,
    thema: "basis",
  };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een sessie met de executie en de vier proefspelers. */
export async function seedExecutieSessie(
  page: Page,
  tekst: string = EXECUTIE_WIDM,
  overschrijf = false,
): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Executieavond";
  sessie.spelers = [
    { naam: "Tiamo" },
    { naam: "Noor" },
    { naam: "Bram" },
    { naam: "Raf" },
  ];
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Executieavond",
    tekst,
    thema: "basis",
  };
  // Alleen de eerste keer zaaien, zodat een herlaad de bewaarde stand houdt.
  // Een test die al een andere sessie zaaide, kan met `overschrijf` toch
  // deze sessie als actieve sessie klaarzetten.
  await page.addInitScript(
    ({ data, overschrijf }) => {
      if (!overschrijf && localStorage.getItem("pqwidm:v1:sessies")) return;
      localStorage.setItem(
        "pqwidm:v1:sessies",
        JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
      );
    },
    { data: sessie, overschrijf },
  );
  await seedAlleenLokaal(page);
}

/** Een sessie met het schermenpakket en een vaste kamercode. */
export async function seedSchermenSessie(page: Page): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Schermavond";
  sessie.pakket = {
    naam: "Schermavond",
    tekst: SCHERMEN_WIDM,
    thema: "basis",
  };
  // Alleen de eerste keer zaaien, zodat een herlaad de bewaarde stand houdt.
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een kleine, geldige sessie met vier namen en een vaste kamercode. */
export function proefSessie(): WidmSessieBestand {
  const nu = "2026-12-06T19:00:00.000Z";
  return {
    formaat: "widm-sessie",
    versie: 1,
    id: SESSIE_ID,
    naam: "De Testavond",
    status: "actief",
    aangemaakt: nu,
    bijgewerkt: nu,
    appVersie: "0.1.0",
    pakket: {
      naam: "Testpakket",
      tekst: "# Testpakket\nNaam => Testpakket\n",
      thema: "basis",
    },
    spelers: [
      { naam: "Tiamo" },
      { naam: "Noor" },
      { naam: "Bram" },
      { naam: "Jada" },
    ],
    mol: "Noor",
    thema: "basis",
    pot: 0,
    kamer: KAMER,
    resultaten: [],
    log: [],
    extra: {},
  };
}

/**
 * Zet de proefsessie in localStorage voordat de app start. De kamer werkt
 * alleen lokaal, zodat de test niet van het internet afhankelijk is.
 */
export async function seedSessie(page: Page): Promise<void> {
  const sessie = proefSessie();
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

export async function seedAlleenLokaal(page: Page): Promise<void> {
  await page.addInitScript(() => {
    // Alleen de eerste keer zaaien. Een herlaad mag een keuze van de gebruiker,
    // zoals de taal, niet terugzetten.
    const bestaand = localStorage.getItem("pqwidm:v1:instellingen");
    if (bestaand) return;
    localStorage.setItem(
      "pqwidm:v1:instellingen",
      JSON.stringify({
        groteTekst: false,
        beweging: "systeem",
        geluid: false,
        volume: 0.7,
        wakeLock: false,
        projectorVeilig: false,
        alleenLokaal: true,
        taal: "nl",
      }),
    );
  });
}

/** Een sessie met de volledige demo-test, voor de testavond-flow. */
export async function seedTestSessie(
  page: Page,
  modus: "live" | "los" | "gedeeld" = "live",
  langeNaam = false,
): Promise<void> {
  const sessie = proefSessie();
  if (langeNaam) {
    sessie.spelers.push({
      naam: "EenHeleLangeSpelersnaamZonderEnkeleSpatieOfStreep",
    });
  }
  sessie.pakket = {
    naam: "Demo",
    tekst:
      modus === "los"
        ? VOORBEELD_WIDM.replace("Modus => Live", "Modus => Los")
        : modus === "gedeeld"
          ? VOORBEELD_WIDM.replace("Modus => Live", "Modus => Gedeeld")
          : VOORBEELD_WIDM,
    thema: "basis",
  };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een onthulde test met een gekozen afvaller, klaar voor de executie. */
export async function seedTestExecutieSessie(
  page: Page,
  afvaller = "Bram",
): Promise<void> {
  const sessie = proefSessie();
  sessie.pakket = {
    naam: "Demo",
    tekst: MOL_PANEEL_WIDM,
    thema: "basis",
  };
  sessie.extra.test = {
    versie: 1,
    id: "test-1",
    toolId: "test",
    toolNaam: "Test",
    naam: "De test",
    status: "onthuld",
    gestartOp: "2026-12-06T19:00:00.000Z",
    onthuldOp: "2026-12-06T19:30:00.000Z",
    afvaller,
    executie: true,
    antwoorden: {},
  };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een molpakket met een hint, een geheim en een molpostlimiet. */
export const MOL_WIDM = `# Pakket
Naam => Geheimenavond
Thema => basis

# Spelers
## Tiamo
## Noor
## Bram

# Mol
## Noor

# Opdrachten
## De avond
### Mol
Naam => Geheimen
Rolcheck => Ja
Molpost => Ja
Hints => Ja
Hulpmiddelen => Ja
Codes => 1
MolpostLimiet => 2

#### Hint: De kluis
Hint => De kluis begint met 19.
Voor => Noor
Na => 2s
Kosten => 0
Onthul => Automatisch

#### Geheim: De klok
Geheim => De klok
Voor => Noor
Tekst => Zorg dat de timer een minuut te vroeg stopt.
Beloning => Een joker
Straf => Niets
Onthul => Handmatig
`;

/** Een molpakket met twee opdrachten, een betaalde hint, een test en een executie. */
export const MOL_PANEEL_WIDM = `# Pakket
Naam => Paneelavond
Thema => basis

# Spelers
## Tiamo
## Noor
## Bram

# Mol
## Noor

# Opdrachten
## De avond
### Mol
Naam => Geheimen
Rolcheck => Ja
Molpost => Ja
Hints => Ja
Hulpmiddelen => Ja
Codes => 1
MolpostLimiet => 2

#### Hint: gratis
Hint => De kluis begint met 19.
Voor => Noor
Na => 2s
Kosten => 0
Onthul => Automatisch

#### Hint: betaald
Hint => De sleutel hangt achter de deur.
Voor => Noor
Na => 0s
Kosten => 1
Onthul => Handmatig

#### Geheim: klok
Geheim => De klok
Voor => Noor
Tekst => Zorg dat de timer een minuut te vroeg stopt.
Beloning => 1 joker
Straf => Geen
Onthul => Handmatig

### Test
Naam => De test
Modus => Live
Punten => 1
Straf => 0
Winst => MeesteGoed
Troeven => Joker
TroefPerSpeler => 1
JokerPunten => 1
Onthul => AanHetEind
Feedback => Nee
Terug => Nee

#### Wie is de mol?
Antwoorden => Tiamo | Noor | Bram
Correct => Noor

### Executie
Naam => De executie
Weergave => Projector
Timing => Handmatig
Afvallers => 1
MolRegel => Ja
Volgorde => Ranglijst
OnthulMol => AanHetEind
TijdPerSpeler => 2s
TijdOnthulling => 1s
Geluid => Nee
Bron => Handmatig
TieBreak => Spelleider
Vrijstelling => Groen
Comeback => Nee
Finale => Nee
Jury => Nee
Molbrief => Nee

## De kluis
### Timer
Naam => kluisklok
Duur => 5m
`;

/** Een sessie voor de M13-paneelbediening, met test en executie. */
export async function seedMolPaneelSessie(
  page: Page,
  tekst: string = MOL_PANEEL_WIDM,
): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Paneelavond";
  sessie.spelers = [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }];
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Paneelavond",
    tekst,
    thema: "basis",
  };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een sessie met de mol, een hint en een geheim voor Noor. */
export async function seedMolSessie(page: Page): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Geheimenavond";
  sessie.spelers = [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }];
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Geheimenavond",
    tekst: MOL_WIDM,
    thema: "basis",
  };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een controlekamer met drie kanalen: camera, scherm en een bord. */
export const HOOFDKWARTIER_WIDM = `# Pakket
Naam => Controleavond
Thema => basis

# Spelers
## Tiamo
## Noor
## Bram

# Mol
## Noor

# Opdrachten
## De avond
### Hoofdkwartier
Naam => Controlekamer
Video => Ja
Audio => Ja
Opnemen => Ja
Kwaliteit => 480p
Fps => 15
Kanalen => 4
Chat => Ja
Notities => Ja
ZelfKiezen => Ja
Opslag => Ja
Raster => Ja
MaxTekens => 500
Geschiedenis => 0
MaxOpnames => 0
Welkom => Zet je telefoon neer.
Volgorde => Laserparcours | Keuken | Organisatie

#### Kanaal: Laserparcours
Bron => Camera
Camera => Ja
Audio => Ja
Chat => Ja
Notitie => Blijf achter de lijn.
Status => Bezig | Klaar | Hulp nodig
Spelers => Tiamo | Noor
Opnemen => Ja
Kleur => #e4572e
Apparaten => 0

#### Kanaal: Keuken
Bron => Scherm
Camera => Ja
Audio => Nee
Chat => Ja
Notitie => De sleutel ligt in de lade.
Status => Bezig | Klaar
Opnemen => Ja
Apparaten => 2

#### Kanaal: Organisatie
Bron => Camera
Camera => Nee
Audio => Nee
Chat => Ja
Notitie => Planning staat op tafel.
Status => Loopt | Klaar
Opnemen => Nee
`;

/** Een sessie met het hoofdkwartier en drie proefspelers. */
export async function seedHoofdkwartierSessie(page: Page): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Controleavond";
  sessie.spelers = [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }];
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Controleavond",
    tekst: HOOFDKWARTIER_WIDM,
    thema: "basis",
  };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een avond met drie opdrachten en een spelleiderblok in de laatste. */
export const SPELLEIDER_WIDM = `# Pakket
Naam => Regieavond
Thema => basis

# Spelers
## Tiamo
## Noor
## Bram

# Mol
## Noor

# Opdrachten
## Opening
### Timer
Naam => opening
Duur => 5m

## Het gemeentehuis
### Code
Naam => De kluis
Volgorde => deur

#### Slot: deur
Kop => De deur
Tekst => Voer de code in.
Code => 1234
Pogingen => 3

## De test
### Test
Naam => De test
Modus => Live
Punten => 1
Straf => 0
Winst => MeesteGoed
TroefPerSpeler => 0
Onthul => AanHetEind
Feedback => Nee
Terug => Nee

#### Wie is de mol?
Antwoorden => Tiamo | Noor | Bram
Correct => Noor

### Spelleider
Naam => Regie
PotDoel => 1000
PotStap => 100
Geluid => Ja
Noodknop => Bevestigen
Draaiboek => Opening | Het gemeentehuis | De test
`;

/** Een pakket met jokers, koffers, een veiling en de jury. */
export const SPELLEN_WIDM = `# Pakket
Naam => Spellenavond
Thema => basis

# Spelers
## Tiamo
## Noor
## Bram

# Mol
## Noor

# Opdrachten
## De avond
### Spellen
Naam => Spellen
Kas => groep
PotDoel => 5000
Jokers => Ja
Vrijstellingen => Groen | Zwart | Groep
Pasvragen => Ja
Verdubbelaars => Ja
Veiling => Ja
Koffers => Ja
Bommen => Ja
Dilemmas => Ja
Jury => Afgevallen
Finale => Ja

#### Joker: eerste joker
Aantal => 1
Waarde => 1 punt
Verhandelbaar => Ja

#### Koffer: koffer 1
Bedrag => 500
Open => Nee

#### Veiling: kavel 1
Kavel => Joker
Startbod => 100
Stap => 50
Gesloten => Nee

### Executie
Naam => De executie
Weergave => Projector
Timing => Handmatig
Afvallers => 1
MolRegel => Ja
Volgorde => Ranglijst
OnthulMol => AanHetEind
TijdPerSpeler => 2s
TijdOnthulling => 1s
Geluid => Nee
Bron => Handmatig
TieBreak => Spelleider
Vrijstelling => Groen
Comeback => Nee
Finale => Nee
Jury => Nee
Molbrief => Nee
`;

/** Een pakket met alleen de kas, zodat elk systeem uit staat. */
export const SPELLEN_MINIMAAL_WIDM = `# Pakket
Naam => Stille kas
Thema => basis

# Spelers
## Tiamo
## Noor

# Mol
## Noor

# Opdrachten
## De avond
### Spellen
Kas => groep
`;

/** Een pakket met alle zeven M21-opdrachtvormen naast elkaar. */
export const M21_WIDM = `# Pakket
Naam => Opdrachtenavond
Thema => basis

# Spelers
## Tiamo
## Noor
## Bram

# Mol
## Noor

# Opdrachten
## De opdracht
### Speurtocht
Naam => Zoektocht
Volgorde => finish
Modus => Code

#### Checkpoint: finish
Code => 0000
Tekst => Terug bij de spelleider.
Foto => Ja

### Foto
Naam => Foto
Beoordeling => Beide
MaxInzendingen => 3

#### Opdracht: de deur
Tekst => Maak een foto van de deur.
Punten => 2

#### Opdracht: de gang
Tekst => Maak een foto van de gang.
Punten => 1
Voor => Bram

### Video
Naam => Video
MaxDuur => 1s

#### Opdracht: de gang
Tekst => Film de gang.

### Hints
Naam => Hints

#### Hint: de deur
Tekst => Kijk achter de deur.
Prijs => 100
Betaal => Geld

### Molboekje
Naam => Molboekje
Finale => Ja

#### Ronde: ronde 1
Vraag => Wie verdenk je?

### Knop
Naam => Knop
Onthul => Nooit
Toetsen => 1 | 2 | 3

### Biecht
Naam => Biecht
Liegen => Ja
Kosten => 2
Betaal => Punten
Hint => De mol liegt.

#### Vraag: de sleutel
Vraag => Ligt de sleutel in de kast?
`;

/** Hetzelfde M21-pakket, maar met een vaste hostcode uit het pakket. */
export const M21_HOSTCODE_WIDM = M21_WIDM.replace(
  "Naam => Opdrachtenavond",
  "Naam => Opdrachtenavond\nHostcode => 4321",
);

/** Een sessie met alle M21-tools en drie proefspelers. */
export async function seedM21Sessie(
  page: Page,
  pakketTekst: string = M21_WIDM,
): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Opdrachtenavond";
  sessie.spelers = [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }];
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Opdrachtenavond",
    tekst: pakketTekst,
    thema: "basis",
  };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een pakket met een leader, muziek en twee momenten. */
export const MEDIA_WIDM = `# Pakket
Naam => Media-avond
Thema => basis

# Spelers
## Tiamo
## Noor
## Bram

# Mol
## Noor

# Opdrachten
## De opening
### Media
Naam => De opening
Leader => media/leader.mp4
Muziek => media/intro.mp3
Volume => 70
Ondertitels => media/leader.vtt
Sfeer => donker
Duur => 45s
Automatisch => Nee
Loop => Nee
Doel => Scherm

#### Moment: de brief
Soort => Molbrief
Beeld => media/foto/brief.webp
Alt => Een gesloten envelop
Op => 5s

#### Moment: de uitslag
Soort => RoodGroen
Tekst => De uitslag
Op => 40s
`;

/** Een sessie met de media-tool en drie proefspelers. */
export async function seedMediaSessie(
  page: Page,
  tekst: string = MEDIA_WIDM,
  opties: { foto?: boolean } = {},
): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Media-avond";
  sessie.spelers = [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }];
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Media-avond",
    tekst,
    thema: "basis",
    installatieId: "media-proef",
  };
  if (opties.foto) {
    sessie.extra = {
      ...sessie.extra,
      opdrachten: {
        foto: {
          versie: 1,
          toolId: "foto",
          state: {
            versie: 1,
            toolId: "foto",
            inzendingen: [
              {
                id: "inzending-1",
                opdrachtId: "deur",
                speler: "Tiamo",
                bestandsnaam: "deur.jpg",
                type: "image/png",
                bytes: 68,
                tijd: 1796772984000,
                cijfer: null,
                winnaar: false,
                notitie: "",
              },
            ],
            log: [],
            revisie: 1,
          },
        },
      },
    };
    await page.addInitScript(async () => {
      const png = Uint8Array.from(
        atob(
          "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=",
        ),
        (teken) => teken.charCodeAt(0),
      );
      const open = indexedDB.open("pqwidm-inzendingen:v1", 1);
      open.onupgradeneeded = () => {
        if (!open.result.objectStoreNames.contains("inzendingen")) {
          open.result.createObjectStore("inzendingen", { keyPath: "id" });
        }
      };
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        open.onsuccess = () => resolve(open.result);
        open.onerror = () => reject(open.error);
      });
      const transactie = db.transaction("inzendingen", "readwrite");
      transactie
        .objectStore("inzendingen")
        .put({ id: "inzending-1", blob: new Blob([png], { type: "image/png" }) });
      await new Promise<void>((resolve) => {
        transactie.oncomplete = () => resolve();
      });
    });
  }
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een pakket met een volledig Productie-blok en alle records. */
export const PRODUCTIE_WIDM = `# Pakket
Naam => Productieavond
Thema => basis

# Spelers
## Tiamo
## Noor
## Bram
## Raf

# Mol
## Noor

# Opdrachten
## Het gemeentehuis
Tijd => 20m
Materiaal => 4 enveloppen | 1 kluis
Crew => Tiamo (spelleider) | Noor (camera)
Opzet => >
  Zet de kluis in de hal.
  Test de code.
Reserve => >
  Bij regen gebruiken we de gang.
Checklist => kluis testen | enveloppen vullen
Print => briefgeld | molboekjes
Binnen => Nee

### Productie
Naam => De voorbereiding
Locatie => Buurthuis De Brug
Binnen => Ja
Weer => Droog
Bereikbaarheid => Bus 5, halte kerk
Vergunning => Nee
EHBO => Bram
Verzekering => Ja
Noodplan => >
  Bel 112. Verzamel de groep bij de ingang.
Privacy => Ja
Budget => 150
Leeftijd => 16+
Groep => 40
Teams => 4
Presentatoren => 2
Print => briefgeld | jokers | molboekjes
Checklist => kluis testen | enveloppen vullen
Reserve => >
  Bij regen gebruiken we de gang.

#### Taak: kluis testen
Wie => Bram
Wanneer => 18:00
Status => Open

#### Materiaal: enveloppen
Aantal => 4
Waar => balie
Opdracht => Het gemeentehuis
Status => Open

#### Crew: Tiamo
Rol => Spelleider
Telefoon => 0612345678
Status => Klaar

#### Locatie: Buurthuis De Brug
Adres => Dorpsstraat 1
Binnen => Ja
Parkeren => Ja
OV => Bus 5
Toegankelijk => Ja
Vergunning => Nee
Status => Open

#### Checklist: geluid testen
Klaar => Nee
Wie => Noor

#### Budgetpost: briefgeld
Bedrag => 25
Soort => Kost
Betaald => Nee
Status => Open
`

/** Een sessie met de productietool en vier proefspelers. */
export async function seedProductieSessie(page: Page): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Productieavond";
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Productieavond",
    tekst: PRODUCTIE_WIDM,
    thema: "basis",
  };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een sessie met de spellen en drie proefspelers. */
export async function seedSpellenSessie(
  page: Page,
  tekst: string = SPELLEN_WIDM,
): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Spellenavond";
  sessie.spelers = [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }];
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Spellenavond",
    tekst,
    thema: "basis",
  };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}

/** Een sessie met de spelleider en drie proefspelers. */
export async function seedSpelleiderSessie(page: Page): Promise<void> {
  const sessie = proefSessie();
  sessie.naam = "Regieavond";
  sessie.spelers = [{ naam: "Tiamo" }, { naam: "Noor" }, { naam: "Bram" }];
  sessie.mol = "Noor";
  sessie.pakket = {
    naam: "Regieavond",
    tekst: SPELLEIDER_WIDM,
    thema: "basis",
  };
  await page.addInitScript((data) => {
    if (localStorage.getItem("pqwidm:v1:sessies")) return;
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
}
