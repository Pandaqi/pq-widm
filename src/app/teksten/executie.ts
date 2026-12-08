/**
 * De executie op het spelleiderscherm, de projector en het eigen scherm van
 * een speler. Geen puntkomma's en geen em dashes in de teksten.
 */
import { registreerTeksten } from "../../core/i18n";
import type { Bericht } from "../../core/i18n/types";

export const executieTeksten = {
  "executie.meta": "Executie · ceremonie",
  "executie.titel": "De executie",
  "executie.intro":
    "Neem de ranglijst over, kies de afvaller en speel de ceremonie. De mol blijft geheim tot jij hem onthult.",
  "executie.geen.titel": "Geen executie in dit pakket",
  "executie.geen.tekst":
    "Voeg een Executie-blok toe aan een opdracht in je pakket. Daarna staat de ceremonie hier klaar.",
  "executie.kies.titel": "Kies je executie",
  "executie.kies.uitleg":
    "Dit pakket heeft meer dan één executie. Kies welke je nu draait.",
  "executie.config.titel": "Zo staat de ceremonie",
  "executie.config.weergave": "Beeld: {waarde}",
  "executie.config.timing": "Tempo: {waarde}",
  "executie.config.afvallers": "Afvallers deze ronde: {aantal}",
  "executie.config.bron": "Uitslag uit: {waarde}",
  "executie.config.vrijstelling": "Vrijstelling: {waarde}",
  "executie.config.molregel": "De mol kan niet afvallen",
  "executie.config.molregel.uit": "De mol kan wel afvallen",
  "executie.config.tijden":
    "Per speler {seconden} seconden, onthulling {onthulling} seconden",
  "executie.weergave.projector": "Projector",
  "executie.weergave.eigenScherm": "Eigen scherm",
  "executie.weergave.handmatig": "Handmatig",
  "executie.timing.handmatig": "Handmatig",
  "executie.timing.automatisch": "Automatisch",
  "executie.bron.test": "de laatste test",
  "executie.bron.handmatig": "jouw keuze",
  "executie.vrijstelling.geen": "geen",
  "executie.vrijstelling.groen": "groen, één speler is veilig",
  "executie.vrijstelling.zwart": "zwart, de eigenaar kiest",
  "executie.vrijstelling.groep": "groep, het winnende team blijft",
  "executie.privacy.projector":
    "De projector laat elke onthulling aan de hele groep zien. Kies Eigen scherm als de uitslag privé moet blijven.",
  "executie.waarschuwing.bron":
    "Er is nog geen onthulde test. De ranglijst valt terug op de volgorde van de spelerslijst. Kies zelf de afvaller.",
  "executie.waarschuwing.minder": "Er zijn minder kandidaten dan afvallers.",
  "executie.waarschuwing.groep":
    "Een groepsvrijstelling vraagt om teams in de sessie. Zonder teams kies je zelf wie veilig is.",
  "executie.kandidaten.titel": "De volgorde",
  "executie.kandidaten.uitleg":
    "Zo komen de kandidaten langs. De laagste van de ranglijst staat vooraan.",
  "executie.kandidaten.veilig": "veilig",
  "executie.kandidaten.afvaller": "afvaller",
  "executie.gedeeld.titel": "Gelijke stand",
  "executie.gedeeld.uitleg":
    "Meer dan één kandidaat staat onderaan. Kies wie afvalt. De app kiest nooit stil.",
  "executie.afvallerKies.titel": "Kies de afvaller",
  "executie.afvallerKies.uitleg":
    "Kies zelf wie afvalt. Niemand kiezen is ook goed, bijvoorbeeld bij een eerste ronde.",
  "executie.afvallerKies.gekozen": "Je koos {naam}.",
  "executie.afvallerKies.geen": "Je koos geen afvaller.",
  "executie.veiligKies.titel": "Wie is veilig",
  "executie.veiligKies.uitleg":
    "Deze speler blijft zeker en komt niet in de uitslag voor. De mol is dat altijd.",
  "executie.start": "Begin de executie",
  "executie.vrijstelling.titel": "Vrijstellingen",
  "executie.vrijstelling.uitleg":
    "Deze spelers hebben een vrijstellingskaart. Kies ze hier veilig. Bij de start gaat één vrijstelling van hun teller af.",
  "executie.vrijstelling.knop": "{naam} veilig ({aantal})",
  "executie.vrijstelling.note":
    "Zonder vrijstelling kun je een speler ook handmatig veilig zetten.",
  "executie.start.uitleg":
    "De namen staan klaar. Jij bepaalt elke onthulling en kunt altijd terug.",
  "executie.start.geblokkeerd":
    "Kies eerst wie afvalt bij de gelijke stand. Daarna kan de ceremonie starten.",
  "executie.bezig.titel": "De ceremonie loopt",
  "executie.status.kandidaat": "Kandidaat {nummer} van {totaal}",
  "executie.status.afvaller": "Afvaller: {naam}",
  "executie.status.geenAfvaller": "Geen afvaller deze ronde",
  "executie.status.mol": "Mol: {naam}",
  "executie.status.molGeheim": "Mol: nog geheim",
  "executie.status.pauze": "Pauze",
  "executie.status.zwart": "Zwart beeld",
  "executie.knop.volgende": "Volgende",
  "executie.knop.onthul": "Onthul",
  "executie.knop.pauze": "Pauze",
  "executie.knop.hervat": "Hervat",
  "executie.knop.overslaan": "Overslaan",
  "executie.knop.ongedaan": "Ongedaan maken",
  "executie.knop.mol": "Onthul de mol",
  "executie.knop.mol.bevestig":
    "De mol onthullen? Dit is het einde van de avond voor de groep.",
  "executie.knop.jury": "Naar de jury",
  "executie.knop.afronden": "Rond de executie af",
  "executie.knop.opnieuw": "Nieuwe executie",
  "executie.knop.stop": "Stop de executie",
  "executie.knop.stop.bevestig":
    "De executie stoppen? De uitslag blijft in het sessielog staan.",
  "executie.knop.projectie": "Projectie openen",
  "executie.projectie.verbonden": "Projectie verbonden",
  "executie.projectie.geen": "Projectie niet gevonden",
  "executie.toetsen":
    "Spatie is volgende, P is pauze, Ctrl en punt is stoppen.",
  "executie.jury.titel": "De jury",
  "executie.jury.uitleg":
    "De afgevallen spelers wijzen de mol aan. De stemmen blijven op dit apparaat en gaan nooit naar de projector.",
  "executie.jury.stem": "Stem van {naam}",
  "executie.jury.klaar": "{aantal} stemmen binnen",
  "executie.terugblik.titel": "Terugblik",
  "executie.terugblik.uitleg":
    "Dit is de uitslag van de ceremonie. De export gaat mee met het sessiebestand.",
  "executie.terugblik.afvallers": "Afgevallen",
  "executie.terugblik.overgebleven": "Nog in het spel",
  "executie.terugblik.terugkomers": "Teruggekomen",
  "executie.terugblik.geen": "Niemand viel af.",
  "executie.terugblik.mol": "De mol is {naam}.",
  "executie.terugblik.molGeheim": "De mol is nog niet onthuld.",
  "executie.terugblik.comeback": "Laat {naam} terugkomen",
  "executie.terugblik.gestopt": "Deze executie is gestopt.",
  "executie.molbrief.titel": "Molbrief",
  "executie.molbrief.tekst":
    "De mol krijgt een brief of video. Die zie je pas als de avond klaar is.",

  "executie.scherm.titel": "De executie",
  "executie.scherm.intro": "Jullie hebben gestemd. De uitslag is binnen.",
  "executie.scherm.opstelling": "Dit zijn de kandidaten.",
  "executie.scherm.stilte": "Even stilte.",
  "executie.scherm.afvaller": "De groep heeft gesproken.",
  "executie.scherm.jury": "De jury stemt.",
  "executie.scherm.mol.titel": "De mol is",
  "executie.scherm.mol.tekst": "Deze persoon saboteerde de hele avond.",
  "executie.scherm.terugblik": "Afgevallen",
  "executie.scherm.terugblik.leeg": "Niemand viel af deze ronde.",
  "executie.scherm.pauze": "Even pauze.",
  "executie.scherm.wacht": "Even geduld.",
  "executie.scherm.kandidaat": "Kandidaat {nummer} van {totaal}",

  "executie.speler.titel": "De uitslag",
  "executie.speler.wacht":
    "De uitslag is binnen. Wacht op de spelleider, dan zie je zo je eigen scherm.",
  "executie.speler.blijft": "Je blijft.",
  "executie.speler.eruit": "Je ligt eruit.",
  "executie.speler.uitleg":
    "Dit scherm is alleen van jou. Niemand anders ziet jouw uitslag.",
} as const satisfies Record<string, Bericht>;

registreerTeksten(executieTeksten);
