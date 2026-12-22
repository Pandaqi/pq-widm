import { registreerTeksten } from "../../core/i18n";
/**
 * The quiz on the host screen, the player's phone and the projector.
 * No semicolons and no em dashes in the texts.
 */
import type { Bericht } from "../../core/i18n/types";

export const testTekstenEn = {
  "test.meta": "Quiz · results",
  "test.titel": "The quiz",
  "test.csv.rang": "Rank",
  "test.csv.speler": "Player",
  "test.csv.score": "Score",
  "test.csv.goed": "Correct",
  "test.csv.fout": "Wrong",
  "test.csv.leeg": "Blank",
  "test.csv.tijd": "Time",
  "test.csv.troeven": "Power-ups",
  "test.intro":
    "Start the quiz, follow who is done and reveal the result afterwards. The answers stay on the player's phone until they are in.",
  "test.geenSessie.titel": "No evening yet",
  "test.geenSessie.tekst":
    "Start a session first. After that you will find the quiz from your package here.",
  "test.geenTest.titel": "No quiz in this package",
  "test.geenTest.tekst":
    "Add a Quiz to a challenge in your package. The quiz needs questions with answers.",
  "test.kies.titel": "Choose a quiz",
  "test.kies.uitleg":
    "This package has more than one quiz. Choose which one you want to run now.",
  "test.kies.start": "Start this quiz",
  "test.config.vragen": "{aantal} questions",
  "test.config.vragen.een": "1 question",
  "test.config.tijd": "Maximum {tijd}",
  "test.config.punten": { one: "{aantal} point per correct answer", other: "{aantal} points per correct answer" },
  "test.config.straf": "{aantal} points deducted per wrong answer",
  "test.config.troeven": "{aantal} power-ups per player",
  "test.config.troeven.een": "1 power-up per player",
  "test.config.geenTijd": "No time limit",
  "test.problemen.titel": "Note",
  "test.problemen.uitleg":
    "The quiz can start, but these questions do not count or need extra attention.",
  "test.controle.titel": "Review the questions and correct answers",
  "test.controle.goed": "Correct answer: {antwoord}",
  "test.controle.geen": "none",
  "test.actief.titel": "Quiz running",
  "test.actief.uitleg":
    "Players answer the questions on their own device. You only see the progress.",
  "test.actief.voortgang": "{klaar} of {aantal} players done",
  "test.actief.vraag": "Question {nummer} of {aantal}",
  "test.actief.klaar": "Done",
  "test.actief.bezig": "In progress",
  "test.actief.wacht": "Not started yet",
  "test.actief.geenSpelers":
    "No players have joined yet. Open the lobby or let everyone join.",
  "test.start": "Start the quiz",
  "test.sluit": "Close the quiz",
  "test.sluit.uitleg":
    "Closing makes the answers final. Players who are not done get empty answers.",
  "test.sluit.bevestig":
    "Close the quiz? Players can no longer change anything after this.",
  "test.onthul": "Reveal the result",
  "test.onthul.uitleg":
    "Players may now see their own score and the ranking. The mole stays secret.",
  "test.onthul.bevestig":
    "Reveal the result? You cannot go back to the waiting state after this.",
  "test.onthuld.klaar": "The result is on the players and on the screen.",
  "test.openSpeler": "Open a player",
  "test.openGedeeld": "Play on this device",
  "test.openScherm": "Open the screen",
  "test.los.open": "Open standalone quiz",
  "test.los.kopieer": "Copy standalone link",
  "test.los.gekopieerd": "Standalone link copied.",
  "test.los.kopieerFout":
    "Copying failed. Open the link and copy it from the address bar.",
  "test.los.uitleg":
    "The standalone link works without a room. The player chooses a name, takes the quiz and hands in the result file afterwards.",
  "test.los.startHint":
    "Start the quiz and share the standalone link afterwards. Players do not need a room.",
  "test.los.titel": "Standalone quiz",
  "test.los.laden": "The quiz is loading.",
  "test.los.kiesUitleg":
    "Choose your name. You take the quiz without a room. Your answers stay on this device.",
  "test.los.eigenNaam": "Your name",
  "test.los.doorgaan": "Continue",
  "test.los.ongeldig": "This link does not contain a valid quiz.",
  "test.los.ongeldigTitel": "This link does not work",
  "test.los.ongeldigUitleg":
    "Ask the host for a new standalone link. You can also join with a room code.",
  "test.import": "Hand in a result",
  "test.import.uitleg":
    "A player without a connection can hand in a result file. The host applies it here right away.",
  "test.import.klaar": "Result from {naam} loaded.",
  "test.import.fout": "This result could not be loaded.",
  "test.import.andereTest": "This file belongs to a different quiz.",
  "test.status.actief": "In progress",
  "test.status.gesloten": "Closed",
  "test.status.onthuld": "Revealed",
  "test.gesloten.titel": "Quiz closed",
  "test.gesloten.uitleg":
    "The answers are fixed. Check the result and reveal it afterwards.",
  "test.uitslag.titel": "Result",
  "test.uitslag.ranglijst": "Ranking",
  "test.uitslag.ranglijst.uitleg":
    "This is where the players stand. The mole is included but cannot be eliminated.",
  "test.uitslag.rang": "Rank",
  "test.uitslag.speler": "Player",
  "test.uitslag.score": "Score",
  "test.uitslag.goed": "Correct",
  "test.uitslag.fout": "Wrong",
  "test.uitslag.leeg": "Empty",
  "test.uitslag.tijd": "Time",
  "test.uitslag.troeven": "Power-ups",
  "test.uitslag.mol": "Mole",
  "test.uitslag.klaar": "Submitted",
  "test.uitslag.nietKlaar": "Not done",
  "test.uitslag.perVraag": "Per question",
  "test.uitslag.perVraag.uitleg":
    "How often each question went well and which wrong answer came back most often.",
  "test.uitslag.balkLabel": "{aantal}% of the players got this right.",
  "test.uitslag.vraag": "Question {nummer}",
  "test.uitslag.percentage": "{aantal}%",
  "test.uitslag.meestFout": "Most chosen wrong answer: {antwoord}",
  "test.uitslag.geenFout": "No wrong answer chosen.",
  "test.uitslag.leegAantal": "{aantal} empty",
  "test.uitslag.teltNiet": "Does not count",
  "test.afvaller.titel": "Eliminated player",
  "test.afvaller.uitleg":
    "The lowest player is eliminated. The mole cannot be eliminated. On a tie, you choose.",
  "test.afvaller.kies": "Choose the eliminated player",
  "test.afvaller.geen": "No eliminated player",
  "test.afvaller.gedeeld": "Shared last place",
  "test.afvaller.gekozen":
    "Your choice is ready. You can still change it until you reveal.",
  "test.afvaller.eerst": "Choose the eliminated player first.",
  "test.afvaller.molOvergeslagen":
    "The mole was at the bottom. The eliminated player moves up one place.",
  "test.afvaller.bevestig": "Send {naam} to the elimination?",
  "test.executie.titel": "To the elimination",
  "test.executie.uitleg":
    "The ranking, the time and the eliminated player are included automatically. You do not need to set anything again.",
  "test.executie.knop": "Start the elimination with this result",
  "test.executie.klaar": "The elimination is on the screen.",
  "test.executie.opnieuw": "New quiz",
  "test.executie.opnieuw.uitleg":
    "Clear this quiz and keep the results in the session. After that you can start a new quiz.",
  "test.download.csv": "Download CSV",
  "test.download.json": "Download JSON",
  "test.print": "Print the result",
  "test.reset": "New quiz",
  "test.reset.bevestig":
    "Remove this quiz from the screen? The results stay saved in the session.",
  "test.log.gestart": "Quiz \"{naam}\" started.",
  "test.log.gesloten": "Quiz \"{naam}\" closed.",
  "test.log.onthuld": "Result of \"{naam}\" revealed.",
  "test.log.afvaller": "{naam} is the eliminated player.",
  "test.log.import": "Result from {naam} for \"{naamTest}\" loaded.",

  "test.speler.meta": "Player · quiz",
  "test.speler.titel": "The quiz",
  "test.speler.intro":
    "Answer the questions at your own pace. You can go back before you submit.",
  "test.speler.start": "Begin the quiz",
  "test.speler.uitleg":
    "You get one question per screen. Your answer stays on this device, even if the connection drops.",
  "test.speler.vraag": "Question {nummer} of {aantal}",
  "test.speler.vorige": "Previous",
  "test.speler.volgende": "Next",
  "test.speler.inleveren": "Submit",
  "test.speler.klaar.titel": "Your answers are in",
  "test.speler.klaar.tekst":
    "Wait for the host. You will see your score as soon as the result comes.",
  "test.speler.klaar.nietVerstuurd":
    "Your answers are on this device but not with the host yet. They go with you as soon as you are connected again.",
  "test.speler.wachtBevestiging":
    "Sent. We are waiting a moment for the host's confirmation.",
  "test.speler.losKlaar":
    "Done. Download your result and give the file to the host.",
  "test.speler.opgeslagen": "Saved on this device.",
  "test.speler.verstuurd": "Sent to the host.",
  "test.speler.nietVerstuurd": "Not sent yet.",
  "test.speler.opnieuw": "Send again",
  "test.speler.download": "Download my result",
  "test.speler.terug": "Back to the lobby",
  "test.speler.download.klaar": "The result file is ready.",
  "test.speler.wissel": "Next player",
  "test.speler.gedeeld":
    "Shared device. Pass the phone to the next player after submitting.",
  "test.speler.gesloten":
    "The host has closed the quiz. Your answers are saved.",
  "test.speler.geenTest": "The host has not started yet.",
  "test.speler.leeg":
    "You have not filled in this question yet. Are you sure?",
  "test.speler.tochVerder": "Continue anyway",
  "test.speler.kiesAntwoord": "Choose an answer.",
  "test.speler.typAntwoord": "Type your answer.",
  "test.speler.getal": "Fill in a number.",
  "test.speler.waar": "True",
  "test.speler.nietWaar": "Not true",
  "test.speler.joker": "Joker",
  "test.speler.joker.uitleg": "The joker gives {punten} extra point.",
  "test.speler.joker.op":
    "Your quiz joker costs a joker from the mole ledger. You have none left.",
  "test.speler.joker.geen":
    "This joker was not used. You have none left in the mole ledger.",
  "test.speler.pasvraag": "Pass",
  "test.speler.pasvraag.uitleg":
    "Skips this question without a penalty. The pass leaves your inventory.",
  "test.speler.verdubbelaar": "Double",
  "test.speler.verdubbelaar.uitleg":
    "Makes a correct answer count twice. The double leaves your inventory.",
  "test.speler.inzet": "Bet",
  "test.speler.inzet.uitleg":
    "Bet {bedrag} on this question. Correct pays double, wrong costs your bet.",
  "test.speler.inzet.geen":
    "You do not have enough money for a bet on this question.",
  "test.speler.spellen.geen":
    "This power-up is not available. Your inventory is used up or you have none.",
  "test.speler.antwoordweg": "Answer gone",
  "test.speler.antwoordweg.uitleg": "Removes one wrong answer.",
  "test.speler.antwoordweg.alleenMeerkeuze":
    "This power-up works only on multiple choice questions.",
  "test.speler.antwoordweg.teWeinig":
    "This power-up works only when at least three answers are still open.",
  "test.speler.overslaan": "Skip",
  "test.speler.overslaan.uitleg":
    "Skips this question. The question counts as not filled in.",
  "test.speler.tijd": "Extra time",
  "test.speler.timer": "Time",
  "test.speler.annuleer": "Cancel",
  "test.speler.tijd.uitleg": "You get {seconden} seconds extra.",
  "test.speler.tijd.geenTijd": "This quiz has no time limit.",
  "test.speler.troefGebruikt": "Power-up used.",
  "test.speler.troefOp": "Power-ups used: {aantal} of {totaal}.",
  "test.speler.troevenTitel": "Power-ups",
  "test.speler.troevenOver": "{aantal} of {totaal} left.",
  "test.speler.hint": "This answer cannot be correct.",
  "test.speler.resultaat.titel": "Your result",
  "test.speler.resultaat.score": "{score} points",
  "test.speler.resultaat.rang": "Rank {rang} of {aantal}",
  "test.speler.resultaat.goed": "{aantal} correct",
  "test.speler.resultaat.fout": "{aantal} wrong",
  "test.speler.resultaat.leeg": "{aantal} not filled in",
  "test.speler.resultaat.tijd": "Time {tijd}",
  "test.speler.resultaat.wacht": "The host has not revealed the result yet.",
  "test.speler.resultaat.geen": "You did not submit this quiz.",
  "test.speler.resultaat.feedback": "Explanation",
  "test.speler.resultaat.goedAntwoord": "Correct",
  "test.speler.resultaat.foutAntwoord": "Wrong",
  "test.speler.resultaat.jouwAntwoord": "Your answer: {antwoord}",
  "test.speler.verlopen": "Time is up. Your answers have been submitted.",
  "test.speler.offline":
    "No connection. You can keep going. Your answers will be sent later.",
  "test.speler.losOpgeslagen":
    "Standalone mode. Your answers stay on this device.",
  "test.speler.opslagfout":
    "Your browser does not save your answers. Keep this page open until you are done.",
  "test.speler.correct": "Correct",
  "test.speler.onjuist": "Not correct",
  "test.speler.uitlegKop": "Explanation",
  "test.speler.score": "Score",

  "test.scherm.titel": "The quiz",
  "test.scherm.wacht": "Waiting for the host",
  "test.scherm.uitleg":
    "The questions are on the phones. This screen only shows the progress.",
  "test.scherm.voortgang": "{klaar} of {aantal} players done",
  "test.scherm.vraag": "Question {nummer} of {aantal}",
  "test.scherm.gesloten": "The quiz is closed",
  "test.scherm.onthuld": "The result",
  "test.scherm.afvaller": "Eliminated player",
  "test.scherm.ranglijst": "Ranking",
  "test.scherm.executie": "To the elimination",
  "test.scherm.geenAfvaller": "No eliminated player",
  "test.scherm.mol": "Mole",
  "test.scherm.punten": "{aantal} points",

  "test.type.meerkeuze": "Multiple choice",
  "test.type.tekst": "Open question",
  "test.type.getal": "Number",
  "test.type.waarne": "True or false",
  "test.winst.meesteGoed": "Most correct answers",
  "test.winst.snelste": "Fastest time",
  "test.winst.minsteFouten": "Fewest mistakes",
} as const satisfies Record<string, Bericht>;

registreerTeksten(testTekstenEn, "en");
