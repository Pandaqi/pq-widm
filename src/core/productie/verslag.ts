import type { ProductieDefinitie, ProductieState } from "./types";
function formatteerKlok(ms: number): string {
  const datum = new Date(ms);
  return `${String(datum.getHours()).padStart(2, "0")}:${String(
    datum.getMinutes(),
  ).padStart(2, "0")}`;
}
export function schrijfLogboek(state: ProductieState): string {
  const regels = [
    "# Logboek",
    "",
    "Wat er gebeurde, wat er misging en wat je volgende keer anders doet.",
    "",
    "## Productie",
    "",
    `- Groep: ${state.groep} spelers`,
    `- Teams: ${state.teams}`,
    `- Presentatoren: ${state.presentatoren}`,
    "",
    "## Tijdlijn",
    "",
  ];
  if (state.log.length === 0) {
    regels.push("Nog geen regels. Vink een taak of checklistpunt af.");
  } else {
    for (const regel of state.log) {
      regels.push(`- ${formatteerKlok(regel.tijd)} ${regel.tekst}`);
    }
  }
  if (state.papier.length > 0) {
    regels.push("", "## Papieren groepen", "");
    for (const groep of state.papier) {
      regels.push(
        `- ${groep.groep}: ${groep.score} punten${groep.notitie ? ` (${groep.notitie})` : ""}`,
      );
    }
  }
  return `${regels.join("\n")}\n`;
}

export function schrijfTerugblik(
  definitie: ProductieDefinitie,
  state: ProductieState,
): string {
  const afgevinkt = Object.values(state.checklist).filter(Boolean).length;
  const totaal = Object.keys(state.checklist).length;
  return [
    "# Terugblik",
    "",
    `*${definitie.naam}${definitie.locatie ? ` · ${definitie.locatie}` : ""}*`,
    "",
    "## Wat duurde langer",
    "",
    state.terugblik.duurder || "Nog niet ingevuld.",
    "",
    "## Wat werkte niet",
    "",
    state.terugblik.werkteNiet || "Nog niet ingevuld.",
    "",
    "## Wat doe je volgende keer anders",
    "",
    state.terugblik.volgendeKeer || "Nog niet ingevuld.",
    "",
    "## Cijfers",
    "",
    `- Opdrachten: ${definitie.draaiboek.length}`,
    `- Groep: ${state.groep} spelers, ${state.teams} teams, ${state.presentatoren} presentatoren`,
    `- Checklist: ${afgevinkt} van ${totaal}`,
    `- Proefdraaien: ${state.proef.klaar ? "klaar" : "nog niet klaar"}`,
    `- Logregels: ${state.log.length}`,
    "",
  ].join("\n");
}

/**
 * Leest een bewaarde stand veilig in. Een kapot veld valt terug op de basis,
 * zodat een oude of half geschreven stand de avond niet blokkeert.
 */
