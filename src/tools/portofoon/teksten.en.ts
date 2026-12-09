import { registreerTeksten } from "../../core/i18n";
/**
 * English texts for the radio tool. The keys match the Dutch module one to one.
 */
import type { Bericht } from "../../core/i18n/types";

export const portofoonTekstenEn = {
  "portofoon.meta": "Built-in tool · connection",
  "portofoon.titel": "Radio",
  "portofoon.intro":
    "A temporary chat for this session. When you stop it, nothing is left.",

  "portofoon.paneel.titel": "The radio",
  "portofoon.paneel.leeg":
    "Your package has no Radio block yet. Add one if you want to chat.",
  "portofoon.paneel.start": "Start the radio",
  "portofoon.paneel.legUit":
    "Start \"{naam}\" to open a temporary channel. Players see it on their phone as soon as they are allowed in.",
  "portofoon.paneel.namenZichtbaar": "Names visible",
  "portofoon.paneel.verwijderVraag":
    "Remove {naam} from the channel? They cannot join again without new approval.",
  "portofoon.paneel.stop": "Stop the radio",
  "portofoon.paneel.stopVraag":
    "Stop the radio? All messages disappear and players can no longer chat.",
  "portofoon.paneel.open": "Channel open",
  "portofoon.paneel.gesloten": "Channel closed",
  "portofoon.paneel.kanaal": "Channel",
  "portofoon.paneel.alleKanalen": "All channels",
  "portofoon.paneel.geenGroepKanaal": "No group",
  "portofoon.paneel.kanaalSessie": "the room code of this session",
  "portofoon.paneel.wisKanaalVraag":
    "Clear the messages of this channel? The members stay in the channel.",
  "portofoon.paneel.anoniem": "Anonymous",
  "portofoon.paneel.max": "At most {aantal} messages per player",
  "portofoon.paneel.onbeperkt": "Unlimited messages",
  "portofoon.paneel.snelheid": "At most {aantal} per minute",
  "portofoon.paneel.geschiedenis": "{aantal} earlier messages for a late joiner",
  "portofoon.paneel.deelnemers": "Members",
  "portofoon.paneel.geenDeelnemers": "Nobody has joined yet.",
  "portofoon.paneel.berichten": "Messages",
  "portofoon.paneel.geenBerichten": "There are no messages yet.",
  "portofoon.paneel.bericht": "{aantal} message",
  "portofoon.paneel.berichtenAantal": "{aantal} messages",
  "portofoon.paneel.demp": "Mute",
  "portofoon.paneel.ontdemp": "Let them join again",
  "portofoon.paneel.verwijder": "Remove from channel",
  "portofoon.paneel.gedempt": "muted",
  "portofoon.paneel.wis": "Clear channel",
  "portofoon.paneel.wisVraag":
    "Clear all messages? The members stay in the channel.",
  "portofoon.paneel.sluit": "Close channel",
  "portofoon.paneel.sluitVraag":
    "Close the channel? Nobody can send a message after that. The messages stay until you stop.",
  "portofoon.paneel.export": "Export transcript",
  "portofoon.paneel.exportKlaar": "The transcript is downloaded.",
  "portofoon.paneel.uitlegAnoniem":
    "Players see only a colour and a symbol. You see the names here.",
  "portofoon.paneel.uitlegModeratie":
    "You are the moderator. There is no automatic filter.",
  "portofoon.paneel.nodig": "Start the connection in the lobby first.",
  "portofoon.paneel.geenVerbinding":
    "The chat works locally, but other devices are not reachable now.",

  "portofoon.speler.titel": "Radio",
  "portofoon.speler.jij": "You",
  "portofoon.speler.anoniem": "Anonymous",
  "portofoon.speler.systeem": "System",
  "portofoon.speler.eerder": "Earlier messages",
  "portofoon.speler.niks": "No messages yet. Type something to begin.",
  "portofoon.speler.placeholder": "Type a message",
  "portofoon.speler.stuur": "Send",
  "portofoon.speler.teLang": "Too long",
  "portofoon.speler.nog": "You have {aantal} messages left.",
  "portofoon.speler.nogEen": "You have 1 message left.",
  "portofoon.speler.op": "You have reached your maximum.",
  "portofoon.speler.gedempt":
    "The host muted you. You cannot join for a while.",
  "portofoon.speler.gesloten": "The host closed the channel.",
  "portofoon.speler.gestopt": "This radio has stopped.",
  "portofoon.speler.verzonden": "Sent",
  "portofoon.speler.ontvangen": "Received by the host",
  "portofoon.speler.bijIedereen": "With everyone",
  "portofoon.speler.bijAantal": "With {aantal} of {totaal}",
  "portofoon.speler.wachtrij": "{aantal} messages wait for a connection.",
  "portofoon.speler.inWachtrij": "Your message is in the queue.",
  "portofoon.speler.geenBevestiging":
    "No confirmation from the host. Try again.",
  "portofoon.speler.meldingenAan": "Notifications on",
  "portofoon.speler.meldingenUit": "Notifications off",
  "portofoon.speler.meldingenGeweigerd":
    "Notifications are blocked in your browser.",
  "portofoon.speler.snelheid": "Slow down. Try again in {seconden} seconds.",
  "portofoon.speler.kanaal": "Your channel: {naam}",
  "portofoon.speler.geenKanaal":
    "You are not in a group yet. Ask the host to put you in a group.",
  "portofoon.speler.offline":
    "No connection. Your message stays as a draft until the connection returns.",
  "portofoon.speler.verwijder": "Remove",
  "portofoon.speler.verwijderd": "Your message is removed.",
  "portofoon.speler.verwijderFout": "You cannot remove this message anymore.",
  "portofoon.speler.eigenBericht": "You wrote",
  "portofoon.speler.max": "Maximum reached",
  "portofoon.speler.leeg": "Type a message first.",

  "portofoon.view.titel": "Radio",
  "portofoon.view.intro":
    "The radio is a chat inside a session. Start it in the host panel and it appears on the phone of every allowed player.",
  "portofoon.view.start": "Open the host panel",
  "portofoon.view.uitleg":
    "The host stores the messages and can mute, remove, clear and close. Without a network only the chat between windows on the same device works.",
  "portofoon.view.kanaal": "Channel",
  "portofoon.view.anoniem": "Anonymous",
  "portofoon.view.max": "Maximum messages",
  "portofoon.view.geschiedenis": "History",
  "portofoon.view.snelheid": "Speed",
  "portofoon.view.moderatie": "Moderation",
} as const satisfies Record<string, Bericht>;

registreerTeksten(portofoonTekstenEn, "en");
