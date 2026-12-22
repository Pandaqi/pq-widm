/**
 * Teksten van de shell, de executie- en portofoonweergave en kleine
 * restplekken die nog geen eigen module hadden.
 */
import { registreerTeksten } from "../../core/i18n";
import type { Bericht } from "../../core/i18n/types";

export const kernUiTeksten = {
  "kernui.executie.titel": "Executie",
  "kernui.executie.status.kandidaat":
    "Kandidaat {nummer} van {totaal}: {naam}. {kleur}",
  "kernui.executie.status.afvaller": "Afvaller: {namen}.",
  "kernui.executie.status.geenAfvaller": "Geen afvaller deze ronde.",
  "kernui.executie.status.mol": "De mol is {naam}.",
  "kernui.executie.zwart.titel": "Zwarte vrijstelling",
  "kernui.executie.zwart.uitleg":
    "{naam} wijst een speler aan die deze ronde afvalt.",
  "kernui.executie.zwart.doelwit": "Doelwit",

  "kernui.spelleider.troefNietBeschikbaar": "Deze troef is niet beschikbaar.",
  "kernui.spelleider.lobbyNietBewaard":
    "De lobby kon niet worden bewaard. De deelnemer werkt wel in dit tabblad.",
  "kernui.spelleider.lobbyWijzigingNietBewaard":
    "De lobby kon niet worden bewaard. De wijziging geldt alleen in dit tabblad.",

  "kernui.portofoon.bestand.soort":
    "Kies een foto, een video of een geluidsbestand.",
  "kernui.portofoon.bestand.fotosUit":
    "Foto's sturen staat uit voor deze chat.",
  "kernui.portofoon.bestand.videosUit":
    "Video's sturen staat uit voor deze chat.",
  "kernui.portofoon.bestand.audioUit":
    "Audio sturen staat uit voor deze chat.",
  "kernui.portofoon.bestand.leeg": "Dit bestand is leeg.",
  "kernui.portofoon.bestand.teGroot":
    "Dit bestand is groter dan 50 MB. Verklein het eerst.",
  "kernui.portofoon.bestand.beschrijvingNodig":
    "Geef eerst een korte beschrijving van het bestand.",
  "kernui.portofoon.bestand.nietVerbonden":
    "Een bestand sturen kan pas als je verbonden bent.",
  "kernui.portofoon.bestand.label": "Bestand",
  "kernui.portofoon.bestand.met": "Bestand: {naam}",
  "kernui.portofoon.bestand.kiezen": "Bestand kiezen",
  "kernui.portofoon.bestand.beschrijving":
    "Beschrijving voor wie het niet ziet of hoort",
  "kernui.portofoon.bestand.voorbeeld":
    "Bijvoorbeeld: de blauwe deur met het nummer 12",
  "kernui.portofoon.bestand.weghalen": "Bestand weghalen",
  "kernui.code.master.uitleg": "Open het actieve slot zonder een poging te tellen.",
  "kernui.veld.geen": "geen",
  "kernui.open": "Open",

  "kernui.tip.uitleg": "Uitleg",
  "kernui.tip.docs": "Lees meer in de documentatie",
  "kernui.paneel.inklappen": "Klap dit paneel in",
  "kernui.paneel.uitklappen": "Klap dit paneel uit",
  "kernui.modus.geen": "Geen sessie actief",
  "kernui.modus.sessie": "Sessie: {naam}",
  "kernui.modus.pakket": "Pakket: {naam}",

  "hub.tools.alles": "Alle hulpmiddelen",
  "hub.tools.minder": "Alleen mijn pakket",
  "hub.tools.meer": "Meer hulpmiddelen ({aantal})",
  "hub.tools.toonMinder": "Minder tonen",
  "hub.tools.uitleg.start":
    "Kies een hulpmiddel. Je kunt overal beginnen. De app maakt meteen een conceptpakket dat je daarna bewaart.",
  "hub.tools.uitleg.bruikbaar": "Deze hulpmiddelen zitten in je pakket.",
  "hub.tools.uitleg.alles":
    "Alle hulpmiddelen van de app. Je kunt er elk eentje openen en meteen instellen.",
  "hub.tools.begin": "Begin met {naam}",

  "hub.modus.geen.titel": "Je stelt nog geen pakket samen",
  "hub.modus.geen.tekst":
    "Kies een hulpmiddel. Je maakt dan vanzelf een conceptpakket dat je later bewaart.",
  "hub.modus.pakket.titel": "Je stelt een pakket samen",
  "hub.modus.pakket.tekst":
    "Klik op een hulpmiddel om het aan je pakket toe te voegen.",
  "hub.modus.sessie.titel": "Je speelt nu",
  "hub.modus.sessie.tekst":
    "Klik op een hulpmiddel om het te gebruiken zoals je het hebt ingesteld.",

  "tip.stopModus":
    "Stopt deze modus en gaat terug naar het overzicht. Je werk blijft bewaard.",
  "tip.sessieVerwijderen":
    "Verwijdert deze sessie met alle antwoorden en notities van dit apparaat.",
  "tip.wisAlles":
    "Verwijdert alle pakketten, sessies en instellingen van dit apparaat. Dit kan niet ongedaan worden gemaakt.",

  "vorm.tip.verwijderRecord":
    "Verwijdert dit onderdeel uit het hulpmiddel. Je kunt het daarna opnieuw toevoegen.",
  "vorm.tip.verwijderTool":
    "Verwijdert dit hulpmiddel uit de opdracht. De opdracht zelf blijft staan.",
  "vorm.tip.verwijderOpdracht":
    "Verwijdert de hele opdracht met alle hulpmiddelen erin.",

  "instellingen.tooltips": "Uitleg bij velden en knoppen",
  "instellingen.tooltips.uitleg":
    "Zet dit uit als de vraagtekens en zwevende uitleg je storen. De documentatie blijft bereikbaar.",

  "instellingen.snel.titel": "Snelkoppelingen",
  "instellingen.snel.uitleg":
    "Kies welke hulpmiddelen altijd in de header staan. Je kunt er hoogstens acht kiezen.",
  "instellingen.snel.leeg": "Je hebt nog geen snelkoppelingen gekozen.",
  "instellingen.snel.kies": "Zet {naam} in de header",

  "tool.modus.geen.titel": "Dit hulpmiddel staat nog los",
  "tool.modus.geen.tekst":
    "Stel het hulpmiddel hier in. Wil je het bewaren? Maak dan een pakket met dit hulpmiddel.",
  "tool.modus.begin": "Maak een pakket met dit hulpmiddel",
  "tool.modus.pakket.titel": "Onderdeel van een pakket",
  "tool.modus.pakket.tekst":
    "Dit hulpmiddel gebruikt de instellingen uit je pakket. Pas ze aan in de editor.",
  "tool.modus.sessie.titel": "Sessie: {naam}",
  "tool.modus.sessie.tekst":
    "Je gebruikt dit hulpmiddel nu in een lopende sessie.",
  "tool.modus.concept.titel": "Conceptpakket",
  "tool.modus.concept.tekst":
    "Dit pakket groeit terwijl je hulpmiddelen opent. Ga naar de editor om het af te maken, of bewaar het als bestand.",
  "tool.modus.terug": "Terug naar het dashboard",
  "tool.modus.bewaar": "Bewaar als bestand",
  "tool.modus.open": "Ga dit pakket spelen",
  "tool.modus.bewaard": "Het pakket staat in je downloads.",
  "tool.modus.instellen": "Ga naar de editor",
  "tool.modus.instellen.titel": "{naam} instellen",
  "tool.modus.instellen.uitleg":
    "Pas dit hulpmiddel hier aan. De weergave eronder verandert meteen.",
  "tool.modus.instellen.open": "Hulpmiddel instellen",
  "tool.modus.instellen.klaar": "Klaar",
  "tool.modus.open.uitleg":
    "Start een sessie met dit pakket. Je kiest daarna de spelers en je rol.",

  "modus.start": "Start",
  "modus.editen": "Editen",
  "modus.spelen": "Spelen",
  "modus.afterparty": "Afterparty",
  "modus.context": "{modus}: {naam}",
  "modus.verlaat.spelen": "Stop met spelen",
  "modus.verlaat.editen": "Stop met editen",
  "modus.verlaat.afterparty": "Stop met nabespreken",
  "modus.confirm.spelen":
    "Stop met spelen? De avond wordt gepauzeerd en blijft bewaard.",
  "modus.confirm.editen":
    "Stop met editen? Het pakket blijft bewaard en staat onderaan je startpagina.",
  "modus.confirm.afterparty":
    "Stop met nabespreken? De avond gaat naar het archief.",
  "modus.klaar.spelen":
    "De avond is gepauzeerd. Je kunt verder gaan met editen.",
  "modus.klaar.editen": "Je bent gestopt met editen. Je pakket staat klaar.",
  "modus.klaar.afterparty": "De avond staat in het archief.",

  "dashboard.titel": "Dashboard",
  "dashboard.pot": "Pot",
  "dashboard.potVan": "van {bedrag}",
  "dashboard.spelers": "Spelers",
  "dashboard.afgevallen": "afgevallen",
  "dashboard.opdrachten": "Opdrachten",
  "dashboard.opdracht": "Opdracht {nummer}",
  "dashboard.nu": "Nu bezig",
  "dashboard.volgende": "Volgende",
  "dashboard.geenActief": "Nog geen opdracht bezig.",
  "dashboard.status.teDoen": "Te doen",
  "dashboard.status.bezig": "Bezig",
  "dashboard.status.klaar": "Klaar",
  "dashboard.status.overgeslagen": "Overgeslagen",
  "dashboard.naarBediening": "Naar de bediening",
  "dashboard.startDeze": "Start deze opdracht",
  "dashboard.opdrachtStart": "Start",
  "dashboard.opdrachtStop": "Stop",
  "dashboard.opdrachtOpen": "Open",
  "dashboard.bewerk": "Bewerk dit pakket",
  "dashboard.bewerk.uitleg":
    "De avond pauzeert en je voortgang blijft bewaard. Hervat daarna via Home.",
  "dashboard.bewerk.klaar":
    "De avond is gepauzeerd. Bewerk het pakket en hervat daarna via Home.",
  "dashboard.bewerk.geenPakket":
    "Dit pakket is niet meer geladen. Importeer het opnieuw om te bewerken.",
  "dashboard.stop": "Stop met spelen",
  "dashboard.afronden": "Rond de avond af",
  "dashboard.afrondenConfirm":
    "De avond afronden? Je gaat dan naar de afterparty.",
  "dashboard.geenOpdrachten":
    "Dit pakket heeft nog geen opdrachten en ook geen draaiboek.",
  "dashboard.klaarVan": "{klaar} van {totaal} opdrachten klaar",
  "dashboard.uitleg":
    "Kies rechts wat je ziet, klap een paneel in met de pijl en gebruik de knoppen onderaan om te bewerken, stoppen of afronden.",
  "dashboard.delen.titel": "Kies welke panelen zichtbaar zijn",
  "dashboard.delen.dashboard": "Dashboard",
  "dashboard.delen.panelen": "Panelen",
  "dashboard.paneel.spelleider": "Draaiboek",
  "dashboard.paneel.timer": "Timer",
  "dashboard.paneel.code": "Code",
  "dashboard.paneel.mol": "Rollen",
  "dashboard.paneel.portofoon": "Portofoon",
  "dashboard.paneel.hoofdkwartier": "Hoofdkwartier",
  "dashboard.paneel.schermen": "Schermen",
  "dashboard.paneel.test": "Test",
  "dashboard.paneel.executie": "Executie",
  "dashboard.paneel.herinneringen": "Herinneringen",
  "dashboard.paneel.deelnemers": "Deelnemers",
  "dashboard.delen.uitleg":
    "Zet panelen aan of uit. De keuze blijft op dit apparaat bewaard.",
  "dashboard.deel.timer": "Activiteitstimer",
  "dashboard.deel.nu": "Wat nu speelt",
  "dashboard.deel.pot": "Pot",
  "dashboard.deel.spelers": "Spelers",
  "dashboard.deel.opdrachten": "Opdrachten",
  "dashboard.deel.penningmeester": "Penningmeester",
  "dashboard.deel.afvallers": "Afvallers",
  "dashboard.deel.acties": "Knoppen onderaan",
  "dashboard.paneel.lobby": "Lobby en kamercode",
  "dashboard.paneel.fallback": "Geen verbinding?",
  "dashboard.verbonden": "Verbonden",
  "dashboard.los": "Niet verbonden",

  "hub.editen.titel": "Je bent aan het editen",
  "hub.editen.intro":
    "Je pakket staat klaar. Test het, pas het aan, en start de avond als je tevreden bent.",
  "hub.editen.open": "Open het pakket",
  "hub.editen.bewerk": "Bewerk de tekst",
  "hub.editen.start": "Start de avond",
  "hub.editen.stop": "Stop met editen",
  "hub.editen.geenTools": "Dit pakket gebruikt nog geen hulpmiddelen.",
  "hub.editen.andere": "Andere pakketten",
  "hub.editen.andereUitleg":
    "Je werkt aan één pakket per keer. De andere pakketten staan hier en blijven bewaard.",
  "hub.editen.opdrachten": "Opdrachten in dit pakket",
  "hub.editen.geenOpdrachten": "Dit pakket heeft nog geen opdrachten.",
  "hub.editen.naarOpdracht": "Open de opdracht",

  "afterparty.titel": "Nabespreken",
  "afterparty.intro":
    "Alles wat jullie hebben meegemaakt, op één plek. Bekijk het, presenteer het of bewaar het.",
  "afterparty.tijdlijn": "De tijdlijn",
  "afterparty.tijdlijnUitleg":
    "Van de start tot de laatste gebeurtenis, op volgorde van tijd.",
  "afterparty.leeg": "Er is nog niets om na te bespreken.",
  "afterparty.samenvatting": "De avond in cijfers",
  "afterparty.pot": "In de pot: {bedrag}",
  "afterparty.gebeurtenissen": { one: "{aantal} gebeurtenis", other: "{aantal} gebeurtenissen" },
  "afterparty.afvallers": "Afvallers: {namen}",
  "afterparty.geenAfvallers": "Niemand is afgevallen.",
  "afterparty.herinneringen": "Herinneringen",
  "afterparty.herinneringenUitleg":
    "Bekijk de berichten, opnames en andere momenten die tijdens de avond zijn bewaard.",
  "afterparty.opnieuw": "Speel de avond opnieuw",
  "afterparty.opnieuwConfirm":
    "Dezelfde avond opnieuw spelen met dezelfde spelers? De uitslag en de pot beginnen leeg.",
  "afterparty.stop": "Stop met nabespreken",
} as const satisfies Record<string, Bericht>;

registreerTeksten(kernUiTeksten);
