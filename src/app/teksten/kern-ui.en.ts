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
  "hub.tools.minder": "Only my package",
  "hub.tools.meer": "More helpers ({aantal})",
  "hub.tools.toonMinder": "Show less",
  "hub.tools.uitleg.start":
    "Pick a helper. You can start anywhere. The app makes a draft package that you save later.",
  "hub.tools.uitleg.bruikbaar": "These helpers are part of your package.",
  "hub.tools.uitleg.alles":
    "Every helper in the app. Open one and set it up right away.",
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

  "tip.stopModus":
    "Stops this mode and returns to the overview. Your work is kept.",
  "tip.sessieVerwijderen":
    "Removes this session with all answers and notes from this device.",
  "tip.wisAlles":
    "Removes all packages, sessions and settings from this device. This cannot be undone.",

  "vorm.tip.verwijderRecord":
    "Removes this part from the helper. You can add it again later.",
  "vorm.tip.verwijderTool":
    "Removes this helper from the challenge. The challenge itself stays.",
  "vorm.tip.verwijderOpdracht":
    "Removes the whole challenge with all its helpers.",

  "instellingen.tooltips": "Help on fields and buttons",
  "instellingen.tooltips.uitleg":
    "Turn this off if the question marks and floating help get in your way. The documentation stays available.",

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
  "tool.modus.terug": "Back to the dashboard",
  "tool.modus.bewaar": "Save as a file",
  "tool.modus.open": "Play this package",
  "tool.modus.bewaard": "The package is in your downloads.",
  "tool.modus.instellen": "Go to the editor",
  "tool.modus.instellen.titel": "Set up {naam}",
  "tool.modus.instellen.uitleg":
    "Change this helper here. The view below updates right away.",
  "tool.modus.instellen.open": "Set up helper",
  "tool.modus.instellen.klaar": "Done",
  "tool.modus.open.uitleg":
    "Start a session with this package. You pick the players and your role next.",

  "modus.start": "Start",
  "modus.editen": "Editing",
  "modus.spelen": "Playing",
  "modus.afterparty": "Afterparty",
  "modus.context": "{modus}: {naam}",
  "modus.verlaat.spelen": "Stop playing",
  "modus.verlaat.editen": "Stop editing",
  "modus.verlaat.afterparty": "Stop the afterparty",
  "modus.confirm.spelen":
    "Stop playing? The evening is paused and stays saved.",
  "modus.confirm.editen":
    "Stop editing? The package stays saved at the bottom of your start page.",
  "modus.confirm.afterparty":
    "Stop the afterparty? The evening moves to the archive.",
  "modus.klaar.spelen": "The evening is paused. You can continue editing.",
  "modus.klaar.editen": "You stopped editing. Your package is ready.",
  "modus.klaar.afterparty": "The evening is in the archive.",

  "dashboard.titel": "Dashboard",
  "dashboard.pot": "Pot",
  "dashboard.potVan": "of {bedrag}",
  "dashboard.spelers": "Players",
  "dashboard.afgevallen": "eliminated",
  "dashboard.opdrachten": "Challenges",
  "dashboard.opdracht": "Challenge {nummer}",
  "dashboard.nu": "Now playing",
  "dashboard.volgende": "Next",
  "dashboard.geenActief": "No challenge is active yet.",
  "dashboard.status.teDoen": "To do",
  "dashboard.status.bezig": "Active",
  "dashboard.status.klaar": "Done",
  "dashboard.status.overgeslagen": "Skipped",
  "dashboard.naarBediening": "Go to the controls",
  "dashboard.startDeze": "Start this mission",
  "dashboard.opdrachtStart": "Start",
  "dashboard.opdrachtStop": "Stop",
  "dashboard.opdrachtOpen": "Open",
  "dashboard.bewerk": "Edit this package",
  "dashboard.bewerk.uitleg":
    "The evening pauses and your progress is kept. Resume it later from Home.",
  "dashboard.bewerk.klaar":
    "The evening is paused. Edit the package and resume it later from Home.",
  "dashboard.bewerk.geenPakket":
    "This package is no longer loaded. Import it again to edit it.",
  "dashboard.stop": "Stop playing",
  "dashboard.afronden": "Finish the evening",
  "dashboard.afrondenConfirm":
    "Finish the evening? You go to the afterparty next.",
  "dashboard.geenOpdrachten":
    "This package has no challenges and no run sheet yet.",
  "dashboard.klaarVan": "{klaar} of {totaal} challenges done",
  "dashboard.uitleg":
    "Choose what you see on the right, collapse a panel with the arrow and use the buttons at the bottom to edit, stop or finish.",
  "dashboard.delen.titel": "Choose which panels are visible",
  "dashboard.delen.dashboard": "Dashboard",
  "dashboard.delen.panelen": "Panels",
  "dashboard.paneel.spelleider": "Run sheet",
  "dashboard.paneel.timer": "Timer",
  "dashboard.paneel.code": "Code",
  "dashboard.paneel.mol": "Roles",
  "dashboard.paneel.portofoon": "Walkie-talkie",
  "dashboard.paneel.hoofdkwartier": "Headquarters",
  "dashboard.paneel.schermen": "Screens",
  "dashboard.paneel.test": "Test",
  "dashboard.paneel.executie": "Execution",
  "dashboard.paneel.herinneringen": "Memories",
  "dashboard.paneel.deelnemers": "Participants",
  "dashboard.delen.uitleg":
    "Turn panels on or off. The choice stays on this device.",
  "dashboard.deel.timer": "Event timer",
  "dashboard.deel.nu": "Playing now",
  "dashboard.deel.pot": "Pot",
  "dashboard.deel.spelers": "Players",
  "dashboard.deel.opdrachten": "Challenges",
  "dashboard.deel.penningmeester": "Treasurer",
  "dashboard.deel.afvallers": "Eliminated",
  "dashboard.deel.acties": "Buttons at the bottom",
  "dashboard.paneel.lobby": "Lobby and room code",
  "dashboard.paneel.fallback": "No connection?",
  "dashboard.verbonden": "Connected",
  "dashboard.los": "Not connected",

  "hub.editen.titel": "You are editing",
  "hub.editen.intro":
    "Your package is ready. Test it, change it, and start the evening when you are happy.",
  "hub.editen.open": "Open the package",
  "hub.editen.bewerk": "Edit the text",
  "hub.editen.start": "Start the evening",
  "hub.editen.stop": "Stop editing",
  "hub.editen.geenTools": "This package uses no helpers yet.",
  "hub.editen.andere": "Other packages",
  "hub.editen.andereUitleg":
    "You work on one package at a time. The other packages stay here and are kept.",
  "hub.editen.opdrachten": "Challenges in this package",
  "hub.editen.geenOpdrachten": "This package has no challenges yet.",
  "hub.editen.naarOpdracht": "Open the challenge",

  "afterparty.titel": "Afterparty",
  "afterparty.intro":
    "Everything you did together, in one place. Watch it, present it or save it.",
  "afterparty.tijdlijn": "The timeline",
  "afterparty.tijdlijnUitleg":
    "From the start to the last event, in order of time.",
  "afterparty.leeg": "There is nothing to talk about yet.",
  "afterparty.samenvatting": "The evening in numbers",
  "afterparty.pot": "In the pot: {bedrag}",
  "afterparty.gebeurtenissen": { one: "{aantal} event", other: "{aantal} events" },
  "afterparty.afvallers": "Eliminated: {namen}",
  "afterparty.geenAfvallers": "No one was eliminated.",
  "afterparty.herinneringen": "Memories",
  "afterparty.herinneringenUitleg":
    "Watch the messages, recordings and other moments that were saved during the evening.",
  "afterparty.opnieuw": "Play the evening again",
  "afterparty.opnieuwConfirm":
    "Play the same evening again with the same players? The result and the pot start empty.",
  "afterparty.stop": "Stop the afterparty",
} as const satisfies Record<string, Bericht>;

registreerTeksten(kernUiTekstenEn, "en");
