import type { WidmPakket } from "../widm";

/**
 * De testloop laat een maker de opdrachten doorlopen zonder echte namen of
 * een echte mol. Het is bewust geen sessie: er wordt niets opgeslagen en er
 * gaat geen netwerkverbinding open.
 */
export interface TestloopStap {
  id: string;
  opdracht: string;
  tool: string;
  toolNaam: string;
  klaar: boolean;
}

export interface Testloop {
  spelers: string[];
  stappen: TestloopStap[];
}

export function maakTestloop(pakket: WidmPakket): Testloop {
  const aantal = Math.max(4, Math.min(8, pakket.spelers.length));
  const spelers = Array.from(
    { length: aantal },
    (_waarde, index) => `Speler ${index + 1}`,
  );

  const stappen: TestloopStap[] = [];
  for (const opdracht of pakket.opdrachten) {
    for (const tool of opdracht.tools) {
      stappen.push({
        id: `${opdracht.id}-${tool.id}`,
        opdracht: opdracht.naam,
        tool: tool.type,
        toolNaam: tool.naam,
        klaar: false,
      });
    }
  }

  return { spelers, stappen };
}

export function testloopSamenvatting(loop: Testloop): string {
  const opdrachten = new Set(loop.stappen.map((stap) => stap.opdracht)).size;
  const tools = loop.stappen.length;
  const laatste = loop.stappen.at(-1);
  const staart = laatste ? ` Laatste stap: ${laatste.toolNaam}.` : "";
  return `${opdrachten} opdrachten, ${tools} tools.${staart}`;
}
