/**
 * De schermen op de spelleiderspagina en in het projectievenster.
 * Geen puntkomma's en geen em dashes in de teksten.
 */
import { registreerTeksten } from "../../core/i18n";
import type { Bericht } from "../../core/i18n/types";

export const schermenTeksten = {
  "schermen.meta": "Schermen · projectie",
  "schermen.titel": "Schermen",
  "schermen.intro":
    "Zet scènes op het grote scherm en bedien de avond vanaf je laptop.",
  "schermen.geen.titel": "Geen schermen in dit pakket",
  "schermen.geen.tekst":
    "Voeg een Schermen-blok toe aan een opdracht. Daarna verschijnen je scènes hier.",
  "schermen.kies.titel": "Kies je show",
  "schermen.kies.uitleg":
    "Dit pakket heeft meer dan één Schermen-blok. Kies welke je nu draait.",
  "schermen.kies.start": "Start deze show",
  "schermen.start": "Start de show",
  "schermen.start.uitleg":
    "De eerste scène staat klaar. Open daarna de projectie op je tweede scherm.",
  "schermen.problemen.titel": "Let op",
  "schermen.problemen.uitleg":
    "De show kan starten, maar deze scènes vragen nog aandacht.",
  "schermen.status.nu": "Nu",
  "schermen.status.hierna": "Hierna",
  "schermen.status.einde": "Einde van de show",
  "schermen.status.zwart": "Zwart beeld",
  "schermen.status.pauze": "Pauze",
  "schermen.status.auto": "Automatisch over {seconden}s",
  "schermen.status.wacht": "Wacht op jou",
  "schermen.knop.volgende": "Volgende",
  "schermen.knop.vorige": "Vorige",
  "schermen.knop.zwart": "Zwart",
  "schermen.knop.herstel": "Toon weer",
  "schermen.knop.pauze": "Pauze",
  "schermen.knop.hervat": "Hervat",
  "schermen.knop.projectie": "Projectie openen",
  "schermen.knop.stop": "Stop de show",
  "schermen.stop.bevestig":
    "De show stoppen? Het scherm blijft op de laatste scène staan.",
  "schermen.projectie.verbonden": "Projectie verbonden",
  "schermen.projectie.geen": "Projectie niet gevonden",
  "schermen.popup.titel": "Het tweede venster werd geblokkeerd",
  "schermen.popup.tekst":
    "Je browser houdt nieuwe vensters tegen. Sta pop-ups toe voor deze site, of gebruik een van de routes hieronder.",
  "schermen.popup.knop": "Open in nieuw tabblad",
  "schermen.popup.qr": "Of open deze link op een ander apparaat.",
  "schermen.popup.kopieer": "Kopieer de link",
  "schermen.popup.gekopieerd": "Link gekopieerd.",
  "schermen.notitie": "Notitie",
  "schermen.notitie.geen": "Geen notitie bij deze scène.",
  "schermen.lijst.titel": "Scènes",
  "schermen.lijst.uitleg":
    "Kies een scène om hem meteen te tonen. Scènes zonder showvolgorde zijn handmatig.",
  "schermen.lijst.handmatig": "handmatig",
  "schermen.geluid.titel": "Geluid",
  "schermen.geluid.aan": "Geluid aan",
  "schermen.geluid.uit": "Geluid stil",
  "schermen.geluid.test": "Geluid testen",
  "schermen.geluid.geblokkeerd":
    "Geluid start pas na een klik. Klik op het scherm of op Geluid testen.",
  "schermen.geluid.klaar": "Geluid werkt.",
  "schermen.auto.titel": "Automatisch",
  "schermen.auto.door": "Ook door na een uitslag of executie",
  "schermen.auto.uit": "De presentator bepaalt elke volgende scène.",
  "schermen.wakker.tip":
    "Deze browser kan het scherm niet wakker houden. Zet het scherm zelf op niet slapen.",
  "schermen.toetsen":
    "Spatie of pijl rechts is volgende, pijl links is vorige, B is zwart.",
  "schermen.scherm.link": "Link voor het projectiescherm",
  "schermen.scherm.uitleg":
    "Open deze link op een ander apparaat op dezelfde wifi. De spelleider laat het scherm toe.",
  "schermen.leeg": "Deze scène heeft nog geen inhoud.",
  "schermen.beeld.fout": "Beeld ontbreekt: {naam}",
  "schermen.scene.timer": "Timer",
  "schermen.scene.timer.uitleg": "De klok van M09 komt hier.",
  "schermen.scene.executie": "De executie",
  "schermen.scene.uitslag": "De uitslag",
  "schermen.scene.uitslagWacht": "De uitslag is nog niet onthuld.",
  "schermen.scene.rang": "Rang",
  "schermen.scene.speler": "Speler",
  "schermen.scene.score": "Score",
  "schermen.wacht": "Even geduld...",
  "schermen.volledig": "Volledig scherm",
  "schermen.volledig.hint":
    "Klik op het scherm voor volledig beeld. Daarna blijft het zo.",
  "schermen.voet": "De presentator houdt de regie.",

  "schermen.soort.kleur": "Kleur",
  "schermen.soort.tekst": "Tekst",
  "schermen.soort.beeld": "Beeld",
  "schermen.soort.timer": "Timer",
  "schermen.soort.testuitslag": "Testuitslag",
  "schermen.soort.executie": "Executie",
  "schermen.soort.vrij": "Vrij",
} as const satisfies Record<string, Bericht>;

registreerTeksten(schermenTeksten);
