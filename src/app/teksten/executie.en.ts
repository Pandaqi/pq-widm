import { registreerTeksten } from "../../core/i18n";
/**
 * The elimination on the host screen, the projector and the player's own
 * screen. No semicolons and no em dashes in the texts.
 */
import type { Bericht } from "../../core/i18n/types";

export const executieTekstenEn = {
  "executie.meta": "Elimination · ceremony",
  "executie.titel": "The elimination",
  "executie.intro":
    "Take over the ranking, choose the eliminated player and play the ceremony. The mole stays secret until you reveal them.",
  "executie.geen.titel": "No elimination in this package",
  "executie.geen.tekst":
    "Add an Elimination block to a challenge in your package. After that the ceremony is ready here.",
  "executie.kies.titel": "Choose your elimination",
  "executie.kies.uitleg":
    "This package has more than one elimination. Choose which one you run now.",
  "executie.config.titel": "This is how the ceremony runs",
  "executie.config.weergave": "View: {waarde}",
  "executie.config.timing": "Pace: {waarde}",
  "executie.config.afvallers": "Eliminated this round: {aantal}",
  "executie.config.bron": "Result from: {waarde}",
  "executie.config.vrijstelling": "Exemption: {waarde}",
  "executie.config.molregel": "The mole cannot be eliminated",
  "executie.config.molregel.uit": "The mole can be eliminated",
  "executie.config.tijden":
    "{seconden} seconds per player, reveal {onthulling} seconds",
  "executie.weergave.projector": "Projector",
  "executie.weergave.eigenScherm": "Own screen",
  "executie.weergave.handmatig": "Manual",
  "executie.timing.handmatig": "Manual",
  "executie.timing.automatisch": "Automatic",
  "executie.bron.test": "the last quiz",
  "executie.bron.handmatig": "your choice",
  "executie.vrijstelling.geen": "none",
  "executie.vrijstelling.groen": "green, one player is safe",
  "executie.vrijstelling.zwart": "black, the owner chooses",
  "executie.vrijstelling.groep": "group, the winning team stays",
  "executie.privacy.projector":
    "The projector shows every reveal to the whole group. Choose Own screen if the result must stay private.",
  "executie.waarschuwing.bron":
    "No quiz has been revealed yet. The ranking falls back to the player list order. Choose the eliminated player yourself.",
  "executie.waarschuwing.minder":
    "There are fewer candidates than eliminated players.",
  "executie.waarschuwing.groep":
    "A group exemption needs teams in the session. Without teams you choose who is safe.",
  "executie.kandidaten.titel": "The order",
  "executie.kandidaten.uitleg":
    "This is how the candidates come up. The lowest in the ranking is first.",
  "executie.kandidaten.veilig": "safe",
  "executie.kandidaten.afvaller": "eliminated",
  "executie.gedeeld.titel": "Tie",
  "executie.gedeeld.uitleg":
    "More than one candidate is at the bottom. Choose who is eliminated. The app never chooses silently.",
  "executie.afvallerKies.titel": "Choose the eliminated player",
  "executie.afvallerKies.uitleg":
    "Choose who is eliminated yourself. Choosing nobody is also fine, for example in a first round.",
  "executie.afvallerKies.gekozen": "You chose {naam}.",
  "executie.afvallerKies.geen": "You chose no eliminated player.",
  "executie.veiligKies.titel": "Who is safe",
  "executie.veiligKies.uitleg":
    "This player stays for sure and does not appear in the result. The mole always does.",
  "executie.start": "Begin the ceremony",
  "executie.vrijstelling.titel": "Exemptions",
  "executie.vrijstelling.uitleg":
    "These players have an exemption card. Mark them safe here. At the start one exemption comes off their counter.",
  "executie.vrijstelling.knop": "{naam} safe ({aantal})",
  "executie.vrijstelling.note":
    "Without an exemption you can also mark a player safe by hand.",
  "executie.start.uitleg":
    "The names are ready. You control every reveal and can always go back.",
  "executie.start.geblokkeerd":
    "First choose who is eliminated in the tie. After that the ceremony can start.",
  "executie.bezig.titel": "The ceremony is running",
  "executie.status.kandidaat": "Candidate {nummer} of {totaal}",
  "executie.status.afvaller": "Eliminated: {naam}",
  "executie.status.geenAfvaller": "No eliminated player this round",
  "executie.status.mol": "Mole: {naam}",
  "executie.status.molGeheim": "Mole: still secret",
  "executie.status.pauze": "Pause",
  "executie.status.zwart": "Black screen",
  "executie.knop.volgende": "Next",
  "executie.knop.onthul": "Reveal",
  "executie.knop.pauze": "Pause",
  "executie.knop.hervat": "Resume",
  "executie.knop.overslaan": "Skip",
  "executie.knop.ongedaan": "Undo",
  "executie.knop.mol": "Reveal the mole",
  "executie.knop.mol.bevestig":
    "Reveal the mole? This is the end of the evening for the group.",
  "executie.knop.jury": "To the jury",
  "executie.knop.afronden": "Finish the elimination",
  "executie.knop.opnieuw": "New elimination",
  "executie.knop.stop": "Stop the elimination",
  "executie.knop.stop.bevestig":
    "Stop the elimination? The result stays in the session log.",
  "executie.knop.projectie": "Open projection",
  "executie.projectie.verbonden": "Projection connected",
  "executie.projectie.geen": "Projection not found",
  "executie.toetsen":
    "Space is next, P is pause, Ctrl and period is stop.",
  "executie.jury.titel": "The jury",
  "executie.jury.uitleg":
    "The eliminated players point to the mole. The votes stay on this device and never go to the projector.",
  "executie.jury.stem": "Vote from {naam}",
  "executie.jury.klaar": "{aantal} votes in",
  "executie.terugblik.titel": "Recap",
  "executie.terugblik.uitleg":
    "This is the result of the ceremony. The export goes with the session file.",
  "executie.terugblik.afvallers": "Eliminated",
  "executie.terugblik.overgebleven": "Still in the game",
  "executie.terugblik.terugkomers": "Returned",
  "executie.terugblik.geen": "Nobody was eliminated.",
  "executie.terugblik.mol": "The mole is {naam}.",
  "executie.terugblik.molGeheim": "The mole has not been revealed yet.",
  "executie.terugblik.comeback": "Let {naam} return",
  "executie.terugblik.gestopt": "This elimination was stopped.",
  "executie.molbrief.titel": "Mole letter",
  "executie.molbrief.tekst":
    "The mole gets a letter or video. You see it only when the evening is done.",

  "executie.scherm.titel": "The elimination",
  "executie.scherm.intro": "You have voted. The result is in.",
  "executie.scherm.opstelling": "These are the candidates.",
  "executie.scherm.stilte": "A moment of silence.",
  "executie.scherm.afvaller": "The group has spoken.",
  "executie.scherm.jury": "The jury votes.",
  "executie.scherm.mol.titel": "The mole is",
  "executie.scherm.mol.tekst": "This person sabotaged the whole evening.",
  "executie.scherm.terugblik": "Eliminated",
  "executie.scherm.terugblik.leeg": "Nobody was eliminated this round.",
  "executie.scherm.pauze": "A short break.",
  "executie.scherm.wacht": "One moment.",
  "executie.scherm.kandidaat": "Candidate {nummer} of {totaal}",

  "executie.speler.titel": "The result",
  "executie.speler.wacht":
    "The result is in. Wait for the host, then you will see your own screen.",
  "executie.speler.blijft": "You stay.",
  "executie.speler.eruit": "You are out.",
  "executie.speler.uitleg":
    "This screen is only yours. Nobody else sees your result.",
} as const satisfies Record<string, Bericht>;

registreerTeksten(executieTekstenEn, "en");
