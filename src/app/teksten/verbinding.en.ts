import { registreerTeksten } from "../../core/i18n";
/**
 * The lobby, the player page, the screen and the connection status.
 * English translation. Keys match `verbinding.ts` exactly.
 */
import type { Bericht } from "../../core/i18n/types";

export const verbindingTekstenEn = {
  "verbinding.titel": "Lobby",
  "verbinding.meta": "Session · connection",
  "verbinding.intro":
    "Let players join with a code or QR. You see who is here and stay in control.",
  "verbinding.geenSessie.titel": "No evening yet",
  "verbinding.geenSessie.tekst":
    "Start a session from a package first. The lobby opens after that.",
  "verbinding.geenSessie.knop": "Go to the hub",
  "verbinding.sessie.status": "Status: {status}",
  "verbinding.kamer.titel": "Room code",
  "verbinding.kamer.uitleg":
    "Share this code or the QR with your players. Everyone on the same wifi or on the internet can join.",
  "verbinding.kamer.kopieer": "Copy link",
  "verbinding.kamer.gekopieerd": "Link copied.",
  "verbinding.kamer.kopieerFout":
    "Copying failed. Select the link and copy it yourself.",
  "verbinding.kamer.label": "Room {code}",
  "verbinding.qr.alt": "QR code to join",
  "verbinding.qr.fout":
    "The QR code could not be made. Share the link below.",
  "verbinding.scherm.open": "Open as screen",
  "verbinding.speler.open": "View as player",
  "verbinding.deelnemers.titel": "Participants",
  "verbinding.deelnemers.leeg": "No one connected yet.",
  "verbinding.deelnemers.wacht": "Waiting for approval",
  "verbinding.deelnemer.goedkeuren": "Admit",
  "verbinding.deelnemer.weigeren": "Refuse",
  "verbinding.deelnemer.verwijderen": "Remove",
  "verbinding.deelnemer.speler": "Player",
  "verbinding.deelnemer.scherm": "Screen",
  "verbinding.deelnemer.wacht": "Waiting for approval",
  "verbinding.deelnemer.toegelaten": "Admitted",
  "verbinding.status.offline": "No connection",
  "verbinding.status.zoeken": "Waiting for participants",
  "verbinding.status.verbonden": "Connected",
  "verbinding.status.verzwakt": "Slow network",
  "verbinding.status.verbroken": "Connection lost",
  "verbinding.status.opnieuw": "Reconnect",
  "verbinding.transport.broadcast": "Shared locally",
  "verbinding.transport.trystero": "Through the network",
  "verbinding.transport.geen": "No transport yet",
  "verbinding.diagnose.titel": "Connection status",
  "verbinding.diagnose.uitleg":
    "See the transport, the participants and the messages. You can also restart the connection here.",
  "verbinding.diagnose.transport": "Transport: {transport}",
  "verbinding.diagnose.peers": "Participants: {aantal}",
  "verbinding.diagnose.berichten":
    "Messages: {verzonden} sent, {ontvangen} received, {geweigerd} refused",
  "verbinding.diagnose.fout": "Last error: {fout}",
  "verbinding.diagnose.kopieer": "Copy diagnostics",
  "verbinding.diagnose.gekopieerd": "Diagnostics copied.",
  "verbinding.opnieuw": "Reconnect",
  "verbinding.fallback.titel": "No connection?",
  "verbinding.fallback.tekst":
    "Let players hand in their result as a file. That works without wifi too.",
  "verbinding.fallback.knop": "Hand in result",
  "verbinding.fallback.speler":
    "Cannot connect? Ask the host to import your result as a file.",

  "verbinding.speler.titel": "Join",
  "verbinding.speler.meta": "Player · lobby",
  "verbinding.speler.intro":
    "Enter the code you got from the host. Then choose your name.",
  "verbinding.speler.nieuw": "New here? How it works",
  "verbinding.speler.nieuw.mol": "One of you is the mole and secretly works against the group. Nobody knows who.",
  "verbinding.speler.nieuw.pot": "Together you do challenges to fill the pot.",
  "verbinding.speler.nieuw.test": "Then you take a quiz about the mole. Whoever knows least is out.",
  "verbinding.speler.code": "Room code",
  "verbinding.speler.codeKnop": "Connect",
  "verbinding.speler.codeFout":
    "That code is not correct. Ask the host for the code.",
  "verbinding.speler.verbinden": "Connecting...",
  "verbinding.speler.geenHost":
    "No host found. Check the code and whether you are on the same wifi.",
  "verbinding.speler.kiesNaam": "Choose your name",
  "verbinding.speler.kiesNaamUitleg":
    "Choose the name the host has prepared for you.",
  "verbinding.speler.wacht":
    "You are connected. Wait until the host admits you.",
  "verbinding.speler.binnen": "You are in.",
  "verbinding.speler.sessie": "Evening: {naam}",
  "verbinding.speler.wissel": "Switch player",
  "verbinding.speler.evenGeduld": "This usually takes a few seconds.",
  "verbinding.speler.mislukt": "Could not connect",
  "verbinding.speler.andereCode": "Enter another code",
  "verbinding.speler.opnieuw": "Try again",
  "verbinding.speler.deelname": "You join as {naam}.",
  "verbinding.speler.geweigerd.naam":
    "This name is not in the player list.",
  "verbinding.speler.geweigerd.bezet":
    "This name was already chosen by someone else.",
  "verbinding.speler.geweigerd.afgelopen": "This evening is already over.",
  "verbinding.speler.geweigerd.host": "This code belongs to the host.",
  "verbinding.speler.geweigerd.scherm": "This code is for a screen.",
  "verbinding.speler.geweigerd.geweigerd":
    "The host did not admit you.",
  "verbinding.speler.geweigerd.onbekend":
    "The host could not admit you.",
  "verbinding.speler.geenCode": "Ask the host for the code or the QR.",
  "verbinding.speler.geenNaam":
    "The host has not prepared any names yet.",
  "verbinding.speler.verbonden": "Connected",
  "verbinding.speler.wachtOpHost": "Waiting for the host",
  "verbinding.speler.opnieuwVerbinden": "Reconnect",
  "verbinding.speler.proef": "Send a test message",
  "verbinding.speler.proefKlaar": "The host received your message.",
  "verbinding.speler.proefVerstuurd": "Sent. Wait for a reply.",
  "verbinding.proef.ontvangen": "Test message from {naam} received.",
  "verbinding.proef.leeg": "No test message yet.",

  "verbinding.scherm.titel": "Screen",
  "verbinding.scherm.meta": "Projection · lobby",
  "verbinding.scherm.intro":
    "Enter the code shown on the host screen. This screen then follows the evening.",
  "verbinding.scherm.code": "Room code",
  "verbinding.scherm.verbinden": "Connect",
  "verbinding.scherm.wacht": "Waiting for the host",
  "verbinding.scherm.wachtGoedkeuring":
    "Waiting for approval on the host screen.",
  "verbinding.scherm.geenSessie": "No evening has started yet.",
  "verbinding.scherm.status": "Status: {status}",
  "verbinding.scherm.spelers": "{aantal} players",
  "verbinding.scherm.resultaten": "{aantal} results",
  "verbinding.scherm.opnieuw": "Reconnect",
  "verbinding.scherm.volledig": "Full screen",
  "verbinding.scherm.codeFout":
    "That code is not correct. Ask the host for the code.",
  "verbinding.scherm.geenCode": "Ask the host for the code.",
} as const satisfies Record<string, Bericht>;

registreerTeksten(verbindingTekstenEn, "en");
