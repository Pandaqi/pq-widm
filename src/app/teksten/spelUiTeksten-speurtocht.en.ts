import { registreerTeksten } from "../../core/i18n";
import type { Bericht } from "../../core/i18n/types";

export const spelUiTekstenSpeurtochtEn = {
  "spel.speurtocht.fout.foto": "Saving the photo does not work in this browser.",
  "spel.speurtocht.fout.code": "That is not correct.",
  "spel.speurtocht.gehaald": "Reached.",
  "spel.speurtocht.kies.foto": "Choose an image as proof.",
  "spel.speurtocht.foto.groot": "The photo is larger than 20 MB. Shrink it and try again.",
  "spel.speurtocht.fout.hint": "The hint is not available.",
  "spel.speurtocht.geen.gps": "This browser has no GPS. Type the code.",
  "spel.speurtocht.locatie.bezig": "Getting location…",
  "spel.speurtocht.geen.locatie": "No permission for your location. Type the code.",
  "spel.speurtocht.geen.scan": "Scanning is not possible here. Type the code from the QR card.",
  "spel.speurtocht.camera.bezig": "Starting camera…",
  "spel.speurtocht.geen.qr": "No QR found. Type the code.",
  "spel.speurtocht.camera.fout": "The camera does not work. Type the code from the QR card.",
  "spel.speurtocht.meta": "Treasure hunt",
  "spel.speurtocht.voortgang": "{gehaald} of {totaal} checkpoints reached.",
  "spel.speurtocht.klok": "The clock is at {tijd}.",
  "spel.speurtocht.checkpoint": "Checkpoint {nummer} of {totaal}",
  "spel.speurtocht.locatie": "Location: {lat}, {lon} · radius {radius} m",
  "spel.speurtocht.foto": "Photo as proof",
  "spel.speurtocht.foto.alt": "Chosen photo as proof",
  "spel.speurtocht.foto.uitleg": "This checkpoint asks for a photo. The host can also release it.",
  "spel.speurtocht.code": "Code",
  "spel.speurtocht.controleer": "Check",
  "spel.speurtocht.gps": "Use my location",
  "spel.speurtocht.scan": "Scan QR",
  "spel.speurtocht.hint": "Hint",
  "spel.speurtocht.vrij": "Release",
  "spel.speurtocht.klaar.titel": "All checkpoints are reached.",
  "spel.speurtocht.klaar.tekst": "Report to the host for the next challenge.",
  "spel.speurtocht.gehaald.titel": "Reached",
  "spel.speurtocht.via": "via {via}",
  "spel.speurtocht.bewijs.alt": "Photo proof for {naam}",

  // Hints
} as const satisfies Record<string, Bericht>;

registreerTeksten(spelUiTekstenSpeurtochtEn, "en");
