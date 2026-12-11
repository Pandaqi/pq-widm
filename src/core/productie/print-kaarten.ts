import type { WidmPakket } from "../widm/types";
import type { ProductieDefinitie } from "./types";
import { escapeHtml, geld, kop } from "./print-hulp";
export function briefgeld(): string {
  const briefjes = [50, 100, 250, 500]
    .flatMap((bedrag) => [1, 2])
    .map(
      (nummer, index) => `<section class="briefje snijlijn">
      <p class="merk">PQ WIDM · speelgeld</p>
      <p class="bedrag">${geld(
        [50, 100, 250, 500][Math.floor(index / 2)] ?? 50,
      )}</p>
      <p class="klein">Alleen voor dit spel. Geen echt geld.</p>
    </section>`,
    )
    .join("");
  return `<div class="vel">${briefjes}</div>
  <p class="snijhint">Knip langs de stippellijnen. Gebruik stevig papier.</p>`;
}

export function jokers(
  pakket: WidmPakket,
  definitie: ProductieDefinitie,
): string {
  const kaarten = Array.from({ length: 8 }, (_, index) => {
    const code = `J-${String(index + 1).padStart(2, "0")}`;
    return `<section class="kaart joker snijlijn">
      <p class="merk">Joker</p>
      <p class="groot">Joker</p>
      <p class="code">${code}</p>
      <p class="klein">Lever deze kaart in bij de spelleider.</p>
    </section>`;
  }).join("");
  return `${kop(
    pakket,
    "Jokers",
    `Acht jokers per vel · ${definitie.naam}`,
  )}${kaarten}
  <p class="snijhint">Knip langs de stippellijnen.</p>`;
}

export function vrijstellingen(): string {
  const soorten = [
    ["Groen", "De houder is veilig bij de executie."],
    ["Zwart", "De houder wijst iemand anders aan."],
    ["Groep", "De houder beschermt het eigen team."],
  ] as const;
  return `<div class="vel">${soorten
    .map(
      ([naam, uitleg]) => `<section class="kaart vrijstelling snijlijn vrij--${naam.toLowerCase()}">
      <p class="merk">Vrijstelling</p>
      <p class="groot">${naam}</p>
      <p>${uitleg}</p>
    </section>`,
    )
    .join("")}</div>
  <p class="snijhint">Knip langs de stippellijnen.</p>`;
}

export function enveloppen(): string {
  const doelen = ["Molbrief", "Hint 1", "Hint 2", "Opdracht", "Reserve"];
  return `<div class="vel">${doelen
    .map(
      (doel) => `<section class="envelop vouw">
      <p class="merk">Envelop</p>
      <p class="groot">${escapeHtml(doel)}</p>
      <p class="klein">Vouw hier dicht.</p>
    </section>`,
    )
    .join("")}</div>
  <p class="vouwhint">Vouw langs de stippellijn en plak de rand dicht.</p>`;
}

export function molboekjesHtml(
  pakket: WidmPakket,
  definitie: ProductieDefinitie,
  namen: boolean,
): string {
  const spelers = pakket.spelers.map((speler, index) => ({
    naam: namen ? speler.naam : `Speler ${index + 1}`,
  }));
  const boekjes = spelers
    .map(
      (speler) => `<section class="kaart boekje">
      <p class="merk">Molboekje · ${escapeHtml(pakket.naam)}</p>
      <h2>${escapeHtml(speler.naam)}</h2>
      <p class="klein">Schrijf alleen voor jezelf. De spelleider leest dit niet.</p>
      <table class="rondes">
        <thead><tr><th>Ronde</th><th>Wie verdenk je?</th><th>Waarom?</th></tr></thead>
        <tbody>${Array.from({ length: 4 }, (_, index) =>
          `<tr><td>${index + 1}</td><td></td><td></td></tr>`,
        ).join("")}</tbody>
      </table>
      <p class="klein">Eind: wie is de mol?</p>
      <div class="lijn"></div>
    </section>`,
    )
    .join("");
  return `${kop(
    pakket,
    "Molboekjes",
    `Eén per speler · ${definitie.naam} · A5`,
  )}
  <p class="vouwhint">Vouw de lijn en niet de tekst.</p>
  ${boekjes}`;
}

export function testformulieren(pakket: WidmPakket): string {
  const blokken: string[] = [];
  const sleutel: string[] = [];
  for (const opdracht of pakket.opdrachten) {
    for (const tool of opdracht.tools) {
      if (tool.type !== "test") continue;
      for (const [index, record] of tool.records.entries()) {
        const antwoorden = Array.isArray(record.waarden.antwoorden)
          ? record.waarden.antwoorden.map(String)
          : [];
        blokken.push(`<section class="kaart vraag">
          <p class="nummer">Vraag ${index + 1} · ${escapeHtml(opdracht.naam)}</p>
          <h2>${escapeHtml(record.naam)}</h2>
          ${
            antwoorden.length > 0
              ? `<ol class="antwoorden">${antwoorden
                  .map(
                    (antwoord) =>
                      `<li><span class="vakje"></span>${escapeHtml(antwoord)}</li>`,
                  )
                  .join("")}</ol>`
              : '<div class="lijn"></div>'
          }
        </section>`);
        sleutel.push(
          `<li><strong>${index + 1}.</strong> ${escapeHtml(record.naam)}: ${escapeHtml(
            String(record.waarden.correct ?? ""),
          )}</li>`,
        );
      }
    }
  }
  return `${kop(
    pakket,
    "Testformulieren",
    "Voor de papieren modus. Eén vel per speler.",
  )}
  <p class="snijhint">Knip de antwoordvakjes uit of laat ze staan.</p>
  ${blokken.join("") || '<p class="leeg">Dit pakket heeft geen test.</p>'}
  ${
    sleutel.length > 0
      ? `<section class="kaart sleutel"><p class="nummer">Alleen voor de spelleider</p><h2>Correctiesleutel</h2><ol>${sleutel.join("")}</ol></section>`
      : ""
  }`;
}

export function naamkaartjes(pakket: WidmPakket, definitie: ProductieDefinitie): string {
  const namen = [
    ...pakket.spelers.map((speler) => ({
      naam: speler.naam,
      rol: speler.team ?? "Speler",
    })),
    ...definitie.crew.map((lid) => ({
      naam: lid.naam,
      rol: lid.rol || "Crew",
    })),
  ];
  return `<div class="vel">${namen
    .map(
      (item) => `<section class="kaart naamkaart vouw">
      <p class="merk">${escapeHtml(item.rol)}</p>
      <p class="groot">${escapeHtml(item.naam)}</p>
      <p class="klein">Vouw dubbel en zet hem op.</p>
    </section>`,
    )
    .join("")}</div>
  <p class="vouwhint">Vouw langs de stippellijn.</p>`;
}

export function bordjes(): string {
  const bordjes = [
    ["De test", "Iedereen naar zijn plek."],
    ["De executie", "Niet doorspoelen."],
    ["De briefing", "Luister naar de spelleider."],
    ["Volg de pijl", "De volgende opdracht is deze kant op."],
  ] as const;
  return `<div class="vel">${bordjes
    .map(
      ([titel, onder]) => `<section class="kaart bord snijlijn">
      <p class="groot">${escapeHtml(titel)}</p>
      <p>${escapeHtml(onder)}</p>
    </section>`,
    )
    .join("")}</div>
  <p class="snijhint">Knip langs de stippellijnen.</p>`;
}

