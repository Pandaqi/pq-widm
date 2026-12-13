/**
 * De tijdlijn van de avond. Dit is de bron voor het herinneringenpaneel en de
 * afterparty. De host leest hem uit de sessie, de chat en de resultaten. Er
 * gaat niets naar een server.
 */
import type { WidmSessieBestand } from "../formaten/sessie";
import type { HoofdkwartierBericht, HoofdkwartierOpname } from "../hoofdkwartier";
import { isTestSessie } from "../test";
import { isMolboekjeState } from "../molboekje/types";
import { portofoonStijl, type PortofoonSessie } from "../portofoon";

export type HerinneringSoort =
  | "chat"
  | "log"
  | "resultaat"
  | "test"
  | "opname"
  | "molboekje";

export interface HerinneringItem {
  id: string;
  soort: HerinneringSoort;
  /** Milliseconden sinds 1970, zodat sorteren eenvoudig blijft. */
  tijd: number;
  titel: string;
  tekst: string;
  speler?: string;
  kleur?: string;
  symbool?: string;
  /** Een highlight voor de afterparty. */
  belangrijk: boolean;
}

export interface HoofdkwartierOpnameHerinnering {
  toolId: string;
  toolNaam: string;
  kanaalNaam: string | null;
  opname: HoofdkwartierOpname;
}

export interface HoofdkwartierChatHerinnering {
  toolId: string;
  toolNaam: string;
  kanaalNaam: string | null;
  bericht: HoofdkwartierBericht;
}

export interface TijdlijnOpties {
  /** De actieve chat en alle bewaarde chats. */
  portofoons?: readonly PortofoonSessie[];
  /** De opnames van het hoofdkwartier, ook na het stoppen. */
  opnames?: readonly HoofdkwartierOpnameHerinnering[];
  /** De chat van het hoofdkwartier, ook na het stoppen. */
  hoofdkwartierChats?: readonly HoofdkwartierChatHerinnering[];
}

function datumNaarMs(waarde: string | undefined): number {
  if (!waarde) return Number.NaN;
  return Date.parse(waarde);
}

function samenvattingResultaat(
  resultaat: WidmSessieBestand["resultaten"][number],
): string {
  const delen: string[] = [];
  if (typeof resultaat.score === "number") {
    delen.push(`Score: ${resultaat.score}`);
  }
  if (typeof resultaat.pot === "number") {
    delen.push(`Pot: ${resultaat.pot}`);
  }
  if (resultaat.antwoorden.length > 0) {
    delen.push(`${resultaat.antwoorden.length} antwoorden`);
  }
  if (resultaat.onderdeel) delen.push(resultaat.onderdeel);
  return delen.join(" · ") || "Resultaat ingeleverd.";
}

function opnameItems(
  opnames: readonly HoofdkwartierOpnameHerinnering[],
): HerinneringItem[] {
  return opnames.map(({ toolId, toolNaam, kanaalNaam, opname }) => {
    const tijd = opname.gestoptOp ?? opname.gestartOp;
    const duur = (opname.duurMs / 1000).toFixed(1);
    const plek = kanaalNaam ?? "het hele raster";
    return {
      id: `opname-${toolId}-${opname.id}`,
      soort: "opname" as const,
      tijd,
      titel: `Opname · ${toolNaam}`,
      tekst: `${plek} · ${opname.bestandsnaam || "opname"} · ${duur} seconden`,
      belangrijk: true,
    };
  });
}

function hqChatItems(
  chats: readonly HoofdkwartierChatHerinnering[],
): HerinneringItem[] {
  return chats.map(({ toolId, toolNaam, kanaalNaam, bericht }) => ({
    id: `hq-chat-${toolId}-${bericht.id}`,
    soort: "chat" as const,
    tijd: bericht.tijd,
    titel: `Chat · ${toolNaam}`,
    tekst: `${kanaalNaam ? `${kanaalNaam} · ` : ""}${bericht.van ?? "Systeem"}: ${bericht.tekst}`,
    belangrijk: false,
  }));
}

/** De notities uit de molboekjes. Ze horen bij de herinneringen van de avond. */
function molboekjeItems(sessie: WidmSessieBestand): HerinneringItem[] {
  const opdrachten = sessie.extra.opdrachten;
  if (!opdrachten || typeof opdrachten !== "object") return [];
  const slot = (opdrachten as Record<string, unknown>).molboekje;
  if (!slot || typeof slot !== "object") return [];
  const state = (slot as Record<string, unknown>).state;
  if (!isMolboekjeState(state)) return [];

  const items: HerinneringItem[] = [];
  for (const [speler, notities] of Object.entries(state.notities ?? {})) {
    for (const notitie of notities) {
      const delen: string[] = [];
      if (notitie.tekst) delen.push(notitie.tekst);
      if (notitie.geld > 0) delen.push(`Geld: ${notitie.geld}`);
      if (notitie.stem) delen.push(`Stem: ${notitie.stem}`);
      items.push({
        id: `molboekje-${speler}-${notitie.id}`,
        soort: "molboekje",
        tijd: notitie.tijd,
        titel: `Molboekje · ${speler}`,
        tekst: `${notitie.over ? `${notitie.over}: ` : ""}${delen.join(" · ")}`,
        speler,
        belangrijk: true,
      });
    }
  }

  for (const [speler, notities] of Object.entries(state.boekjes ?? {})) {
    for (const notitie of notities) {
      items.push({
        id: `molboekje-verdacht-${speler}-${notitie.id}`,
        soort: "molboekje",
        tijd: notitie.tijd,
        titel: `Molboekje · ${speler}`,
        tekst: `Ronde ${notitie.ronde}: ${notitie.verdachte}${
          notitie.reden ? ` · ${notitie.reden}` : ""
        }`,
        speler,
        belangrijk: true,
      });
    }
  }

  return items;
}

function chatItems(chat: PortofoonSessie): HerinneringItem[] {
  const items: HerinneringItem[] = [];
  const leden = Object.keys(chat.state.leden).length;
  items.push({
    id: `chat-start-${chat.toolId}-${chat.state.gestartOp}`,
    soort: "chat",
    tijd: chat.state.gestartOp,
    titel: "Portofoon gestart",
    tekst: `${leden} spelers, ${chat.state.berichten.length} berichten.`,
    belangrijk: true,
  });

  for (const bericht of chat.state.berichten) {
    const stijlIndex =
      bericht.van !== null ? chat.state.stijlen[bericht.van] : undefined;
    const stijl =
      stijlIndex === undefined ? undefined : portofoonStijl(stijlIndex);
    items.push({
      id: `chat-${chat.toolId}-${bericht.id}`,
      soort: "chat",
      tijd: bericht.tijd,
      titel:
        bericht.soort === "systeem"
          ? "Systeembericht"
          : (bericht.van ?? "Anoniem"),
      tekst: bericht.tekst,
      ...(bericht.van ? { speler: bericht.van } : {}),
      ...(stijl ? { kleur: stijl.kleur, symbool: stijl.symbool } : {}),
      belangrijk: bericht.soort === "speler",
    });
  }

  return items;
}

/**
 * Bouwt de tijdlijn uit de sessie. Chatberichten, het logboek, ingeleverde
 * resultaten en de actieve test komen samen in één chronologische lijst.
 */
export function bouwTijdlijn(
  sessie: WidmSessieBestand | null | undefined,
  opties: TijdlijnOpties = {},
): HerinneringItem[] {
  if (!sessie) return [];
  const items: HerinneringItem[] = [];

  for (const chat of opties.portofoons ?? []) {
    items.push(...chatItems(chat));
  }

  items.push(...hqChatItems(opties.hoofdkwartierChats ?? []));
  items.push(...opnameItems(opties.opnames ?? []));

  for (const [index, regel] of sessie.log.entries()) {
    if (/^Portofoon\b/i.test(regel.regel) && /gestart/i.test(regel.regel)) {
      continue;
    }
    const tijd = datumNaarMs(regel.tijd);
    if (!Number.isFinite(tijd)) continue;
    items.push({
      id: `log-${index}-${tijd}`,
      soort: "log",
      tijd,
      titel: "Logboek",
      tekst: regel.regel,
      belangrijk:
        /test|executie|resultaat|gestart|gestopt|afgerond|gepauzeerd|hervat/i.test(
          regel.regel,
        ),
    });
  }

  for (const [index, resultaat] of sessie.resultaten.entries()) {
    const tijd =
      datumNaarMs(resultaat.ingediend) ||
      datumNaarMs(sessie.bijgewerkt) ||
      Date.parse(sessie.aangemaakt);
    items.push({
      id: `resultaat-${index}-${resultaat.speler}-${resultaat.tool}`,
      soort: "resultaat",
      tijd,
      titel: `${resultaat.speler} · ${resultaat.tool}`,
      tekst: samenvattingResultaat(resultaat),
      speler: resultaat.speler,
      belangrijk: true,
    });
  }

  // Tijdens het spelen blijven de boekjes privé. Pas na de avond horen de
  // notities bij de herinneringen.
  if (sessie.status === "afgerond" || sessie.status === "gearchiveerd") {
    items.push(...molboekjeItems(sessie));
  }

  const test = sessie.extra.test;
  if (isTestSessie(test)) {
    const tijd = datumNaarMs(test.gestartOp);
    if (Number.isFinite(tijd)) {
      const klaar = Object.values(test.antwoorden).filter(
        (stand) => stand.klaar,
      ).length;
      items.push({
        id: `test-${test.id}`,
        soort: "test",
        tijd,
        titel: `Test: ${test.naam}`,
        tekst: `${klaar} spelers klaar${test.afvaller ? `, afvaller: ${test.afvaller}` : ""}.`,
        belangrijk: true,
      });
    }
  }

  return items.sort((a, b) => a.tijd - b.tijd || a.id.localeCompare(b.id));
}

/**
 * De Selectie voor de afterparty. Highlights eerst. Is de lijst te lang, dan
 * houden we begin en eind en pakken we gelijkmatig items uit het midden.
 */
export function kiesAfterparty(
  items: readonly HerinneringItem[],
  maximum = 40,
): HerinneringItem[] {
  const highlights = items.filter((item) => item.belangrijk);
  const bron = highlights.length > 0 ? highlights : [...items];
  if (bron.length <= maximum) return bron;
  if (maximum <= 1) return [bron[0]!];
  const gekozen: HerinneringItem[] = [];
  for (let index = 0; index < maximum; index += 1) {
    const plek = Math.round((index * (bron.length - 1)) / (maximum - 1));
    gekozen.push(bron[plek]!);
  }
  return gekozen;
}

export function tijdlijnTekst(
  items: readonly HerinneringItem[],
  titel = "Herinneringen",
): string {
  const regels = [`${titel}`, ""];
  for (const item of items) {
    const datum = new Date(item.tijd);
    const tijd = `${String(datum.getHours()).padStart(2, "0")}:${String(
      datum.getMinutes(),
    ).padStart(2, "0")}`;
    regels.push(`${tijd} · ${item.titel}`);
    regels.push(item.tekst);
    regels.push("");
  }
  return `${regels.join("\n").trimEnd()}\n`;
}
