/**
 * De mol-tool. Elke tool draagt zo zijn eigen teksten.
 *
 * Deze module registreert zichzelf. Wordt het onderdeel niet gebouwd, dan
 * wordt deze module nooit geladen en blijven de teksten uit de bundel.
 */
import { registreerTeksten } from "../../core/i18n";
import type { Bericht } from "../../core/i18n/types";

export const molTeksten = {
  "mol.meta": "Ingebouwd hulpmiddel · geheim",
  "mol.titel": "Mol",
  "mol.view.titel": "Mol, rollen en geheimen",
    "mol.view.intro": "Dit hulpmiddel bewaart wie de mol is, welke hints er zijn en welke geheime opdrachten er lopen. Spelers zien alleen hun eigen rol en hun eigen geheimen.",
  "mol.view.start": "Open de spelleider",
  "mol.view.uitleg":
    "Start de mol in de spelleider. Daarna maakt de app per speler een code. De speler typt die code op de rolcheckpagina in en ziet alleen zijn eigen uitkomst.",
  "mol.view.naam": "Naam",
  "mol.view.rolcheck": "Rolcheck",
  "mol.view.molpost": "Molpost",
  "mol.view.hints": "Hints",
  "mol.view.hulpmiddelen": "Jokers en vrijstellingen",
  "mol.view.codes": "Codes per speler",
  "mol.view.molpostlimiet": "Vragen per opdracht",
  "mol.view.hintsAantal": "Aantal hints",
  "mol.view.geheimenAantal": "Aantal geheime opdrachten",
  "mol.view.problemen": "Let op",
  "mol.view.aan": "Ja",
  "mol.view.uit": "Nee",

  "mol.paneel.titel": "De mol",
  "mol.paneel.leeg":
    "Je pakket heeft nog geen Mol-blok. Voeg er een toe als je rollen en geheimen wilt gebruiken.",
  "mol.paneel.start": "Start de mol",
  "mol.paneel.legUit":
    "Start \"{naam}\" om codes te maken en de geheimen klaar te zetten. Spelers zien daarna alleen hun eigen rol.",
  "mol.paneel.stop": "Stop de mol",
  "mol.paneel.stopVraag":
    "Stop de mol? De codes, de molpost en de geheimen verdwijnen uit de sessie.",
  "mol.paneel.nodig": "Start eerst de verbinding in de lobby.",
  "mol.paneel.geenVerbinding":
    "De rolcheck werkt lokaal, maar andere apparaten zijn nu niet bereikbaar.",
  "mol.paneel.status": "De mol is actief. Jij ziet alles, de projector ziet niets.",

  "mol.paneel.rolcheck.titel": "Rolcheck",
  "mol.paneel.rolcheck.uitleg":
    "Elke speler heeft een eigen code. Geef de code persoonlijk door of print de joinkaart. De speler opent de rolcheckpagina en ziet alleen zijn eigen rol.",
  "mol.paneel.rolcheck.tonen": "Codes tonen",
  "mol.paneel.rolcheck.verbergen": "Codes verbergen",
  "mol.paneel.rolcheck.nieuweCodes": "Nieuwe codes maken",
  "mol.paneel.rolcheck.nieuweCodesVraag":
    "Nieuwe codes maken? De oude codes werken daarna niet meer.",
  "mol.paneel.rolcheck.kaart": "Rolkaart",
  "mol.paneel.rolcheck.printRol": "Print rolkaarten",
  "mol.paneel.rolcheck.printJoin": "Print joinkaarten",
  "mol.paneel.rolcheck.bestand": "Persoonlijk bestand",
  "mol.paneel.rolcheck.codeVoor": "Code voor {naam}",
  "mol.paneel.rolcheck.uitlegCodes":
    "De code staat nooit in de URL en nooit op de projector.",
  "mol.paneel.rolcheck.uitScherm":
    "Deze code is van {naam}. Houd het scherm voor jezelf.",

  "mol.paneel.molpost.titel": "Molpost",
  "mol.paneel.molpost.uitleg":
    "Spelers stellen een vraag. Jij ziet wie het vroeg en kunt antwoorden als de mol of als jezelf. De speler ziet nooit wie antwoordde.",
  "mol.paneel.molpost.leeg": "Er zijn nog geen vragen.",
  "mol.paneel.molpost.opdracht": "Huidige opdracht",
  "mol.paneel.molpost.opdrachtUitleg":
    "De limiet telt per speler per opdracht. Kies de opdracht die nu loopt.",
  "mol.paneel.molpost.van": "Van {naam}",
  "mol.paneel.molpost.antwoord": "Jouw antwoord",
  "mol.paneel.molpost.antwoordKnop": "Antwoord als de mol",
  "mol.paneel.molpost.verwijder": "Verwijder vraag",
  "mol.paneel.molpost.verwijderVraag":
    "Verwijder deze vraag? De speler ziet hem daarna niet meer.",
  "mol.paneel.molpost.beantwoord": "Beantwoord",
  "mol.paneel.molpost.open": "Open",

  "mol.paneel.hints.titel": "Hints",
  "mol.paneel.hints.uitleg":
    "Een hint komt op tijd of wanneer jij hem vrijgeeft. Een hint met kosten vraagt om bevestiging en kost de speler een joker.",
  "mol.paneel.hints.leeg": "Dit pakket heeft geen hints.",
  "mol.paneel.hints.geef": "Geef vrij",
  "mol.paneel.hints.overslaan": "Sla over",
  "mol.paneel.hints.voor": "Voor {naam}",
  "mol.paneel.hints.kosten": "{aantal} joker",
  "mol.paneel.hints.kostenMeer": "{aantal} jokers",
  "mol.paneel.hints.betaal": "Wie betaalt?",
  "mol.paneel.hints.vrij": "Vrijgegeven",
  "mol.paneel.hints.betaald": "Betaald door {naam}.",
  "mol.paneel.hints.kiesBetaler":
    "Kies wie de joker voor deze hint betaalt.",
  "mol.paneel.hints.teWeinig":
    "{naam} heeft {heeft} jokers, nodig {nodig}.",
  "mol.paneel.hints.teWeinigEen":
    "{naam} heeft 1 joker, nodig {nodig}.",
  "mol.paneel.hints.wacht": "Wacht op de tijd",
  "mol.paneel.hints.overgeslagen": "Overgeslagen",
  "mol.paneel.hints.automatisch": "Automatisch",
  "mol.paneel.hints.handmatig": "Handmatig",

  "mol.paneel.geheimen.titel": "Geheime opdrachten",
  "mol.paneel.geheimen.uitleg":
    "Een geheime opdracht gaat alleen naar de speler die hem moet doen. De speler meldt het zelf en jij bevestigt of het gelukt is.",
  "mol.paneel.geheimen.leeg": "Dit pakket heeft geen geheime opdrachten.",
  "mol.paneel.geheimen.stuur": "Stuur naar speler",
  "mol.paneel.geheimen.geslaagd": "Geslaagd",
  "mol.paneel.geheimen.mislukt": "Mislukt",
  "mol.paneel.geheimen.open": "Open",
  "mol.paneel.geheimen.gemeld": "De speler meldt dat het gedaan is.",
  "mol.paneel.geheimen.voor": "Voor",
  "mol.paneel.geheimen.beloning": "Beloning",
  "mol.paneel.geheimen.straf": "Straf",
  "mol.paneel.geheimen.nogniet": "Nog niet verstuurd",

  "mol.paneel.jokers.titel": "Jokers en vrijstellingen",
  "mol.paneel.jokers.uitleg":
    "Elke mutatie krijgt een regel in het logboek. Zo blijft het grootboek eerlijk.",
  "mol.paneel.jokers.reden": "Reden",
  "mol.paneel.jokers.handmatig": "Handmatig",
  "mol.paneel.jokers.joker": "Joker",
  "mol.paneel.jokers.vrijstelling": "Vrijstelling",
  "mol.paneel.jokers.plus": "Eén erbij",
  "mol.paneel.jokers.min": "Eén eraf",
  "mol.paneel.jokers.leeg": "Er zijn nog geen spelers.",
  "mol.paneel.jokers.teller": "{jokers} jokers · {vrijstellingen} vrijstellingen",
  "mol.paneel.jokers.printJoker": "Print jokerkaarten",
  "mol.paneel.jokers.printVrijstelling": "Print vrijstellingskaarten",
  "mol.paneel.jokers.printUitleg":
    "Je print alleen kaarten voor tokens die spelers nu hebben.",

  "mol.paneel.export.metGeheimen": "Exporteer met geheimen",
  "mol.paneel.export.uitleg":
    "De gewone sessie-export laat codes en geheimen weg. Deze knop bewaart alles, dus alleen voor jezelf.",
  "mol.paneel.export.klaar": "De sessie met geheimen is gedownload.",

  "mol.speler.titel": "Jouw rol en geheimen",
  "mol.speler.rolcheck.titel": "Jouw rol",
  "mol.speler.rolcheck.uitleg":
    "Houd de knop vast om je rol te zien. Laat niemand meekijken.",
  "mol.speler.rolcheck.houd": "Houd vast om je rol te zien",
  "mol.speler.rolcheck.verberg": "Verberg",
  "mol.speler.rolcheck.mol": "Jij bent de mol",
  "mol.speler.rolcheck.kandidaat": "Jij bent kandidaat",
  "mol.speler.rolcheck.openbaar": "Je rol is zichtbaar. Verberg hem als je klaar bent.",
  "mol.speler.rolcheck.uit": "De spelleider heeft de rolcheck uitgezet.",

  "mol.speler.molpost.titel": "Molpost",
  "mol.speler.molpost.uitleg":
    "Stel een vraag aan de mol. De spelleider brengt hem over. Je ziet het antwoord zonder te weten wie het stuurde.",
  "mol.speler.molpost.placeholder": "Typ je vraag",
  "mol.speler.molpost.stuur": "Stuur",
  "mol.speler.molpost.leeg": "Er staat nog geen vraag van jou.",
  "mol.speler.molpost.nog":
    "Je hebt nog {aantal} vragen voor deze opdracht: {opdracht}.",
  "mol.speler.molpost.op": "Je maximum is bereikt.",
  "mol.speler.molpost.antwoord": "Antwoord",
  "mol.speler.molpost.wacht": "Wacht op antwoord",
  "mol.speler.molpost.offline":
    "De spelleider is niet verbonden. Je vraag blijft als concept staan.",

  "mol.speler.hints.titel": "Hints",
  "mol.speler.hints.leeg": "Er zijn nog geen hints voor jou.",
  "mol.speler.hints.kosten": "Kost {aantal} joker",
  "mol.speler.hints.kostenMeer": "Kost {aantal} jokers",
  "mol.speler.hints.neem": "Neem deze hint",
  "mol.speler.hints.vrij": "Vrijgegeven",
  "mol.speler.hints.wacht": "Nog niet vrijgegeven",
  "mol.speler.hints.teWeinig":
    "Je hebt {heeft} jokers, nodig {nodig}. Vraag de spelleider om hulp.",
  "mol.speler.hints.teWeinigEen":
    "Je hebt 1 joker, nodig {nodig}. Vraag de spelleider om hulp.",

  "mol.speler.geheimen.titel": "Geheime opdracht",
  "mol.speler.geheimen.leeg": "Er is nog geen geheime opdracht voor jou.",
  "mol.speler.geheimen.gedaan": "Ik heb het gedaan",
  "mol.speler.geheimen.gemeld": "Gemeld. De spelleider bevestigt nog.",
  "mol.speler.geheimen.geslaagd": "Geslaagd",
  "mol.speler.geheimen.mislukt": "Mislukt",
  "mol.speler.geheimen.open": "Loopt nog",
  "mol.speler.geheimen.beloning": "Beloning",
  "mol.speler.geheimen.straf": "Straf",

  "mol.speler.jokers": "{aantal} joker",
  "mol.speler.jokersMeer": "{aantal} jokers",
  "mol.speler.vrijstellingen": "{aantal} vrijstelling",
  "mol.speler.vrijstellingenMeer": "{aantal} vrijstellingen",
  "mol.speler.niks":
    "De spelleider heeft de mol nog niet gestart. Je ziet hier niets tot dat gebeurt.",

  "mol.rol.titel": "Je rol checken",
  "mol.rol.intro":
    "Je wilt weten of je de mol bent, zonder dat iemand meekijkt. Typ je code in of open je persoonlijke bestand. Je ziet alleen je eigen uitkomst.",
  "mol.rol.online.titel": "Met een code",
  "mol.rol.online.uitleg":
    "Vul de kamercode van de avond en je eigen code in. De spelleider stuurt alleen je rol terug.",
  "mol.rol.kamer": "Kamercode",
  "mol.rol.code": "Jouw code",
  "mol.rol.controleer": "Controleer",
  "mol.rol.wacht": "Even wachten op de spelleider.",
  "mol.rol.geenAntwoord":
    "De spelleider antwoordt niet. Controleer de kamercode en probeer het opnieuw.",
  "mol.rol.fout": "Deze code hoort niet bij een speler.",
  "mol.rol.geenKamer": "Vul de kamercode van de avond in.",
  "mol.rol.geenCode": "Vul je eigen code in.",
  "mol.rol.offline.titel": "Met een bestand",
  "mol.rol.offline.uitleg":
    "De spelleider kan je een persoonlijk `.widm-rol`-bestand geven. Open het hier. Het bestand hoort maar bij één speler.",
  "mol.rol.bestand": "Open je rolbestand",
  "mol.rol.bestandFout":
    "Dit bestand is geen geldig rolbestand. Vraag de spelleider om een nieuw bestand.",
  "mol.rol.resultaat.mol": "Jij bent de mol",
  "mol.rol.resultaat.kandidaat": "Jij bent kandidaat",
  "mol.rol.verberg": "Verberg weer",
  "mol.rol.weer": "Check nog een rol",
  "mol.rol.privacy":
    "Sluit deze pagina of druk op Verberg als je klaar bent. De rol staat niet in de adresbalk.",
  "mol.rol.uitleg":
    "Een rolcheck is een geheim voor de gezelligheid, geen beveiliging. Wie de sessie goed bekijkt, kan verbanden zien.",
  "mol.rol.bestandVoor": "Bestand voor {naam}",
  "mol.rol.sessie": "Sessie {id}",

  "mol.uitslag.maximum": "Je hebt voor deze opdracht al je vragen gesteld.",
  "mol.uitslag.kosten": "Je hebt niet genoeg jokers voor deze hint.",
  "mol.uitslag.leeg": "Typ eerst iets.",
  "mol.uitslag.teLang": "Dat is te lang. Maak het korter.",
  "mol.uitslag.uit": "Deze molpost staat uit.",
  "mol.uitslag.onbekend": "Dit hoort niet bij deze sessie.",
  "mol.uitslag.nietJouw": "Dit is niet voor jou.",
  "mol.uitslag.alVrij": "Deze hint is al vrijgegeven.",
  "mol.uitslag.overgeslagen": "Deze hint is overgeslagen.",
  "mol.uitslag.alBeantwoord": "Deze vraag is al beantwoord.",
} as const satisfies Record<string, Bericht>;

registreerTeksten(molTeksten);
