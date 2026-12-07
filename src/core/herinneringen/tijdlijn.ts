/**
 * De tijdlijn van de avond. Dit is de bron voor het herinneringenpaneel en de
 * afterparty. De host leest hem uit de sessie, de chat en de resultaten. Er
 * gaat niets naar een server.
 */
import type { WidmSessieBestand } from "../formaten/sessie";
import { isTestSessie } from "../test";
import { portofoonStijl, type PortofoonSessie } from "../portofoon";

export type HerinneringSoort = "chat" | "log" | "resultaat" | "test";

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

export interface TijdlijnOpties {
  /** De actieve chat en alle bewaarde chats. */
  portofoons?: readonly PortofoonSessie[];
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
