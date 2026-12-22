import { tick } from "svelte";
import type { PaneelDeel } from "./paneel-delen";
import { zetPaneelDeel } from "./paneel-keuze";
import { navigeer } from "./router";

/** Welk bedieningspaneel bij welk hulpmiddel hoort, en hoe je het vindt. */
const PANEEL: Partial<Record<string, { deel: PaneelDeel; klasse: string }>> = {
  timer: { deel: "timer", klasse: ".timer-paneel" },
  code: { deel: "code", klasse: ".code-paneel" },
  schermen: { deel: "schermen", klasse: ".schermen-paneel" },
  test: { deel: "test", klasse: ".test-paneel" },
  executie: { deel: "executie", klasse: ".executie-paneel" },
  mol: { deel: "mol", klasse: ".mol-paneel" },
  portofoon: { deel: "portofoon", klasse: ".portofoon-paneel" },
  hoofdkwartier: { deel: "hoofdkwartier", klasse: ".hq-paneel" },
};

/** Zet de panelen aan die je voor deze hulpmiddelen nodig hebt. */
export function zetBedieningKlaar(types: readonly string[]): void {
  for (const type of types) {
    const paneel = PANEEL[type];
    if (paneel) zetPaneelDeel(paneel.deel, true);
  }
}

/** Wacht tot een element getekend is. Panelen verschijnen niet altijd meteen. */
async function wachtOp(kiezer: string): Promise<HTMLElement | null> {
  await tick();
  for (let poging = 0; poging < 20; poging += 1) {
    const gevonden = document.querySelector<HTMLElement>(kiezer);
    if (gevonden) return gevonden;
    await new Promise((klaar) => setTimeout(klaar, 50));
  }
  return null;
}

/**
 * Breng de spelleider bij de bediening van een opdracht. Heeft een hulpmiddel
 * geen paneel, dan opent zijn eigen pagina.
 */
export async function openBediening(
  types: readonly string[],
  draaiboekId = "",
): Promise<void> {
  zetBedieningKlaar(types);
  const kiezers = types.flatMap((type) => PANEEL[type]?.klasse ?? []);
  if (draaiboekId) {
    zetPaneelDeel("spelleider", true);
    kiezers.unshift(`#draaiboek-${CSS.escape(draaiboekId)}`);
  }
  const doel = kiezers[0] ? await wachtOp(kiezers[0]) : null;
  if (doel) {
    doel.scrollIntoView({ block: "start" });
    doel.setAttribute("tabindex", "-1");
    doel.focus({ preventScroll: true });
  } else if (types[0]) {
    navigeer({ naam: "tool", id: types[0] });
  }
}
