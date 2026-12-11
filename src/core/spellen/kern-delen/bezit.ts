import type { SpellenState, SpellenUitkomst, VrijstellingSoort } from "../types";
import {
  fout,
  geheel,
  isGetal,
  kopie,
  logToe,
  maakUitkomst,
  spelerBestaat,
  transactie,
} from "./basis";

function neemBezitAf(
  state: SpellenState,
  speler: string,
  veld: "jokers" | "pasvragen" | "verdubbelaars",
  aantal: number,
  label: string,
  actor: string,
  tijd: number,
): SpellenUitkomst {
  if (!spelerBestaat(state, speler)) return fout(state, "Onbekende speler.");
  if (!isGetal(aantal) || geheel(aantal) <= 0) {
    return fout(state, "Vul een aantal groter dan nul in.");
  }
  if (state.bezit[speler]![veld] < geheel(aantal)) {
    return fout(state, `Deze speler heeft niet genoeg ${label}.`);
  }
  const volgende = kopie(state);
  volgende.bezit[speler]![veld] -= geheel(aantal);
  logToe(volgende, `${actor}: ${speler} raakte ${geheel(aantal)} ${label} kwijt.`, tijd);
  return maakUitkomst(state, volgende, `${label} afgenomen`, tijd);
}

export function neemJokerAf(
  state: SpellenState,
  speler: string,
  aantal = 1,
  actor = "Spelleider",
  tijd = Date.now(),
): SpellenUitkomst {
  return neemBezitAf(state, speler, "jokers", aantal, "joker(s)", actor, tijd);
}

export function neemPasvraagAf(
  state: SpellenState,
  speler: string,
  aantal = 1,
  actor = "Spelleider",
  tijd = Date.now(),
): SpellenUitkomst {
  return neemBezitAf(state, speler, "pasvragen", aantal, "pasvraag/pasvragen", actor, tijd);
}

export function neemVerdubbelaarAf(
  state: SpellenState,
  speler: string,
  aantal = 1,
  actor = "Spelleider",
  tijd = Date.now(),
): SpellenUitkomst {
  return neemBezitAf(state, speler, "verdubbelaars", aantal, "verdubbelaar(s)", actor, tijd);
}

export function kenJokerToe(
  state: SpellenState,
  speler: string,
  aantal = 1,
  reden = "Joker verdiend",
  actor = "Spelleider",
  tijd = Date.now(),
): SpellenUitkomst {
  if (!spelerBestaat(state, speler)) return fout(state, "Onbekende speler.");
  if (!isGetal(aantal) || geheel(aantal) <= 0) {
    return fout(state, "Vul een aantal groter dan nul in.");
  }
  const volgende = kopie(state);
  volgende.bezit[speler]!.jokers += geheel(aantal);
  logToe(volgende, `${actor}: ${speler} kreeg ${geheel(aantal)} joker(s) (${reden}).`, tijd);
  return maakUitkomst(state, volgende, reden, tijd);
}

export function zetJokerIn(
  state: SpellenState,
  speler: string,
  vraagId: string,
  antwoord: string,
  tijd = Date.now(),
): SpellenUitkomst {
  if (!spelerBestaat(state, speler)) return fout(state, "Onbekende speler.");
  if (!state.bezit[speler]!.jokers) return fout(state, "Deze speler heeft geen joker.");
  if (!antwoord.trim()) {
    return fout(state, "De joker blijft behouden tot er een antwoord is.");
  }
  const volgende = kopie(state);
  volgende.bezit[speler]!.jokers -= 1;
  volgende.inzetten.push({
    id: `inzet-${volgende.inzetten.length + 1}`,
    tijd,
    speler,
    soort: "joker",
    vraagId,
    bedrag: 0,
    uitbetaald: false,
  });
  logToe(volgende, `${speler} zette een joker in op ${vraagId}.`, tijd);
  return maakUitkomst(state, volgende, `Joker op ${vraagId}`, tijd);
}

export function ruilJoker(
  state: SpellenState,
  van: string,
  naar: string,
  aantal: number,
  prijs: number,
  actor = "Spelleider",
  tijd = Date.now(),
): SpellenUitkomst {
  if (!spelerBestaat(state, van) || !spelerBestaat(state, naar)) {
    return fout(state, "Kies twee spelers.");
  }
  if (van === naar) return fout(state, "Kies twee verschillende spelers.");
  if (!isGetal(aantal) || geheel(aantal) <= 0) {
    return fout(state, "Vul een aantal groter dan nul in.");
  }
  if (state.bezit[van]!.jokers < geheel(aantal)) {
    return fout(state, "Deze speler heeft niet genoeg jokers.");
  }
  const bedrag = Math.max(0, geheel(prijs || 0));
  if (state.bezit[naar]!.geld < bedrag) {
    return fout(state, "De koper heeft niet genoeg geld.");
  }
  const volgende = kopie(state);
  volgende.bezit[van]!.jokers -= geheel(aantal);
  volgende.bezit[naar]!.jokers += geheel(aantal);
  if (bedrag > 0) {
    volgende.bezit[naar]!.geld -= bedrag;
    volgende.bezit[naar]!.schuld = Math.max(0, -volgende.bezit[naar]!.geld);
    volgende.bezit[van]!.geld += bedrag;
    volgende.bezit[van]!.schuld = Math.max(0, -volgende.bezit[van]!.geld);
    transactie(volgende, `speler:${naar}`, `speler:${van}`, bedrag, "Joker geruild", actor, tijd);
  }
  logToe(
    volgende,
    `${actor}: ${van} ruilde ${geheel(aantal)} joker(s) met ${naar}${bedrag > 0 ? ` voor ${bedrag}` : ""}.`,
    tijd,
  );
  return maakUitkomst(state, volgende, "Joker geruild", tijd);
}

export function losJokerUit(
  state: SpellenState,
  speler: string,
  bedrag: number,
  actor = "Spelleider",
  tijd = Date.now(),
): SpellenUitkomst {
  if (!spelerBestaat(state, speler)) return fout(state, "Onbekende speler.");
  if (!state.bezit[speler]!.jokers) return fout(state, "Deze speler heeft geen joker.");
  if (!isGetal(bedrag) || geheel(bedrag) <= 0) {
    return fout(state, "Vul een bedrag groter dan nul in.");
  }
  const volgende = kopie(state);
  volgende.bezit[speler]!.jokers -= 1;
  volgende.pot += geheel(bedrag);
  transactie(volgende, "bank", "pot", bedrag, "Joker uitbetaald", actor, tijd);
  logToe(volgende, `${actor}: joker van ${speler} uitbetaald voor ${geheel(bedrag)}.`, tijd);
  return maakUitkomst(state, volgende, "Joker uitbetaald", tijd);
}

export function kenVrijstellingToe(
  state: SpellenState,
  speler: string,
  soort: VrijstellingSoort,
  actor = "Spelleider",
  tijd = Date.now(),
): SpellenUitkomst {
  if (!spelerBestaat(state, speler)) return fout(state, "Onbekende speler.");
  const volgende = kopie(state);
  volgende.bezit[speler]!.vrijstellingen[soort] += 1;
  logToe(volgende, `${actor}: ${speler} kreeg een ${soort} vrijstelling.`, tijd);
  return maakUitkomst(state, volgende, `${soort} vrijstelling`, tijd);
}

export function gebruikVrijstelling(
  state: SpellenState,
  speler: string,
  soort: VrijstellingSoort,
  doelwit?: string,
  actor = "Spelleider",
  tijd = Date.now(),
): SpellenUitkomst {
  if (!spelerBestaat(state, speler)) return fout(state, "Onbekende speler.");
  if (state.bezit[speler]!.vrijstellingen[soort] < 1) {
    return fout(state, "Deze vrijstelling is niet beschikbaar.");
  }
  if (soort === "zwart" && !doelwit) {
    return fout(state, "Een zwarte vrijstelling vraagt om een doelwit.");
  }
  if (soort === "groep" && !doelwit) {
    return fout(state, "Een groepsvrijstelling vraagt om een team.");
  }
  if (doelwit && soort === "zwart" && !spelerBestaat(state, doelwit)) {
    return fout(state, "Kies een bestaande speler als doelwit.");
  }
  const volgende = kopie(state);
  volgende.bezit[speler]!.vrijstellingen[soort] -= 1;
  volgende.vrijstellingenIngezet.push({
    id: `vrijstelling-${volgende.vrijstellingenIngezet.length + 1}`,
    tijd,
    speler,
    soort,
    ...(doelwit ? { doelwit } : {}),
  });
  if (soort === "groen") volgende.veilig.push(speler);
  if (soort === "groep" && doelwit) volgende.veilig.push(speler);
  if (soort === "zwart" && doelwit) volgende.afvaller = doelwit;
  logToe(
    volgende,
    `${actor}: ${speler} gebruikte een ${soort} vrijstelling${doelwit ? ` voor ${doelwit}` : ""}.`,
    tijd,
  );
  return maakUitkomst(state, volgende, `${soort} vrijstelling gebruikt`, tijd);
}

export function veiligBijExecutie(state: SpellenState): string[] {
  return [...state.veilig];
}

export function vervalVrijstellingen(
  state: SpellenState,
  actor = "Spelleider",
  tijd = Date.now(),
): SpellenUitkomst {
  const volgende = kopie(state);
  for (const bezit of Object.values(volgende.bezit)) {
    bezit.vrijstellingen = { groen: 0, zwart: 0, groep: 0 };
  }
  volgende.veilig = [];
  volgende.afvaller = null;
  logToe(volgende, `${actor}: onbenutte vrijstellingen verlopen.`, tijd);
  return maakUitkomst(state, volgende, "Vrijstellingen verlopen", tijd);
}

export function kenPasvraagToe(
  state: SpellenState,
  speler: string,
  aantal = 1,
  actor = "Spelleider",
  tijd = Date.now(),
): SpellenUitkomst {
  if (!spelerBestaat(state, speler)) return fout(state, "Onbekende speler.");
  if (!isGetal(aantal) || geheel(aantal) <= 0) return fout(state, "Vul een aantal groter dan nul in.");
  const volgende = kopie(state);
  volgende.bezit[speler]!.pasvragen += geheel(aantal);
  logToe(volgende, `${actor}: ${speler} kreeg ${geheel(aantal)} pasvraag/pasvragen.`, tijd);
  return maakUitkomst(state, volgende, "Pasvraag toegekend", tijd);
}

export function gebruikPasvraag(
  state: SpellenState,
  speler: string,
  vraagId: string,
  actor = "Spelleider",
  tijd = Date.now(),
): SpellenUitkomst {
  if (!spelerBestaat(state, speler)) return fout(state, "Onbekende speler.");
  if (!state.bezit[speler]!.pasvragen) return fout(state, "Deze speler heeft geen pasvraag.");
  if (state.pasvragenGebruikt.includes(vraagId)) {
    return fout(state, "Deze vraag is al overgeslagen.");
  }
  const volgende = kopie(state);
  volgende.bezit[speler]!.pasvragen -= 1;
  volgende.pasvragenGebruikt.push(vraagId);
  logToe(volgende, `${actor}: ${speler} sloeg ${vraagId} over met een pasvraag.`, tijd);
  return maakUitkomst(state, volgende, "Pasvraag gebruikt", tijd);
}

export function kenVerdubbelaarToe(
  state: SpellenState,
  speler: string,
  aantal = 1,
  actor = "Spelleider",
  tijd = Date.now(),
): SpellenUitkomst {
  if (!spelerBestaat(state, speler)) return fout(state, "Onbekende speler.");
  if (!isGetal(aantal) || geheel(aantal) <= 0) return fout(state, "Vul een aantal groter dan nul in.");
  const volgende = kopie(state);
  volgende.bezit[speler]!.verdubbelaars += geheel(aantal);
  logToe(volgende, `${actor}: ${speler} kreeg ${geheel(aantal)} verdubbelaar(s).`, tijd);
  return maakUitkomst(state, volgende, "Verdubbelaar toegekend", tijd);
}

export function zetVerdubbelaarIn(
  state: SpellenState,
  speler: string,
  vraagId: string,
  actor = "Spelleider",
  tijd = Date.now(),
): SpellenUitkomst {
  if (!spelerBestaat(state, speler)) return fout(state, "Onbekende speler.");
  if (!state.bezit[speler]!.verdubbelaars) return fout(state, "Deze speler heeft geen verdubbelaar.");
  if (state.verdubbelaarsIngezet.includes(vraagId)) {
    return fout(state, "Deze vraag is al verdubbeld.");
  }
  const volgende = kopie(state);
  volgende.bezit[speler]!.verdubbelaars -= 1;
  volgende.verdubbelaarsIngezet.push(vraagId);
  logToe(volgende, `${actor}: ${speler} verdubbelde ${vraagId}.`, tijd);
  return maakUitkomst(state, volgende, "Verdubbelaar ingezet", tijd);
}

export function verdubbelScore(
  state: SpellenState,
  _speler: string,
  vraagId: string,
  punten: number,
  correct: boolean,
): number {
  return correct && state.verdubbelaarsIngezet.includes(vraagId) ? punten * 2 : punten;
}

export function plaatsInzet(
  state: SpellenState,
  speler: string,
  bedrag: number,
  vraagId: string,
  actor = "Spelleider",
  tijd = Date.now(),
): SpellenUitkomst {
  if (!spelerBestaat(state, speler)) return fout(state, "Onbekende speler.");
  if (!isGetal(bedrag) || geheel(bedrag) <= 0) return fout(state, "Vul een inzet groter dan nul in.");
  if (state.bezit[speler]!.geld < geheel(bedrag)) {
    return fout(state, "Deze speler heeft niet genoeg geld.");
  }
  const volgende = kopie(state);
  volgende.bezit[speler]!.geld -= geheel(bedrag);
  volgende.bezit[speler]!.schuld = Math.max(0, -volgende.bezit[speler]!.geld);
  volgende.pot += geheel(bedrag);
  volgende.inzetten.push({
    id: `inzet-${volgende.inzetten.length + 1}`,
    tijd,
    speler,
    soort: "geld",
    vraagId,
    bedrag: geheel(bedrag),
    uitbetaald: false,
  });
  transactie(volgende, `speler:${speler}`, "pot", bedrag, "Inzet", actor, tijd);
  logToe(volgende, `${actor}: ${speler} zette ${geheel(bedrag)} in op ${vraagId}.`, tijd);
  return maakUitkomst(state, volgende, "Inzet geplaatst", tijd);
}

/** Een testtroef die echt bezit kost. De host is de enige schrijver. */
export function neemTestTroef(
  state: SpellenState,
  speler: string,
  soort: "joker" | "pasvraag" | "verdubbelaar" | "inzet",
  vraagId: string,
  actor = "Test",
  tijd = Date.now(),
): SpellenUitkomst {
  if (soort === "joker") {
    const uitkomst = neemJokerAf(state, speler, 1, actor, tijd);
    if (!uitkomst.ok || uitkomst.state.testJokersGebruikt.includes(vraagId)) {
      return uitkomst;
    }
    const volgende = kopie(uitkomst.state);
    volgende.testJokersGebruikt.push(vraagId);
    return { ...uitkomst, state: volgende };
  }
  if (soort === "pasvraag") {
    return gebruikPasvraag(state, speler, vraagId, actor, tijd);
  }
  if (soort === "verdubbelaar") {
    return zetVerdubbelaarIn(state, speler, vraagId, actor, tijd);
  }
  if (state.inzetBedrag <= 0) {
    return fout(state, "Er is geen inzetbedrag ingesteld.");
  }
  return plaatsInzet(state, speler, state.inzetBedrag, vraagId, actor, tijd);
}

export function keerInzetUit(
  state: SpellenState,
  speler: string,
  vraagId: string,
  gewonnen: boolean,
  actor = "Spelleider",
  tijd = Date.now(),
): SpellenUitkomst {
  const inzet = [...state.inzetten]
    .reverse()
    .find(
      (item) =>
        item.speler === speler && item.vraagId === vraagId && !item.uitbetaald,
    );
  if (!inzet) return fout(state, "Deze inzet bestaat niet of is al afgerekend.");
  const volgende = kopie(state);
  const doel = volgende.inzetten.find((item) => item.id === inzet.id);
  if (!doel) return fout(state, "Deze inzet bestaat niet.");
  doel.uitbetaald = true;
  if (!gewonnen) {
    logToe(volgende, `${actor}: inzet van ${speler} verloren.`, tijd);
    return maakUitkomst(state, volgende, "Inzet verloren", tijd);
  }
  volgende.bezit[speler]!.geld += inzet.bedrag * 2;
  volgende.pot = Math.max(0, volgende.pot - inzet.bedrag);
  volgende.bezit[speler]!.schuld = Math.max(0, -volgende.bezit[speler]!.geld);
  transactie(volgende, "pot", `speler:${speler}`, inzet.bedrag, "Inzet terug", actor, tijd);
  transactie(volgende, "bank", `speler:${speler}`, inzet.bedrag, "Inzet gewonnen", actor, tijd);
  logToe(volgende, `${actor}: inzet van ${speler} gewonnen.`, tijd);
  return maakUitkomst(state, volgende, "Inzet gewonnen", tijd);
}

