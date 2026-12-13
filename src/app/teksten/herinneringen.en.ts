import { registreerTeksten } from "../../core/i18n";
/**
 * The memory timeline and the afterparty.
 */
import type { Bericht } from "../../core/i18n/types";

export const herinneringenTekstenEn = {
  "herinneringen.meta": "Session · memories",
  "herinneringen.titel": "Memories",
  "herinneringen.intro":
    "Everything that happened during the evening, gathered on one timeline. Chat, results and key moments stay in this session.",
  "herinneringen.leeg":
    "There is nothing to look back on yet. Start a tool or let players chat.",
  "herinneringen.start": "Start the presentation",
  "herinneringen.presentatie": "Start the presentation",
  "herinneringen.export": "Export timeline",
  "herinneringen.bekijk": "View this moment",
  "herinneringen.eerder":
    "{aantal} earlier moments are in the full list.",
  "herinneringen.alles": "All {aantal} memories",
  "herinneringen.allesTitel": "All memories",
  "herinneringen.chat": "Chat",
  "herinneringen.log": "Log",
  "herinneringen.resultaat": "Result",
  "herinneringen.test": "Test",
  "herinneringen.opname": "Recording",
  "herinneringen.molboekje": "Mole book",
  "herinneringen.afterparty.titel": "Afterparty",
  "herinneringen.afterparty.hint":
    "Arrows switch, space pauses, Escape closes.",
  "herinneringen.afterparty.vorige": "Previous",
  "herinneringen.afterparty.volgende": "Next",
  "herinneringen.afterparty.pauze": "Pause",
  "herinneringen.afterparty.speel": "Play",
  "herinneringen.afterparty.sluit": "Close",
  "herinneringen.afterparty.teller": "{huidig} of {totaal}",
  "herinneringen.afterparty.klaar": "That was the evening.",
  "herinneringen.export.klaar": "The timeline has been downloaded.",
  "afterparty.galerij.meta": "Afterparty · media",
  "afterparty.galerij.titel": "Gallery",
  "afterparty.galerij.intro":
    "All photos, videos and recordings of the evening in one place. View them large or download them.",
  "afterparty.galerij.leeg":
    "No photos, videos or recordings were shared.",
  "afterparty.galerij.teller": "{aantal} files",
  "afterparty.galerij.tellerEen": "1 file",
  "afterparty.galerij.presentatie": "Presentation",
  "afterparty.galerij.download": "Download",
  "afterparty.galerij.downloadAlles": "Download all",
  "afterparty.galerij.bezig": "Downloading.",
  "afterparty.galerij.klaar": "{aantal} files downloaded.",
  "afterparty.galerij.klaarEen": "1 file downloaded.",
  "afterparty.galerij.mist": "Not all files are available anymore.",
  "afterparty.galerij.open": "View {naam} large",
  "afterparty.galerij.alt": "{naam}, shared by {speler}",
  "afterparty.galerij.van": "By {naam}",
  "afterparty.galerij.cijfer": "Grade {cijfer}",
  "afterparty.galerij.winnaar": "Winner",
  "afterparty.galerij.soort.foto": "Photo",
  "afterparty.galerij.soort.video": "Video",
  "afterparty.galerij.soort.audio": "Audio",
  "afterparty.galerij.opname": "Recording",
  "afterparty.galerij.inzending": "Submission",
  "afterparty.galerij.presentatieTitel": "Media of the evening",
  "afterparty.galerij.vorige": "Previous",
  "afterparty.galerij.volgende": "Next",
  "afterparty.galerij.sluit": "Close",
  "afterparty.galerij.hint": "Arrows switch, Escape closes.",
  "afterparty.galerij.geenBestand": "This file is not available anymore.",
  "afterparty.galerij.nietBeschikbaar": "Not available",
  "afterparty.biechten.titel": "Confessions",
  "afterparty.biechten.uitleg":
    "Everything players recorded for themselves along the way, with the question.",
  "afterparty.biechten.leeg": "Nobody recorded a confession.",
  "afterparty.biechten.anoniem": "Anonymous",
  "afterparty.biechten.geenBestand": "The recording is not available anymore.",
  "afterparty.biechten.verborgen":
    "{aantal} confessions wait for you to reveal them.",
  "afterparty.biechten.toon": "Show these confessions",
  "afterparty.biechten.verberg": "Hide them again",
  "afterparty.biechten.wacht":
    "These confessions stay hidden until you reveal them.",
  "afterparty.biechten.soort.video": "Video",
  "afterparty.biechten.soort.audio": "Audio",
  "afterparty.biechten.soort.tekst": "Text",
  "afterparty.molboekjes.meta": "Afterparty · mole books",
  "afterparty.molboekjes.titel": "Mole books",
  "afterparty.molboekjes.uitleg":
    "Every note and suspicion per player, exactly as they wrote it down.",
  "afterparty.molboekjes.telling": "{spelers} players · {notities} notes",
  "afterparty.molboekjes.prive": "reasons stay private",
  "afterparty.molboekjes.export": "Export mole books",
  "afterparty.molboekjes.leeg": "There are no mole books with notes yet.",
  "afterparty.molboekjes.notities": "Notes",
  "afterparty.molboekjes.verdenkingen": "Suspicions",
  "afterparty.molboekjes.heleAvond": "Whole evening",
  "afterparty.molboekjes.geld": "Money: {bedrag}",
  "afterparty.molboekjes.stem": "Vote: {stem}",
  "afterparty.molboekjes.stemmen": "{aantal} votes",
  "afterparty.molboekjes.ronde": "Round {nummer}",
} as const satisfies Record<string, Bericht>;

registreerTeksten(herinneringenTekstenEn, "en");
