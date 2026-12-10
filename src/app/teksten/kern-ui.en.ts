import { registreerTeksten } from "../../core/i18n";
import type { Bericht } from "../../core/i18n/types";

export const kernUiTekstenEn = {
  "kernui.executie.titel": "Elimination",
  "kernui.executie.status.kandidaat":
    "Candidate {nummer} of {totaal}: {naam}. {kleur}",
  "kernui.executie.status.afvaller": "Eliminated: {namen}.",
  "kernui.executie.status.geenAfvaller": "No one is eliminated this round.",
  "kernui.executie.status.mol": "The mole is {naam}.",
  "kernui.executie.zwart.titel": "Black exemption",
  "kernui.executie.zwart.uitleg":
    "{naam} names a player who is eliminated this round.",
  "kernui.executie.zwart.doelwit": "Target",

  "kernui.spelleider.troefNietBeschikbaar": "That advantage is not available.",
  "kernui.spelleider.lobbyNietBewaard":
    "The lobby could not be saved. The player can still join in this tab.",
  "kernui.spelleider.lobbyWijzigingNietBewaard":
    "The lobby could not be saved. The change only applies in this tab.",

  "kernui.portofoon.bestand.soort": "Choose a photo, a video or an audio file.",
  "kernui.portofoon.bestand.fotosUit":
    "Sending photos is off for this chat.",
  "kernui.portofoon.bestand.videosUit":
    "Sending videos is off for this chat.",
  "kernui.portofoon.bestand.audioUit":
    "Sending audio is off for this chat.",
  "kernui.portofoon.bestand.leeg": "This file is empty.",
  "kernui.portofoon.bestand.teGroot":
    "This file is larger than 50 MB. Make it smaller first.",
  "kernui.portofoon.bestand.beschrijvingNodig":
    "First give a short description of the file.",
  "kernui.portofoon.bestand.nietVerbonden":
    "You can send a file only when you are connected.",
  "kernui.portofoon.bestand.label": "File",
  "kernui.portofoon.bestand.met": "File: {naam}",
  "kernui.portofoon.bestand.kiezen": "Choose a file",
  "kernui.portofoon.bestand.beschrijving":
    "Description for people who cannot see or hear it",
  "kernui.portofoon.bestand.voorbeeld":
    "For example: the blue door with the number 12",
  "kernui.portofoon.bestand.weghalen": "Remove the file",
  "kernui.code.master.uitleg": "Open the active lock without counting an attempt.",
  "kernui.veld.geen": "none",
  "kernui.open": "Open",

  "kernui.tip.uitleg": "Explanation",
  "kernui.tip.docs": "Read more in the documentation",
  "kernui.paneel.inklappen": "Collapse this panel",
  "kernui.paneel.uitklappen": "Expand this panel",
  "kernui.modus.geen": "No active session",
  "kernui.modus.sessie": "Session: {naam}",
  "kernui.modus.pakket": "Package: {naam}",

  "hub.tools.alles": "All helpers",
  "hub.tools.minder": "Only what I can use now",
  "hub.tools.uitleg.bruikbaar":
    "You see only helpers that you can use right now.",
  "hub.tools.uitleg.alles":
    "These helpers work only inside a package. Open one to set it up.",
  "hub.tools.begin": "Start with {naam}",

  "hub.modus.geen.titel": "You are not building a package yet",
  "hub.modus.geen.tekst":
    "Pick a helper. A draft package starts automatically so you can save it later.",
  "hub.modus.pakket.titel": "You are building a package",
  "hub.modus.pakket.tekst":
    "Click a helper to add it to your package.",
  "hub.modus.sessie.titel": "You are playing now",
  "hub.modus.sessie.tekst":
    "Click a helper to use it with the settings from your package.",

  "instellingen.snel.titel": "Quick links",
  "instellingen.snel.uitleg":
    "Choose which helpers always appear in the header. You can pick up to eight.",
  "instellingen.snel.leeg": "You have not picked any quick links yet.",
  "instellingen.snel.kies": "Put {naam} in the header",

  "tool.modus.geen.titel": "This helper is still loose",
  "tool.modus.geen.tekst":
    "Set the helper up here. Want to keep it? Make a package with this helper.",
  "tool.modus.begin": "Make a package with this helper",
  "tool.modus.pakket.titel": "Part of a package",
  "tool.modus.pakket.tekst":
    "This helper uses the settings from your package. Change them in the editor.",
  "tool.modus.sessie.titel": "Session: {naam}",
  "tool.modus.sessie.tekst":
    "You are using this helper in a running session.",
  "tool.modus.concept.titel": "Draft package",
  "tool.modus.concept.tekst":
    "This package grows as you open helpers. Save it as a file or open it on the home page.",
  "tool.modus.bewaar": "Save as a file",
  "tool.modus.open": "Open the package",
  "tool.modus.bewaard": "The package is in your downloads.",
  "tool.modus.instellen": "Set up",
  "tool.modus.instellen.open": "Unfold",
  "tool.modus.instellen.titel": "Set up {naam}",
  "tool.modus.instellen.uitleg":
    "Change this helper here. The view below updates right away.",
  "tool.modus.instellen.klaar": "Done",
} as const satisfies Record<string, Bericht>;

registreerTeksten(kernUiTekstenEn, "en");
