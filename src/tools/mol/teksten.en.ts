import { registreerTeksten } from "../../core/i18n";
/**
 * English texts for the mole tool. The keys match the Dutch module one to one.
 */
import type { Bericht } from "../../core/i18n/types";

export const molTekstenEn = {
  "mol.meta": "Built-in tool · secret",
  "mol.titel": "Roles",
  "mol.view.titel": "Roles and secrets",
  "mol.view.intro":
    "This tool stores who the mole is, which hints exist and which secret challenges are running. Players see only their own role and their own secrets.",
  "mol.view.start": "Open the host panel",
  "mol.view.uitleg":
    "Start the roles in the host panel. The app then makes a code for each player. The player types that code on the role check page and sees only their own result. Without a connection you use the phone round above.",
  "mol.view.naam": "Name",
  "mol.view.rolcheck": "Role check",
  "mol.view.molpost": "Mole post",
  "mol.view.hints": "Hints",
  "mol.view.hulpmiddelen": "Jokers and exemptions",
  "mol.view.codes": "Codes per player",
  "mol.view.molpostlimiet": "Questions per challenge",
  "mol.view.hintsAantal": "Number of hints",
  "mol.view.geheimenAantal": "Number of secret challenges",
  "mol.view.problemen": "Watch out",
  "mol.view.aan": "Yes",
  "mol.view.uit": "No",
  "mol.view.molinfo": "Extra info for the mole",
  "mol.view.uitlegTitel": "How it works",
  "mol.view.stap1.titel": "1. Everyone checks their own role",
  "mol.view.stap1.tekst":
    "Each player sees whether they are the mole or a candidate. You can hand out codes or simply pass the phone around. Both work without internet.",
  "mol.view.stap2.titel": "2. The mole sees extra information",
  "mol.view.stap2.tekst":
    "Fill in Molinfo in the settings of this helper. That text appears right away with the role of the mole. A candidate never sees it.",
  "mol.view.stap3.titel": "3. Secret information during the game",
  "mol.view.stap3.tekst":
    "Make a Secret property with For = the mole. The mole then sees it on their own screen. Mole post also lets the mole ask a question anonymously.",
  "mol.view.rond.meta": "Roles · on one device",
  "mol.view.rond.titel": "Pass the phone around",
  "mol.view.rond.uitleg":
    "Everything works on one device. Give the phone to each player. They tap their own name and see only their own role. Then pass the phone on.",
  "mol.view.rond.namen": "Players",
  "mol.view.rond.namen.uitleg":
    "Separated by a pipe, a comma or a new line.",
  "mol.view.rond.molvraag": "Who is the mole?",
  "mol.view.rond.mol.uitleg":
    "Pick the player who is the mole. This name stays on this device only.",
  "mol.view.rond.kies": "Pick the mole",
  "mol.view.rond.leeg": "Add at least one player and pick the mole.",
  "mol.view.rond.start": "Pass the phone around",
  "mol.view.rond.stop": "Stop the round",
  "mol.view.rond.opnieuw": "Start again",
  "mol.view.rond.geef": "Give the phone to {naam}",
  "mol.view.rond.wacht": "Let {naam} press the button.",
  "mol.view.rond.toon": "Show my role",
  "mol.view.rond.volgende": "Next player",
  "mol.view.rond.afronden": "Done with the last player",
  "mol.view.rond.klaar":
    "Everyone has had a turn. Give the phone back to the host.",
  "mol.view.rond.teller": "Player {huidig} of {totaal}",
  "mol.view.rond.mol": "You are the mole",
  "mol.view.rond.kandidaat": "You are a candidate",
  "mol.view.rond.molinfo": "Only for you",
  "mol.view.rond.geheim": "Your secret challenge",
  "mol.view.rond.beloning": "Reward",
  "mol.view.rond.straf": "Penalty",
  "mol.view.rond.privacy":
    "Do not let anyone look and press the next button afterwards.",

  "mol.paneel.titel": "The mole",
  "mol.paneel.leeg":
    "Your package has no Mole block yet. Add one if you want to use roles and secrets.",
  "mol.paneel.start": "Start the mole",
  "mol.paneel.legUit":
    "Start \"{naam}\" to make codes and prepare the secrets. Players then see only their own role.",
  "mol.paneel.stop": "Stop the mole",
  "mol.paneel.stopVraag":
    "Stop the mole? The codes, the mole post and the secrets disappear from the session.",
  "mol.paneel.nodig": "Start the connection in the lobby first.",
  "mol.paneel.geenVerbinding":
    "The role check works locally, but other devices are not reachable now.",
  "mol.paneel.status": "The mole is active. You see everything, the projector sees nothing.",

  "mol.paneel.rolcheck.titel": "Role check",
  "mol.paneel.rolcheck.uitleg":
    "Each player has their own code. Hand the code over in person or print the join card. The player opens the role check page and sees only their own role. On one device you use the Pass the phone around button.",
  "mol.paneel.rolcheck.tonen": "Show codes",
  "mol.paneel.rolcheck.verbergen": "Hide codes",
  "mol.paneel.rolcheck.nieuweCodes": "Make new codes",
  "mol.paneel.rolcheck.nieuweCodesVraag":
    "Make new codes? The old codes stop working.",
  "mol.paneel.rolcheck.kaart": "Role card",
  "mol.paneel.rolcheck.printRol": "Print role cards",
  "mol.paneel.rolcheck.printJoin": "Print join cards",
  "mol.paneel.rolcheck.bestand": "Personal file",
  "mol.paneel.rolcheck.codeVoor": "Code for {naam}",
  "mol.paneel.rolcheck.uitlegCodes":
    "The code never appears in the URL and never on the projector.",
  "mol.paneel.rolcheck.uitScherm":
    "This code belongs to {naam}. Keep the screen to yourself.",

  "mol.paneel.molinfo.titel": "Mole information",
  "mol.paneel.molinfo.uitleg":
    "The mole sees this text right away with their own role. Candidates never see it.",

  "mol.paneel.molpost.titel": "Mole post",
  "mol.paneel.molpost.uitleg":
    "Players ask a question. You see who asked and can answer as the mole or as yourself. The player never sees who answered.",
  "mol.paneel.molpost.leeg": "There are no questions yet.",
  "mol.paneel.molpost.opdracht": "Current challenge",
  "mol.paneel.molpost.opdrachtUitleg":
    "The limit counts per player per challenge. Choose the challenge that runs now.",
  "mol.paneel.molpost.van": "From {naam}",
  "mol.paneel.molpost.antwoord": "Your answer",
  "mol.paneel.molpost.antwoordKnop": "Answer as the mole",
  "mol.paneel.molpost.verwijder": "Remove question",
  "mol.paneel.molpost.verwijderVraag":
    "Remove this question? The player will not see it again.",
  "mol.paneel.molpost.beantwoord": "Answered",
  "mol.paneel.molpost.open": "Open",

  "mol.paneel.hints.titel": "Hints",
  "mol.paneel.hints.uitleg":
    "A hint arrives on time or when you release it. A hint with a cost asks for confirmation and costs the player a joker.",
  "mol.paneel.hints.leeg": "This package has no hints.",
  "mol.paneel.hints.geef": "Release",
  "mol.paneel.hints.overslaan": "Skip",
  "mol.paneel.hints.voor": "For {naam}",
  "mol.paneel.hints.kosten": "{aantal} joker",
  "mol.paneel.hints.kostenMeer": "{aantal} jokers",
  "mol.paneel.hints.betaal": "Who pays?",
  "mol.paneel.hints.vrij": "Released",
  "mol.paneel.hints.betaald": "Paid by {naam}.",
  "mol.paneel.hints.kiesBetaler":
    "Choose who pays the joker for this hint.",
  "mol.paneel.hints.teWeinig":
    "{naam} has {heeft} jokers, needs {nodig}.",
  "mol.paneel.hints.teWeinigEen":
    "{naam} has 1 joker, needs {nodig}.",
  "mol.paneel.hints.wacht": "Wait for the time",
  "mol.paneel.hints.overgeslagen": "Skipped",
  "mol.paneel.hints.automatisch": "Automatic",
  "mol.paneel.hints.handmatig": "Manual",

  "mol.paneel.geheimen.titel": "Secret challenges",
  "mol.paneel.geheimen.uitleg":
    "A secret challenge goes only to the player who must do it. Fill in the mole at For to give the mole extra information. The player reports it and you confirm whether it worked.",
  "mol.paneel.geheimen.leeg": "This package has no secret challenges.",
  "mol.paneel.geheimen.stuur": "Send to player",
  "mol.paneel.geheimen.geslaagd": "Success",
  "mol.paneel.geheimen.mislukt": "Failed",
  "mol.paneel.geheimen.open": "Open",
  "mol.paneel.geheimen.gemeld": "The player reports that it is done.",
  "mol.paneel.geheimen.voor": "For",
  "mol.paneel.geheimen.beloning": "Reward",
  "mol.paneel.geheimen.straf": "Penalty",
  "mol.paneel.geheimen.nogniet": "Not sent yet",

  "mol.paneel.jokers.titel": "Jokers and exemptions",
  "mol.paneel.jokers.uitleg":
    "Every change gets a line in the log. That keeps the ledger fair.",
  "mol.paneel.jokers.reden": "Reason",
  "mol.paneel.jokers.handmatig": "Manual",
  "mol.paneel.jokers.joker": "Joker",
  "mol.paneel.jokers.vrijstelling": "Exemption",
  "mol.paneel.jokers.plus": "One more",
  "mol.paneel.jokers.min": "One less",
  "mol.paneel.jokers.leeg": "There are no players yet.",
  "mol.paneel.jokers.teller": "{jokers} jokers · {vrijstellingen} exemptions",
  "mol.paneel.jokers.printJoker": "Print joker cards",
  "mol.paneel.jokers.printVrijstelling": "Print exemption cards",
  "mol.paneel.jokers.printUitleg":
    "You print only cards for tokens that players have now.",

  "mol.paneel.export.metGeheimen": "Export with secrets",
  "mol.paneel.export.uitleg":
    "The normal session export leaves out codes and secrets. This button stores everything, so keep it for yourself.",
  "mol.paneel.export.klaar": "The session with secrets is downloaded.",

  "mol.speler.titel": "Your role and secrets",
  "mol.speler.rolcheck.titel": "Your role",
  "mol.speler.rolcheck.uitleg":
    "Hold the button to see your role. Do not let anyone look with you.",
  "mol.speler.rolcheck.houd": "Hold to see your role",
  "mol.speler.rolcheck.verberg": "Hide",
  "mol.speler.rolcheck.mol": "You are the mole",
  "mol.speler.rolcheck.kandidaat": "You are a candidate",
  "mol.speler.rolcheck.openbaar": "Your role is visible. Hide it when you are done.",
  "mol.speler.rolcheck.uit": "The host turned the role check off.",
  "mol.speler.rolcheck.molinfo": "Only for you as the mole",

  "mol.speler.molpost.titel": "Mole post",
  "mol.speler.molpost.uitleg":
    "Ask the mole a question. The host passes it on. You see the answer without knowing who sent it.",
  "mol.speler.molpost.placeholder": "Type your question",
  "mol.speler.molpost.stuur": "Send",
  "mol.speler.molpost.leeg": "You have no question yet.",
  "mol.speler.molpost.nog":
    "You have {aantal} questions left for this challenge: {opdracht}.",
  "mol.speler.molpost.op": "You have reached your maximum.",
  "mol.speler.molpost.antwoord": "Answer",
  "mol.speler.molpost.wacht": "Wait for an answer",
  "mol.speler.molpost.offline":
    "The host is not connected. Your question stays as a draft.",

  "mol.speler.hints.titel": "Hints",
  "mol.speler.hints.leeg": "There are no hints for you yet.",
  "mol.speler.hints.kosten": "Costs {aantal} joker",
  "mol.speler.hints.kostenMeer": "Costs {aantal} jokers",
  "mol.speler.hints.neem": "Take this hint",
  "mol.speler.hints.vrij": "Released",
  "mol.speler.hints.wacht": "Not released yet",
  "mol.speler.hints.teWeinig":
    "You have {heeft} jokers, you need {nodig}. Ask the host for help.",
  "mol.speler.hints.teWeinigEen":
    "You have 1 joker, you need {nodig}. Ask the host for help.",

  "mol.speler.geheimen.titel": "Secret challenge",
  "mol.speler.geheimen.leeg": "There is no secret challenge for you yet.",
  "mol.speler.geheimen.gedaan": "I did it",
  "mol.speler.geheimen.gemeld": "Reported. The host still confirms.",
  "mol.speler.geheimen.geslaagd": "Success",
  "mol.speler.geheimen.mislukt": "Failed",
  "mol.speler.geheimen.open": "Still running",
  "mol.speler.geheimen.beloning": "Reward",
  "mol.speler.geheimen.straf": "Penalty",

  "mol.speler.jokers": "{aantal} joker",
  "mol.speler.jokersMeer": "{aantal} jokers",
  "mol.speler.vrijstellingen": "{aantal} exemption",
  "mol.speler.vrijstellingenMeer": "{aantal} exemptions",
  "mol.speler.niks":
    "The host has not started the mole yet. You see nothing here until that happens.",

  "mol.rol.titel": "Check your role",
  "mol.rol.intro":
    "You want to know if you are the mole, without anyone looking. Type your code or open your personal file. You see only your own result.",
  "mol.rol.online.titel": "With a code",
  "mol.rol.online.uitleg":
    "Fill in the room code of the evening and your own code. The host sends back only your role.",
  "mol.rol.kamer": "Room code",
  "mol.rol.code": "Your code",
  "mol.rol.controleer": "Check",
  "mol.rol.wacht": "Waiting for the host.",
  "mol.rol.geenAntwoord":
    "The host does not answer. Check the room code and try again.",
  "mol.rol.fout": "This code does not belong to a player.",
  "mol.rol.geenKamer": "Fill in the room code of the evening.",
  "mol.rol.geenCode": "Fill in your own code.",
  "mol.rol.offline.titel": "With a file",
  "mol.rol.offline.uitleg":
    "The host can give you a personal `.widm-rol` file. Open it here. The file belongs to one player only.",
  "mol.rol.bestand": "Open your role file",
  "mol.rol.bestandFout":
    "This file is not a valid role file. Ask the host for a new file.",
  "mol.rol.resultaat.mol": "You are the mole",
  "mol.rol.resultaat.kandidaat": "You are a candidate",
  "mol.rol.verberg": "Hide again",
  "mol.rol.weer": "Check another role",
  "mol.rol.privacy":
    "Close this page or press Hide when you are done. The role is not in the address bar.",
  "mol.rol.uitleg":
    "A role check is a secret for fun, not security. Anyone who studies the session well can see connections.",
  "mol.rol.bestandVoor": "File for {naam}",
  "mol.rol.sessie": "Session {id}",
  "mol.rol.molinfo": "Only for you as the mole",

  "mol.uitslag.maximum": "You have asked all your questions for this challenge.",
  "mol.uitslag.kosten": "You do not have enough jokers for this hint.",
  "mol.uitslag.leeg": "Type something first.",
  "mol.uitslag.teLang": "That is too long. Make it shorter.",
  "mol.uitslag.uit": "This mole post is off.",
  "mol.uitslag.onbekend": "This does not belong to this session.",
  "mol.uitslag.nietJouw": "This is not for you.",
  "mol.uitslag.alVrij": "This hint is already released.",
  "mol.uitslag.overgeslagen": "This hint is skipped.",
  "mol.uitslag.alBeantwoord": "This question is already answered.",
} as const satisfies Record<string, Bericht>;

registreerTeksten(molTekstenEn, "en");
