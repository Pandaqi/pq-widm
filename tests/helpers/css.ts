/**
 * Kleine CSS-lezer voor de stijltests. Geen volledige parser: hij kent regels,
 * commentaar en geneste blokken zoals `@media`.
 */

export interface CssRegel {
  selectors: string[];
  inhoud: string;
}

/** De klassen waarbinnen een stijlbestand mag werken. */
const WORTELS: Record<string, string[]> = {
  "afterparty-galerij.css": [".galerij", ".presentatie"],
  "code-paneel.css": [".code-paneel"],
  "editor-pagina.css": [".editor-pagina"],
  "executie-paneel.css": [".executie-paneel"],
  "groepen-paneel.css": [".groepen-paneel"],
  "herinneringen-paneel.css": [".herinneringen", ".herinneringen-lijst", ".afterparty"],
  "hoofdkwartier-paneel.css": [".hq-paneel"],
  "hoofdkwartier-speler.css": [".hq-speler"],
  "hub.css": [".hub"],
  "instellingen.css": [".instellingen"],
  "inzending-view.css": [".inzending-view"],
  "media-view.css": [".media"],
  "mol-paneel.css": [".mol-paneel"],
  "molboekje-view.css": [".molboekje"],
  "pakket-view.css": [".pakket-detail"],
  "portofoon-paneel.css": [".portofoon-paneel"],
  "portofoon-speler.css": [".portofoon-speler"],
  "productie.css": [".productie"],
  "productie-uitvoering.css": [".productie"],
  "scherm.css": [".scherm-pagina"],
  "schermen-paneel.css": [".schermen-paneel"],
  "speler.css": [".speler-pagina"],
  "spelleider.css": [".spelleider-pagina"],
  "spelleider-paneel.css": [".spelleider-paneel"],
  "spelleider-paneel-vervolg.css": [".spelleider-paneel"],
  "spellen-view.css": [".spellen-pane"],
  "speurtocht-view.css": [".speurtocht-view"],
  "test-paneel.css": [".test-paneel"],
  "test-paneel-uitslag.css": [".test-paneel"],
  "test-speler.css": [".test-speler"],
  "test-speler-status.css": [".test-speler"],
  "thema.css": [".thema-pagina"],
  "timer-paneel.css": [".timer-paneel"],
  "tool-route.css": [".tool-route"],
  "vorm-editor.css": [".vorm"],
};

export function wortels(bestand: string): string[] {
  return WORTELS[bestand] ?? [];
}

/** Splitst een selectorlijst op komma's die niet tussen haakjes staan. */
export function splitsSelectors(lijst: string): string[] {
  const delen: string[] = [];
  let diepte = 0;
  let huidig = "";
  for (const teken of lijst) {
    if (teken === "(" || teken === "[") diepte += 1;
    if (teken === ")" || teken === "]") diepte -= 1;
    if (teken === "," && diepte === 0) {
      delen.push(huidig);
      huidig = "";
    } else {
      huidig += teken;
    }
  }
  delen.push(huidig);
  return delen.map((deel) => deel.trim()).filter(Boolean);
}

export function regels(css: string): CssRegel[] {
  const schoon = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@import[^;]+;/g, "");
  const gevonden: CssRegel[] = [];
  // Elk blok zonder genest blok is een gewone regel.
  for (const match of schoon.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const kop = match[1]!.trim();
    if (kop.startsWith("@") || /^(from|to|\d+%)/.test(kop)) continue;
    gevonden.push({ selectors: splitsSelectors(kop), inhoud: match[2]! });
  }
  return gevonden;
}
