import { registreerTeksten } from "../../core/i18n";
import type { Bericht } from "../../core/i18n/types";

export const spelUiTekstenGroepenEn = {
  "spel.groepen.confirm.verwijder": "Delete group \"{naam}\"? The group score goes too.",
  "spel.groepen.titel": "Groups and channels",
  "spel.groepen.intro": "Each group has its own channel name, radio channel and score. Points from one group never touch another.",
  "spel.groepen.maak": {
    "one": "Make {aantal} group",
    "other": "Make {aantal} groups",
  },
  "spel.groepen.planning": "The plan says {teams} teams. Create them to manage a channel name and a score per group. The layout lives in the session, so a reload or a second window sees the same groups.",
  "spel.groepen.spelers.titel": "Players and their group",
  "spel.groepen.spelers.uitleg": "Only members of a group see that group's radio channel. Without a group, a player gets no group chat.",
  "spel.groepen.geen.spelers": "This package has no players yet.",
  "spel.groepen.aria.speler": "Group of {naam}",
  "spel.groepen.geen": "No group",
  "spel.groepen.nieuw": "New group",
  "spel.groepen.nieuw.placeholder": "Red team",
  "spel.groepen.kanaalnaam": "Channel name",
  "spel.groepen.kanaal.placeholder": "Leave empty for an automatic channel name",
  "spel.groepen.voeg": "Add group",
  "spel.groepen.aria.groep": "Group {nummer}: {naam}",
  "spel.groepen.groep": "Group {nummer}",
  "spel.groepen.papier": "On paper",
  "spel.groepen.kanaal": "Channel name {kanaal}",
  "spel.groepen.spelers": "Players",
  "spel.groepen.nog.geen": "No players yet.",
  "spel.groepen.aria.min": "Minus one point for group {nummer}",
  "spel.groepen.aria.plus": "Plus one point for group {nummer}",
  "spel.groepen.stand": "Score of group {nummer}",
  "spel.groepen.wijzig": "Change name or channel",
  "spel.groepen.naam": "Name of group {nummer}",
  "spel.groepen.kanaal.van": "Channel name of group {nummer}",
  "spel.groepen.papier.punten": "Paper points for group {nummer}",
  "spel.groepen.online": "Back online",
  "spel.groepen.papier.verder": "Continue on paper",
  "spel.groepen.papier.samen": "Merge paper points",
  "spel.groepen.verwijder": "Delete group {nummer}",
  "spel.groepen.stand.titel": "Score",
  "spel.groepen.koploper.gedeeld": "Joint leader",
  "spel.groepen.koploper": "Leader",
  "spel.groepen.koploper.regel": "{soort}: {naam} with {punten} points.",
  "spel.groepen.stand.leeg": "No groups in the score yet.",
  "spel.groepen.regel": "{naam} · {punten} points · channel name {kanaal}",
  "spel.groepen.op.papier": " · on paper",
  "spel.groepen.max": "One evening fits at most {maximum} groups.",

  // Treasure hunt
} as const satisfies Record<string, Bericht>;

registreerTeksten(spelUiTekstenGroepenEn, "en");
