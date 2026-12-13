import type { Bericht } from "../../core/i18n/types";

export const spelUiTekstenBiechtOpname = {
  "spel.biechtopname.meta": "Biecht",
  "spel.biechtopname.intro":
    "Spreek voor jezelf uit. De groep ziet dit pas terug in de afterparty.",
  "spel.biechtopname.vraag": "De vraag",
  "spel.biechtopname.jouw": "Jouw biecht",
  "spel.biechtopname.speler": "Speler",
  "spel.biechtopname.tekst": "Je biecht",
  "spel.biechtopname.tekst.placeholder": "Typ wat je wilt vertellen.",
  "spel.biechtopname.tekst.bewaar": "Bewaar deze biecht",
  "spel.biechtopname.opnemen.uitleg":
    "Neem jezelf op. Een opname duurt hoogstens {duur} en blijft op dit apparaat.",
  "spel.biechtopname.opnemen.video": "Video opnemen",
  "spel.biechtopname.opnemen.audio": "Audio opnemen",
  "spel.biechtopname.opnemen.stop": "Stop met opnemen ({seconden}s)",
  "spel.biechtopname.opnemen.geen":
    "Deze browser kan geen opname maken.",
  "spel.biechtopname.opnemen.toegang":
    "De browser geeft geen toegang tot je camera of microfoon.",
  "spel.biechtopname.opnemen.leeg":
    "De opname is leeg. Probeer het opnieuw.",
  "spel.biechtopname.bewaar": "Bewaar deze biecht",
  "spel.biechtopname.opnieuw": "Opnieuw opnemen",
  "spel.biechtopname.bevestigd": "Je biecht is bewaard.",
  "spel.biechtopname.anoniem":
    "Je naam wordt pas bij de onthulling aan de groep getoond.",
  "spel.biechtopname.afterparty":
    "Deze biecht komt terug in de afterparty.",
  "spel.biechtopname.lijst": "Jouw biechten",
  "spel.biechtopname.leeg": "Je hebt nog geen biecht opgenomen.",
  "spel.biechtopname.soort.video": "Video",
  "spel.biechtopname.soort.audio": "Audio",
  "spel.biechtopname.soort.tekst": "Tekst",
  "spel.biechtopname.verwijder": "Verwijder",
  "spel.biechtopname.verwijder.vraag":
    "Deze biecht verwijderen? Dat kan niet terug.",
  "spel.biechtopname.verwijderd": "De biecht is verwijderd.",
  "spel.biechtopname.fout.bewaren":
    "De opname bewaren lukt niet in deze browser.",
  "spel.biechtopname.fout.tekst": "De biecht bewaren lukt niet.",
  "spel.biechtopname.fout.verwijderen":
    "De biecht verwijderen lukt niet.",
} as const satisfies Record<string, Bericht>;
