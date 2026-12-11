import { t } from "../core/i18n";
import { docsVoorKop, docsVoorRoute } from "./docs-links";
import { leesInstellingen } from "./instellingen";

/**
 * Panelen zijn overal hetzelfde: een `section` met een `.paneel-kop` erin
 * krijgt een pijl in de hoek. De gebruiker kiest zelf welke panelen openstaan.
 * De keuze blijft in deze browser bewaard. Met
 * `data-paneel-standaard="dicht"` begint een druk paneel dicht.
 *
 * Uitlegteksten (`.intro`, `.tool-intro`) verhuizen naar een vraagknop naast
 * de kop. Zo blijft de pagina rustig en staat de uitleg toch bij het onderdeel.
 *
 * De decorator werkt alleen op nieuwe delen. Een timer die elke seconde tekst
 * vervangt, zorgt dus niet voor een nieuwe meting van alle panelen.
 */
const SLEUTEL_UIT = "pqwidm:v1:panelen-uit";
const SLEUTEL_AAN = "pqwidm:v1:panelen-aan";

function leesLijst(sleutel: string): Set<string> {
  try {
    const ruw = localStorage.getItem(sleutel);
    if (!ruw) return new Set();
    const waarde: unknown = JSON.parse(ruw);
    if (!Array.isArray(waarde)) return new Set();
    return new Set(waarde.filter((item): item is string => typeof item === "string"));
  } catch {
    return new Set();
  }
}

function bewaarLijst(sleutel: string, waarden: Set<string>): void {
  try {
    localStorage.setItem(sleutel, JSON.stringify([...waarden]));
  } catch {
    // Zonder opslag werkt inklappen nog steeds, alleen niet na een reload.
  }
}

/**
 * Bouwt een sleutel die uniek is binnen deze pagina. De paginapad voorkomt
 * botsingen tussen twee pagina's met dezelfde kop. Een tweede paneel met
 * dezelfde basis krijgt een nummer.
 */
export function maakPaneelSleutel(
  pad: string,
  basis: string,
  gebruikt: Set<string>,
): string {
  const schoonPad = pad.replace(/\/+$/, "") || "/";
  const schoneBasis = basis.trim().replace(/\s+/g, " ") || "paneel";
  let sleutel = `${schoonPad}::${schoneBasis}`;
  let nummer = 2;
  while (gebruikt.has(sleutel)) {
    sleutel = `${schoonPad}::${schoneBasis}#${nummer}`;
    nummer += 1;
  }
  gebruikt.add(sleutel);
  return sleutel;
}

/**
 * Vergelijkt een kleine kop met de grote titel. Tekens als `·`, streepjes en
 * dubbele spaties tellen niet mee, zodat `Test · resultaten` en `Test
 * resultaten` als hetzelfde gelden.
 */
function schoneKoptekst(tekst: string | null | undefined): string {
  return (tekst ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

/** De titeltekst zonder de vraagknop en zonder de inklapknop. */
function titelTekst(titel: HTMLElement): string {
  const kloon = titel.cloneNode(true) as HTMLElement;
  for (const knop of kloon.querySelectorAll(
    ".paneel-tip, .paneel-inklap, button, a",
  )) {
    knop.remove();
  }
  return schoneKoptekst(kloon.textContent);
}

/** Verbergt een kleine kop die precies hetzelfde zegt als de grote titel. */
function werkDubbeleKop(sectie: HTMLElement, kop: HTMLElement): void {
  const titel = kop.matches("h1, h2, h3")
    ? kop
    : kop.querySelector<HTMLElement>("h1, h2, h3");
  if (!titel) return;

  const waarde = titelTekst(titel);
  const kandidaten = new Set<HTMLElement>();
  for (const kind of sectie.children) {
    if (kind instanceof HTMLElement) kandidaten.add(kind);
  }
  for (const klein of kop.querySelectorAll<HTMLElement>(".meta, .boven")) {
    kandidaten.add(klein);
  }

  for (const klein of kandidaten) {
    if (klein === titel || titel.contains(klein)) continue;
    if (!klein.matches(".meta, .boven")) continue;
    if (klein.closest("button, a")) continue;
    if (klein.dataset.paneelDubbel === undefined && klein.hidden) continue;
    const kleinWaarde = schoneKoptekst(klein.textContent);
    if (!kleinWaarde) continue;
    const dubbel = Boolean(waarde) && kleinWaarde === waarde;
    klein.hidden = dubbel;
    klein.dataset.paneelDubbel = dubbel ? "1" : "0";
  }
}

/** De kop van een paneel: een bestaande kop, een header of de titel zelf. */
function paneelKopVan(sectie: HTMLElement): HTMLElement | null {
  return (
    sectie.querySelector<HTMLElement>(":scope > .paneel-kop") ??
    sectie.querySelector<HTMLElement>(":scope > header.kop, :scope > .kop") ??
    sectie.querySelector<HTMLElement>(":scope > h1, :scope > h2, :scope > h3")
  );
}

/** Een stabiel pad door de DOM, voor panelen zonder eigen id. */
function domPad(element: HTMLElement): string {
  const delen: string[] = [];
  let huidig: HTMLElement | null = element;
  while (huidig && huidig !== document.body) {
    const ouder: HTMLElement | null = huidig.parentElement;
    if (!ouder) break;
    let nummer = 0;
    for (const kind of ouder.children) {
      if (kind === huidig) break;
      if (kind.tagName === huidig.tagName) nummer += 1;
    }
    delen.unshift(`${huidig.tagName.toLowerCase()}:${nummer + 1}`);
    huidig = ouder;
  }
  return delen.join(">");
}

/** De huidige sleutels, zodat een nieuw paneel nooit dezelfde sleutel krijgt. */
function huidigeSleutels(): Set<string> {
  const sleutels = new Set<string>();
  for (const sectie of document.querySelectorAll<HTMLElement>(
    "section[data-paneel-sleutel]",
  )) {
    const sleutel = sectie.dataset.paneelSleutel;
    if (sleutel) sleutels.add(sleutel);
  }
  return sleutels;
}

function maakTip(
  bron: HTMLElement,
  docs: string,
  inTitel = false,
): HTMLSpanElement {
  const tip = document.createElement("span");
  tip.className = inTitel ? "paneel-tip paneel-tip--titel" : "paneel-tip";

  const vraag = document.createElement("button");
  vraag.type = "button";
  vraag.className = "paneel-tip-knop";
  vraag.textContent = "?";
  vraag.setAttribute("aria-label", t("kernui.tip.uitleg"));
  vraag.setAttribute("aria-expanded", "false");

  const box = document.createElement("span");
  box.className = "paneel-tip-box";
  box.setAttribute("role", "tooltip");
  box.hidden = true;

  const uitleg = document.createElement("span");
  uitleg.textContent = bron.textContent?.trim() ?? "";
  const link = document.createElement("a");
  link.href = docs;
  link.target = "_blank";
  link.rel = "noreferrer";
  link.textContent = t("kernui.tip.docs");
  box.append(uitleg, link);

  vraag.addEventListener("click", () => {
    // De pagina kan van taal wisselen terwijl de knop blijft staan.
    uitleg.textContent = bron.textContent?.trim() ?? "";
    link.textContent = t("kernui.tip.docs");
    vraag.setAttribute("aria-label", t("kernui.tip.uitleg"));
    const open = box.hidden;
    sluitAlleTips();
    box.hidden = !open;
    vraag.setAttribute("aria-expanded", String(open));
  });

  tip.append(vraag, box);
  return tip;
}

function openTip(tip: HTMLElement): void {
  const box = tip.querySelector<HTMLElement>(".paneel-tip-box");
  const knop = tip.querySelector<HTMLButtonElement>(".paneel-tip-knop");
  if (!box || !knop) return;
  box.hidden = false;
  knop.setAttribute("aria-expanded", "true");
}

/** Zet de tip in de kop zelf, zodat de vraagknop naast de titel staat. */
function plaatsTitelTip(titel: HTMLElement, tip: HTMLElement): void {
  const naam = (titel.innerText || titel.textContent || "").trim();
  if (naam && !titel.hasAttribute("aria-label")) {
    titel.setAttribute("aria-label", naam);
  }
  titel.append(tip);
}

function sluitAlleTips(): void {
  for (const box of document.querySelectorAll<HTMLElement>(".paneel-tip-box")) {
    box.hidden = true;
    box.parentElement
      ?.querySelector(".paneel-tip-knop")
      ?.setAttribute("aria-expanded", "false");
  }
}

export function startPanelen(): () => void {
  if (typeof document === "undefined") return () => {};

  const uit = leesLijst(SLEUTEL_UIT);
  const aan = leesLijst(SLEUTEL_AAN);
  const debug = new URLSearchParams(window.location.search).has("panelen-debug");
  const klaar = new WeakSet<HTMLElement>();
  const tipsKlaar = new WeakSet<HTMLElement>();
  const wachtSecties = new Set<HTMLElement>();
  const wachtIntros = new Set<HTMLElement>();
  let frame = 0;

  const isDicht = (sectie: HTMLElement, sleutel: string): boolean =>
    uit.has(sleutel) ||
    (sectie.dataset.paneelStandaard === "dicht" && !aan.has(sleutel));

  const bewaarPanelen = (): void => {
    bewaarLijst(SLEUTEL_UIT, uit);
    bewaarLijst(SLEUTEL_AAN, aan);
  };

  const zetKnop = (knop: HTMLButtonElement, dicht: boolean): void => {
    knop.textContent = dicht ? "▼" : "▲";
    knop.setAttribute("aria-expanded", String(!dicht));
    knop.setAttribute(
      "aria-label",
      dicht ? t("kernui.paneel.uitklappen") : t("kernui.paneel.inklappen"),
    );
    knop.title = dicht
      ? t("kernui.paneel.uitklappen")
      : t("kernui.paneel.inklappen");
  };

  const werkLabels = (): void => {
    for (const knop of document.querySelectorAll<HTMLButtonElement>(
      ".paneel-inklap",
    )) {
      const sectie = knop.closest<HTMLElement>("section");
      const sleutel = sectie?.dataset.paneelSleutel;
      if (sectie && sleutel) zetKnop(knop, isDicht(sectie, sleutel));
    }
    // Een taalwissel kan van twee verschillende koppen ineens dezelfde maken.
    for (const sectie of document.querySelectorAll<HTMLElement>(
      "section[data-paneel-sleutel]",
    )) {
      const kop = paneelKopVan(sectie);
      if (kop) werkDubbeleKop(sectie, kop);
    }
    for (const knop of document.querySelectorAll<HTMLButtonElement>(
      ".paneel-tip-knop",
    )) {
      knop.setAttribute("aria-label", t("kernui.tip.uitleg"));
      const link = knop.parentElement?.querySelector<HTMLAnchorElement>("a");
      if (link) link.textContent = t("kernui.tip.docs");
    }
    // De kop heeft een vaste aria-label nodig zodat de vraagknop niet in de
    // naam zit. Na een taalwissel moet die naam wel meeveranderen.
    for (const titel of document.querySelectorAll<HTMLElement>("h1, h2, h3")) {
      if (!titel.querySelector(":scope > .paneel-tip--titel")) continue;
      const kloon = titel.cloneNode(true) as HTMLElement;
      for (const tip of kloon.querySelectorAll(".paneel-tip")) tip.remove();
      const naam = (kloon.textContent ?? "").replace(/\s+/g, " ").trim();
      if (naam && titel.getAttribute("aria-label") !== naam) {
        titel.setAttribute("aria-label", naam);
      }
    }
  };

  const versierSectie = (sectie: HTMLElement): void => {
    if (klaar.has(sectie)) return;
    const kop = paneelKopVan(sectie);
    if (!kop) return;
    klaar.add(sectie);
    // Elke kop gedraagt zich als een paneelkop, ook een bestaande header.kop.
    const titelIsKop = kop.matches("h1, h2, h3");
    // Een paginabreedte section met losse h2 en eigen subsecties is geen
    // paneel. Die zou bij inklappen de hele pagina verbergen.
    if (titelIsKop && sectie.querySelector(":scope section")) return;
    kop.classList.add("paneel-kop");
    const titel = titelIsKop
      ? kop
      : kop.querySelector<HTMLElement>("h1, h2, h3");
    werkDubbeleKop(sectie, kop);
    const basis = sectie.id || titel?.id || domPad(sectie);
    const sleutel =
      sectie.dataset.paneelSleutel ??
      maakPaneelSleutel(window.location.pathname, basis, huidigeSleutels());
    sectie.dataset.paneelSleutel = sleutel;

    if (sectie.dataset.paneelGemeten !== "1") {
      if (debug) {
        sectie.dataset.paneelMetingen = String(
          Number(sectie.dataset.paneelMetingen ?? "0") + 1,
        );
      }
      if (getComputedStyle(sectie).position === "static") {
        sectie.style.position = "relative";
      }
      sectie.dataset.paneelGemeten = "1";
    }

    const uitleg = kop.querySelector<HTMLElement>(".intro");
    if (uitleg && !uitleg.dataset.tipVerwerkt) {
      uitleg.dataset.tipVerwerkt = "1";
      uitleg.hidden = true;
      const docs =
        docsVoorKop(titel?.id) ?? docsVoorRoute(window.location.pathname);
      const tip = maakTip(uitleg, docs, true);
      if (titel) plaatsTitelTip(titel, tip);
      else kop.append(tip);
    }

    let knop = titelIsKop
      ? sectie.querySelector<HTMLButtonElement>(":scope > .paneel-inklap")
      : kop.querySelector<HTMLButtonElement>(":scope > .paneel-inklap");
    if (!knop) {
      knop = document.createElement("button");
      knop.type = "button";
      knop.className = "paneel-inklap";
      // Bij een losse titel staat de knop bovenaan in de tabvolgorde.
      if (titelIsKop) sectie.prepend(knop);
      else kop.append(knop);
      knop.addEventListener("click", () => {
        const dicht = !sectie.classList.contains("is-ingeklapt");
        sectie.classList.toggle("is-ingeklapt", dicht);
        if (dicht) {
          uit.add(sleutel);
          aan.delete(sleutel);
        } else {
          uit.delete(sleutel);
          aan.add(sleutel);
        }
        bewaarPanelen();
        zetKnop(knop!, dicht);
      });
    }
    const dicht = isDicht(sectie, sleutel);
    sectie.classList.toggle("is-ingeklapt", dicht);
    zetKnop(knop, dicht);
  };

  const versierIntro = (intro: HTMLElement): void => {
    if (tipsKlaar.has(intro) || intro.dataset.tipVerwerkt) return;
    const sectie = intro.closest("section");
    const titel =
      sectie?.querySelector<HTMLElement>("h1, h2, h3") ??
      document.querySelector<HTMLElement>("main h1");
    if (!titel) return;
    tipsKlaar.add(intro);
    intro.dataset.tipVerwerkt = "1";
    intro.hidden = true;
    const tip = maakTip(
      intro,
      docsVoorRoute(window.location.pathname),
      true,
    );
    plaatsTitelTip(titel, tip);
    if (leesInstellingen().uitlegOpen) openTip(tip);
  };

  const plan = (): void => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const secties = [...wachtSecties];
      wachtSecties.clear();
      for (const sectie of secties) versierSectie(sectie);
      const intros = [...wachtIntros];
      wachtIntros.clear();
      for (const intro of intros) versierIntro(intro);
    });
  };

  const planSectie = (sectie: HTMLElement): void => {
    if (klaar.has(sectie)) return;
    wachtSecties.add(sectie);
    plan();
  };

  const planIntro = (intro: HTMLElement): void => {
    if (tipsKlaar.has(intro) || intro.dataset.tipVerwerkt) return;
    wachtIntros.add(intro);
    plan();
  };

  const scan = (node: Node): void => {
    if (!(node instanceof Element)) return;
    if (node instanceof HTMLElement && node.matches("section")) {
      planSectie(node);
    }
    for (const sectie of node.querySelectorAll<HTMLElement>("section")) {
      planSectie(sectie);
    }
    if (node instanceof HTMLElement && node.matches(".tool-intro")) {
      planIntro(node);
    }
    for (const intro of node.querySelectorAll<HTMLElement>(".tool-intro")) {
      planIntro(intro);
    }
  };

  const buiten = (event: PointerEvent): void => {
    if (event.target instanceof Element && event.target.closest(".paneel-tip")) {
      return;
    }
    sluitAlleTips();
  };
  const escape = (event: KeyboardEvent): void => {
    if (event.key === "Escape") sluitAlleTips();
  };

  const observer = new MutationObserver((mutaties) => {
    for (const mutatie of mutaties) {
      for (const node of mutatie.addedNodes) scan(node);
      const doel = mutatie.target;
      if (doel instanceof Element) {
        const sectie = doel.closest("section");
        if (sectie) planSectie(sectie);
        if (doel instanceof HTMLElement && doel.matches(".tool-intro")) {
          planIntro(doel);
        }
      }
    }
  });

  const taalObserver = new MutationObserver(() => {
    werkLabels();
    // De zichtbare tekst kan pas na de taalwissel worden bijgewerkt.
    requestAnimationFrame(werkLabels);
  });

  const hoofd = document.querySelector("main") ?? document.body;
  observer.observe(hoofd, { childList: true, subtree: true });
  taalObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  document.addEventListener("pointerdown", buiten);
  document.addEventListener("keydown", escape);

  // Eenmalig bij de start. Daarna alleen nog nieuwe delen.
  for (const sectie of document.querySelectorAll<HTMLElement>("section")) {
    versierSectie(sectie);
  }
  for (const intro of document.querySelectorAll<HTMLElement>(".tool-intro")) {
    versierIntro(intro);
  }

  return () => {
    observer.disconnect();
    taalObserver.disconnect();
    document.removeEventListener("pointerdown", buiten);
    document.removeEventListener("keydown", escape);
    if (frame) cancelAnimationFrame(frame);
  };
}
