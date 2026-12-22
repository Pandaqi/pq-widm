/**
 * De test op het spelleiderscherm, de telefoon van de speler en de projector.
 * Geen puntkomma's en geen em dashes in de teksten.
 */
import { registreerTeksten } from "../../core/i18n";
import type { Bericht } from "../../core/i18n/types";

export const testTeksten = {
  "test.meta": "Test · resultaten",
  "test.titel": "De test",
  "test.csv.rang": "Rang",
  "test.csv.speler": "Speler",
  "test.csv.score": "Score",
  "test.csv.goed": "Goed",
  "test.csv.fout": "Fout",
  "test.csv.leeg": "Leeg",
  "test.csv.tijd": "Tijd",
  "test.csv.troeven": "Troeven",
  "test.intro":
    "Start de test, volg wie klaar is en onthul daarna de uitslag. De antwoorden blijven op de telefoon van de speler tot ze binnen zijn.",
  "test.geenSessie.titel": "Nog geen avond",
  "test.geenSessie.tekst":
    "Start eerst een sessie. Daarna vind je hier de test uit je pakket.",
  "test.geenTest.titel": "Geen test in dit pakket",
  "test.geenTest.tekst":
    "Voeg een Test toe aan een opdracht in je pakket. De test heeft vragen met antwoorden nodig.",
  "test.kies.titel": "Kies een test",
  "test.kies.uitleg":
    "Dit pakket heeft meer dan één test. Kies welke je nu wilt draaien.",
  "test.kies.start": "Start deze test",
  "test.config.vragen": "{aantal} vragen",
  "test.config.vragen.een": "1 vraag",
  "test.config.tijd": "Maximaal {tijd}",
  "test.config.punten": { one: "{aantal} punt per goed antwoord", other: "{aantal} punten per goed antwoord" },
  "test.config.straf": "{aantal} punten aftrek per fout antwoord",
  "test.config.troeven": "{aantal} troeven per speler",
  "test.config.troeven.een": "1 troef per speler",
  "test.config.geenTijd": "Geen tijdslimiet",
  "test.problemen.titel": "Let op",
  "test.problemen.uitleg":
    "De test kan starten, maar deze vragen tellen niet mee of vragen extra aandacht.",
  "test.controle.titel": "Bekijk de vragen en goede antwoorden",
  "test.controle.goed": "Goed antwoord: {antwoord}",
  "test.controle.geen": "geen",
  "test.actief.titel": "Test loopt",
  "test.actief.uitleg":
    "Spelers beantwoorden de vragen op hun eigen apparaat. Jij ziet alleen de voortgang.",
  "test.actief.voortgang": "{klaar} van {aantal} spelers klaar",
  "test.actief.vraag": "Vraag {nummer} van {aantal}",
  "test.actief.klaar": "Klaar",
  "test.actief.bezig": "Bezig",
  "test.actief.wacht": "Nog niet begonnen",
  "test.actief.geenSpelers":
    "Er zijn nog geen spelers aangesloten. Open de lobby of laat iedereen joinen.",
  "test.start": "Start de test",
  "test.sluit": "Sluit de test",
  "test.sluit.uitleg":
    "Sluiten maakt de antwoorden definitief. Wie niet klaar is, krijgt lege antwoorden.",
  "test.sluit.bevestig":
    "De test sluiten? Spelers kunnen daarna niets meer aanpassen.",
  "test.onthul": "Onthul de uitslag",
  "test.onthul.uitleg":
    "Nu mogen spelers hun eigen score en de ranglijst zien. De mol blijft geheim.",
  "test.onthul.bevestig":
    "De uitslag onthullen? Dit kan niet meer terug naar de wachtstand.",
  "test.onthuld.klaar":
    "De uitslag staat op de spelers en op het scherm.",
  "test.openSpeler": "Open een speler",
  "test.openGedeeld": "Speel met dit apparaat",
  "test.openScherm": "Open het scherm",
  "test.los.open": "Open losse test",
  "test.los.kopieer": "Kopieer losse link",
  "test.los.gekopieerd": "Losse link gekopieerd.",
  "test.los.kopieerFout": "Kopiëren lukte niet. Open de link en kopieer hem uit de adresbalk.",
  "test.los.uitleg":
    "De losse link werkt zonder kamer. De speler kiest zijn naam, maakt de test en levert het resultaatbestand daarna in.",
  "test.los.startHint":
    "Start de test en deel daarna de losse link. Spelers hebben geen kamer nodig.",
  "test.los.titel": "Losse test",
  "test.los.laden": "De test wordt geladen.",
  "test.los.kiesUitleg":
    "Kies je naam. Je maakt de test zonder kamer. Je antwoorden blijven op dit apparaat.",
  "test.los.eigenNaam": "Je naam",
  "test.los.doorgaan": "Doorgaan",
  "test.los.ongeldig": "Deze link bevat geen geldige test.",
  "test.los.ongeldigTitel": "Deze link werkt niet",
  "test.los.ongeldigUitleg":
    "Vraag de spelleider om een nieuwe losse link. Je kunt ook met een kamercode meedoen.",
  "test.import": "Resultaat inleveren",
  "test.import.uitleg":
    "Een speler zonder verbinding kan een resultaatbestand inleveren. De host rekent het hier meteen door.",
  "test.import.klaar": "Resultaat van {naam} ingelezen.",
  "test.import.fout": "Dit resultaat kon niet worden ingelezen.",
  "test.import.andereTest": "Dit bestand hoort bij een andere test.",
  "test.status.actief": "Bezig",
  "test.status.gesloten": "Gesloten",
  "test.status.onthuld": "Onthuld",
  "test.gesloten.titel": "Test gesloten",
  "test.gesloten.uitleg":
    "De antwoorden staan vast. Controleer de uitslag en onthul hem daarna.",
  "test.uitslag.titel": "Uitslag",
  "test.uitslag.ranglijst": "Ranglijst",
  "test.uitslag.ranglijst.uitleg":
    "Zo staan de spelers ervoor. De mol staat erbij, maar kan niet afvallen.",
  "test.uitslag.rang": "Rang",
  "test.uitslag.speler": "Speler",
  "test.uitslag.score": "Score",
  "test.uitslag.goed": "Goed",
  "test.uitslag.fout": "Fout",
  "test.uitslag.leeg": "Leeg",
  "test.uitslag.tijd": "Tijd",
  "test.uitslag.troeven": "Troeven",
  "test.uitslag.mol": "Mol",
  "test.uitslag.klaar": "Ingediend",
  "test.uitslag.nietKlaar": "Niet klaar",
  "test.uitslag.perVraag": "Per vraag",
  "test.uitslag.perVraag.uitleg":
    "Hoe vaak elke vraag goed ging en welk fout antwoord het vaakst terugkwam.",
  "test.uitslag.balkLabel": "{aantal}% van de spelers had dit goed.",
  "test.uitslag.vraag": "Vraag {nummer}",
  "test.uitslag.percentage": "{aantal}%",
  "test.uitslag.meestFout": "Vaakst fout: {antwoord}",
  "test.uitslag.geenFout": "Geen fout antwoord gekozen.",
  "test.uitslag.leegAantal": "{aantal} leeg",
  "test.uitslag.teltNiet": "Telt niet mee",
  "test.afvaller.titel": "Afvaller",
  "test.afvaller.uitleg":
    "De laagste speler valt af. De mol kan niet afvallen. Bij een gelijke stand kies jij.",
  "test.afvaller.kies": "Kies de afvaller",
  "test.afvaller.geen": "Geen afvaller",
  "test.afvaller.gedeeld": "Gedeelde laatste plaats",
  "test.afvaller.gekozen": "Je keuze staat klaar. Je kunt nog wisselen tot je onthult.",
  "test.afvaller.eerst": "Kies eerst de afvaller.",
  "test.afvaller.molOvergeslagen":
    "De mol stond onderaan. De afvaller schuift één plek op.",
  "test.afvaller.bevestig": "Stuur {naam} naar de executie?",
  "test.executie.titel": "Naar de executie",
  "test.executie.uitleg":
    "De ranglijst, de tijd en de afvaller gaan automatisch mee. Je hoeft niets opnieuw in te stellen.",
  "test.executie.knop": "Start de executie met deze uitslag",
  "test.executie.klaar": "De executie staat op het scherm.",
  "test.executie.opnieuw": "Nieuwe test",
  "test.executie.opnieuw.uitleg":
    "Ruim deze test op en houd de resultaten in de sessie. Daarna kun je een nieuwe test starten.",
  "test.download.csv": "Download CSV",
  "test.download.json": "Download JSON",
  "test.print": "Print de uitslag",
  "test.reset": "Nieuwe test",
  "test.reset.bevestig":
    "Deze test van het scherm halen? De resultaten blijven in de sessie bewaard.",
  "test.log.gestart": "Test \"{naam}\" gestart.",
  "test.log.gesloten": "Test \"{naam}\" gesloten.",
  "test.log.onthuld": "Uitslag van \"{naam}\" onthuld.",
  "test.log.afvaller": "{naam} is de afvaller.",
  "test.log.import": "Resultaat van {naam} voor \"{naamTest}\" ingelezen.",

  "test.speler.meta": "Speler · test",
  "test.speler.titel": "De test",
  "test.speler.intro":
    "Beantwoord de vragen op je eigen tempo. Je kunt terug voordat je inlevert.",
  "test.speler.start": "Begin met de test",
  "test.speler.uitleg":
    "Je krijgt één vraag per scherm. Je antwoord blijft op dit apparaat staan, ook als de verbinding wegvalt.",
  "test.speler.vraag": "Vraag {nummer} van {aantal}",
  "test.speler.vorige": "Vorige",
  "test.speler.volgende": "Volgende",
  "test.speler.inleveren": "Inleveren",
  "test.speler.klaar.titel": "Je antwoorden zijn binnen",
  "test.speler.klaar.tekst":
    "Wacht rustig op de spelleider. Je ziet je score zodra de uitslag komt.",
  "test.speler.klaar.nietVerstuurd":
    "Je antwoorden staan op dit apparaat, maar zijn nog niet bij de spelleider. Ze gaan mee zodra je weer verbonden bent.",
  "test.speler.wachtBevestiging":
    "Verstuurd. We wachten nog heel even op de bevestiging van de spelleider.",
  "test.speler.losKlaar":
    "Klaar. Download je resultaat en geef het bestand aan de spelleider.",
  "test.speler.opgeslagen": "Opgeslagen op dit apparaat.",
  "test.speler.verstuurd": "Doorgestuurd naar de spelleider.",
  "test.speler.nietVerstuurd": "Nog niet verstuurd.",
  "test.speler.opnieuw": "Opnieuw versturen",
  "test.speler.download": "Download mijn resultaat",
  "test.speler.terug": "Terug naar de lobby",
  "test.speler.download.klaar": "Het resultaatbestand staat klaar.",
  "test.speler.wissel": "Volgende speler",
  "test.speler.gedeeld":
    "Gedeeld apparaat. Geef de telefoon na het inleveren aan de volgende speler.",
  "test.speler.gesloten":
    "De spelleider heeft de test gesloten. Je antwoorden zijn bewaard.",
  "test.speler.geenTest": "De spelleider is nog niet begonnen.",
  "test.speler.leeg":
    "Je hebt deze vraag nog niet ingevuld. Weet je het zeker?",
  "test.speler.tochVerder": "Toch verder",
  "test.speler.kiesAntwoord": "Kies een antwoord.",
  "test.speler.typAntwoord": "Typ je antwoord.",
  "test.speler.getal": "Vul een getal in.",
  "test.speler.waar": "Waar",
  "test.speler.nietWaar": "Niet waar",
  "test.speler.joker": "Joker",
  "test.speler.joker.uitleg": "De joker geeft {punten} extra punt.",
  "test.speler.joker.op":
    "Je testjoker kost een joker uit het molgrootboek. Je hebt er geen meer.",
  "test.speler.joker.geen":
    "Deze joker is niet ingezet. Je hebt er geen meer in het molgrootboek.",
  "test.speler.pasvraag": "Pasvraag",
  "test.speler.pasvraag.uitleg":
    "Slaat deze vraag over zonder straf. De pasvraag gaat van je bezit af.",
  "test.speler.verdubbelaar": "Verdubbelaar",
  "test.speler.verdubbelaar.uitleg":
    "Laat een goed antwoord dubbel tellen. De verdubbelaar gaat van je bezit af.",
  "test.speler.inzet": "Inzet",
  "test.speler.inzet.uitleg":
    "Zet {bedrag} in op deze vraag. Goed is dubbel terug, fout kost je inzet.",
  "test.speler.inzet.geen":
    "Je hebt niet genoeg geld voor een inzet op deze vraag.",
  "test.speler.spellen.geen":
    "Deze troef is niet beschikbaar. Je bezit is al gebruikt of je hebt er geen.",
  "test.speler.antwoordweg": "Antwoord weg",
  "test.speler.antwoordweg.uitleg": "Haalt één fout antwoord weg.",
  "test.speler.antwoordweg.alleenMeerkeuze":
    "Deze troef werkt alleen bij meerkeuzevragen.",
  "test.speler.antwoordweg.teWeinig":
    "Deze troef werkt alleen als er nog minstens drie antwoorden open zijn.",
  "test.speler.overslaan": "Overslaan",
  "test.speler.overslaan.uitleg":
    "Slaat deze vraag over. De vraag telt als niet ingevuld.",
  "test.speler.tijd": "Extra tijd",
  "test.speler.timer": "Tijd",
  "test.speler.annuleer": "Annuleer",
  "test.speler.tijd.uitleg": "Je krijgt {seconden} seconden extra.",
  "test.speler.tijd.geenTijd": "Deze test heeft geen tijdslimiet.",
  "test.speler.troefGebruikt": "Troef gebruikt.",
  "test.speler.troefOp": "Troeven op: {aantal} van {totaal}.",
  "test.speler.troevenTitel": "Troeven",
  "test.speler.troevenOver": "Nog {aantal} van {totaal}.",
  "test.speler.hint": "Dit antwoord kan niet goed zijn.",
  "test.speler.resultaat.titel": "Jouw resultaat",
  "test.speler.resultaat.score": "{score} punten",
  "test.speler.resultaat.rang": "Rang {rang} van {aantal}",
  "test.speler.resultaat.goed": "{aantal} goed",
  "test.speler.resultaat.fout": "{aantal} fout",
  "test.speler.resultaat.leeg": "{aantal} niet ingevuld",
  "test.speler.resultaat.tijd": "Tijd {tijd}",
  "test.speler.resultaat.wacht":
    "De spelleider onthult de uitslag nog niet.",
  "test.speler.resultaat.geen": "Je hebt deze test niet ingeleverd.",
  "test.speler.resultaat.feedback": "Uitleg",
  "test.speler.resultaat.goedAntwoord": "Goed",
  "test.speler.resultaat.foutAntwoord": "Fout",
  "test.speler.resultaat.jouwAntwoord": "Jouw antwoord: {antwoord}",
  "test.speler.verlopen": "De tijd is om. Je antwoorden zijn ingeleverd.",
  "test.speler.offline":
    "Geen verbinding. Je kunt gewoon verder. Je antwoorden gaan later mee.",
  "test.speler.losOpgeslagen":
    "Losse modus. Je antwoorden blijven op dit apparaat.",
  "test.speler.opslagfout":
    "Je browser bewaart je antwoorden niet. Laat deze pagina open tot je klaar bent.",
  "test.speler.correct": "Goed",
  "test.speler.onjuist": "Niet goed",
  "test.speler.uitlegKop": "Uitleg",
  "test.speler.score": "Score",

  "test.scherm.titel": "De test",
  "test.scherm.wacht": "Wachten op de spelleider",
  "test.scherm.uitleg":
    "De vragen staan op de telefoons. Dit scherm laat alleen de voortgang zien.",
  "test.scherm.voortgang": "{klaar} van {aantal} spelers klaar",
  "test.scherm.vraag": "Vraag {nummer} van {aantal}",
  "test.scherm.gesloten": "De test is gesloten",
  "test.scherm.onthuld": "De uitslag",
  "test.scherm.afvaller": "Afvaller",
  "test.scherm.ranglijst": "Ranglijst",
  "test.scherm.executie": "Naar de executie",
  "test.scherm.geenAfvaller": "Geen afvaller",
  "test.scherm.mol": "Mol",
  "test.scherm.punten": "{aantal} punten",

  "test.type.meerkeuze": "Meerkeuze",
  "test.type.tekst": "Open vraag",
  "test.type.getal": "Getal",
  "test.type.waarne": "Waar of niet waar",
  "test.winst.meesteGoed": "Meeste goede antwoorden",
  "test.winst.snelste": "Snelste tijd",
  "test.winst.minsteFouten": "Minste fouten",
} as const satisfies Record<string, Bericht>;

registreerTeksten(testTeksten);
