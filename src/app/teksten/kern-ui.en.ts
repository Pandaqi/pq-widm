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
} as const satisfies Record<string, Bericht>;

registreerTeksten(kernUiTekstenEn, "en");
