/**
 * De lobby, de spelerspagina, het scherm en de verbindingsstatus.
 * Deze module registreert zichzelf bij het laden van de app.
 */
import { registreerTeksten } from "../../core/i18n";
import type { Bericht } from "../../core/i18n/types";

export const verbindingTeksten = {
  "verbinding.titel": "Lobby",
  "verbinding.meta": "Sessie · verbinding",
  "verbinding.intro":
    "Laat spelers met een code of QR binnenkomen. Jij ziet wie er is en houdt de regie.",
  "verbinding.geenSessie.titel": "Nog geen avond",
  "verbinding.geenSessie.tekst":
    "Start eerst een sessie vanuit een pakket. Daarna opent de lobby.",
  "verbinding.geenSessie.knop": "Naar de hub",
  "verbinding.sessie.status": "Status: {status}",
  "verbinding.kamer.titel": "Kamercode",
  "verbinding.kamer.uitleg":
    "Deel deze code of de QR met je spelers. Iedereen op dezelfde wifi of op het internet kan meedoen.",
  "verbinding.kamer.kopieer": "Kopieer link",
  "verbinding.kamer.gekopieerd": "Link gekopieerd.",
  "verbinding.kamer.kopieerFout":
    "Kopiëren lukte niet. Selecteer de link en kopieer hem zelf.",
  "verbinding.kamer.label": "Kamer {code}",
  "verbinding.qr.alt": "QR-code om mee te doen",
  "verbinding.qr.fout":
    "De QR-code kon niet worden gemaakt. Deel de link hieronder.",
  "verbinding.scherm.open": "Open als scherm",
  "verbinding.speler.open": "Bekijk als speler",
  "verbinding.deelnemers.titel": "Deelnemers",
  "verbinding.deelnemers.leeg": "Nog niemand aangesloten.",
  "verbinding.deelnemers.wacht": "Wachten op goedkeuring",
  "verbinding.deelnemer.goedkeuren": "Toelaten",
  "verbinding.deelnemer.weigeren": "Weigeren",
  "verbinding.deelnemer.verwijderen": "Verwijderen",
  "verbinding.deelnemer.speler": "Speler",
  "verbinding.deelnemer.scherm": "Scherm",
  "verbinding.deelnemer.wacht": "Wacht op goedkeuring",
  "verbinding.deelnemer.toegelaten": "Toegelaten",
  "verbinding.status.offline": "Geen verbinding",
  "verbinding.status.zoeken": "Wachten op deelnemers",
  "verbinding.status.verbonden": "Verbonden",
  "verbinding.status.verzwakt": "Netwerk traag",
  "verbinding.status.verbroken": "Verbinding verbroken",
  "verbinding.status.opnieuw": "Opnieuw verbinden",
  "verbinding.transport.broadcast": "Lokaal gedeeld",
  "verbinding.transport.trystero": "Via het netwerk",
  "verbinding.transport.geen": "Nog geen transport",
  "verbinding.diagnose.titel": "Verbindingsstatus",
  "verbinding.diagnose.uitleg":
    "Bekijk het transport, de deelnemers en de berichten. Je kunt de verbinding hier ook opnieuw starten.",
  "verbinding.diagnose.transport": "Transport: {transport}",
  "verbinding.diagnose.peers": "Deelnemers: {aantal}",
  "verbinding.diagnose.berichten":
    "Berichten: {verzonden} verzonden, {ontvangen} ontvangen, {geweigerd} geweigerd",
  "verbinding.diagnose.fout": "Laatste fout: {fout}",
  "verbinding.diagnose.kopieer": "Kopieer diagnostiek",
  "verbinding.diagnose.gekopieerd": "Diagnostiek gekopieerd.",
  "verbinding.opnieuw": "Opnieuw verbinden",
  "verbinding.fallback.titel": "Geen verbinding?",
  "verbinding.fallback.tekst":
    "Laat spelers hun resultaat als bestand inleveren. Dat werkt ook zonder wifi.",
  "verbinding.fallback.knop": "Resultaat inleveren",
  "verbinding.fallback.speler":
    "Kun je niet verbinden? Vraag de spelleider om je resultaat als bestand te importeren.",

  "verbinding.speler.titel": "Meedoen",
  "verbinding.speler.meta": "Speler · lobby",
  "verbinding.speler.intro":
    "Vul de code in die je van de spelleider kreeg. Daarna kies je je naam.",
  "verbinding.speler.nieuw": "Nieuw hier? Zo werkt het",
  "verbinding.speler.nieuw.mol": "Een van jullie is de mol en werkt stiekem tegen. Niemand weet wie.",
  "verbinding.speler.nieuw.pot": "Samen doen jullie opdrachten om geld in de pot te krijgen.",
  "verbinding.speler.nieuw.test": "Daarna maak je een test over de mol. Wie het minst weet, ligt eruit.",
  "verbinding.speler.code": "Kamercode",
  "verbinding.speler.codeKnop": "Verbinden",
  "verbinding.speler.codeFout":
    "Die code klopt niet. Vraag de spelleider om de code.",
  "verbinding.speler.verbinden": "Verbinden...",
  "verbinding.speler.geenHost":
    "Geen spelleider gevonden. Controleer de code en of je op dezelfde wifi zit.",
  "verbinding.speler.kiesNaam": "Kies je naam",
  "verbinding.speler.kiesNaamUitleg":
    "Kies de naam die de spelleider voor je heeft klaargezet.",
  "verbinding.speler.wacht":
    "Je bent verbonden. Wacht tot de spelleider je toelaat.",
  "verbinding.speler.binnen": "Je bent er.",
  "verbinding.speler.sessie": "Avond: {naam}",
  "verbinding.speler.wissel": "Wissel van speler",
  "verbinding.speler.evenGeduld": "Dit duurt meestal een paar seconden.",
  "verbinding.speler.mislukt": "Verbinden lukt niet",
  "verbinding.speler.andereCode": "Andere code invullen",
  "verbinding.speler.opnieuw": "Opnieuw proberen",
  "verbinding.speler.deelname": "Je doet mee als {naam}.",
  "verbinding.speler.geweigerd.naam":
    "Deze naam staat niet in de spelerslijst.",
  "verbinding.speler.geweigerd.bezet":
    "Deze naam is al door iemand anders gekozen.",
  "verbinding.speler.geweigerd.afgelopen": "Deze avond is al afgelopen.",
  "verbinding.speler.geweigerd.host": "Deze code hoort bij de spelleider.",
  "verbinding.speler.geweigerd.scherm": "Deze code is voor een scherm.",
  "verbinding.speler.geweigerd.geweigerd":
    "De spelleider heeft je niet toegelaten.",
  "verbinding.speler.geweigerd.onbekend":
    "De spelleider kon je niet toelaten.",
  "verbinding.speler.geenCode": "Vraag de spelleider om de code of de QR.",
  "verbinding.speler.geenNaam":
    "De spelleider heeft nog geen namen klaargezet.",
  "verbinding.speler.verbonden": "Verbonden",
  "verbinding.speler.wachtOpHost": "Wachten op de spelleider",
  "verbinding.speler.opnieuwVerbinden": "Opnieuw verbinden",
  "verbinding.speler.proef": "Stuur een proefbericht",
  "verbinding.speler.proefKlaar": "De spelleider ontving je bericht.",
  "verbinding.speler.proefVerstuurd": "Verstuurd. Wacht op antwoord.",
  "verbinding.proef.ontvangen": "Proefbericht van {naam} ontvangen.",
  "verbinding.proef.leeg": "Nog geen proefbericht.",

  "verbinding.scherm.titel": "Scherm",
  "verbinding.scherm.meta": "Projectie · lobby",
  "verbinding.scherm.intro":
    "Vul de code in die op het spelleiderscherm staat. Daarna volgt dit scherm de avond.",
  "verbinding.scherm.code": "Kamercode",
  "verbinding.scherm.verbinden": "Verbinden",
  "verbinding.scherm.wacht": "Wachten op de spelleider",
  "verbinding.scherm.wachtGoedkeuring":
    "Wachten op goedkeuring op het spelleiderscherm.",
  "verbinding.scherm.geenSessie": "Er is nog geen avond gestart.",
  "verbinding.scherm.status": "Status: {status}",
  "verbinding.scherm.spelers": "{aantal} spelers",
  "verbinding.scherm.resultaten": "{aantal} resultaten",
  "verbinding.scherm.opnieuw": "Opnieuw verbinden",
  "verbinding.scherm.volledig": "Volledig scherm",
  "verbinding.scherm.codeFout":
    "Die code klopt niet. Vraag de spelleider om de code.",
  "verbinding.scherm.geenCode": "Vraag de spelleider om de code.",
} as const satisfies Record<string, Bericht>;

registreerTeksten(verbindingTeksten);
