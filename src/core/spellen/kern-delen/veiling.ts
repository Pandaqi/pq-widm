import type { SpellenState, SpellenUitkomst } from "../types";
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
export function maakVeiling(
  state: SpellenState,
  invoer: {
    naam: string;
    kavel: string;
    startbod: number;
    stap: number;
    gesloten: boolean;
  },
): SpellenState {
  const volgende = kopie(state);
  volgende.veilingen.push({
    id: `veiling-${volgende.veilingen.length + 1}`,
    naam: invoer.naam,
    kavel: invoer.kavel,
    startbod: Math.max(0, geheel(invoer.startbod)),
    stap: Math.max(1, geheel(invoer.stap)),
    gesloten: invoer.gesloten,
    status: "open",
    hoogste: null,
    biedingen: [],
    klok: 0,
    loopt: false,
    klokSinds: null,
  });
  return volgende;
}

/** Zet de veilingklok op een aantal seconden en start hem. */
export function startVeilingKlok(
  state: SpellenState,
  veilingId: string,
  seconden: number,
  nu = Date.now(),
): SpellenUitkomst {
  const veiling = state.veilingen.find((item) => item.id === veilingId);
  if (!veiling) return fout(state, "Onbekende veiling.");
  if (!isGetal(seconden) || geheel(seconden) <= 0) {
    return fout(state, "Vul een klok groter dan nul in.");
  }
  const volgende = kopie(state);
  const doel = volgende.veilingen.find((item) => item.id === veilingId)!;
  doel.klok = geheel(seconden);
  doel.loopt = true;
  doel.klokSinds = nu;
  logToe(
    volgende,
    `Veilingklok voor ${doel.kavel} staat op ${doel.klok} seconden.`,
    nu,
  );
  return maakUitkomst(state, volgende, "Veilingklok gestart", nu);
}

/** Laat de klok met de echte tijd meelopen. Op nul stopt hij. */
export function tikVeilingKlok(
  state: SpellenState,
  veilingId: string,
  nu = Date.now(),
): SpellenState {
  const veiling = state.veilingen.find((item) => item.id === veilingId);
  if (!veiling || !veiling.loopt || veiling.klokSinds === null) return state;
  const verstreken = Math.max(0, Math.floor((nu - veiling.klokSinds) / 1000));
  if (verstreken <= 0) return state;
  const volgende = kopie(state);
  const doel = volgende.veilingen.find((item) => item.id === veilingId)!;
  doel.klok = Math.max(0, doel.klok - verstreken);
  doel.klokSinds = nu;
  if (doel.klok === 0) {
    doel.loopt = false;
    doel.klokSinds = null;
    logToe(volgende, `De veilingklok voor ${doel.kavel} staat op nul.`, nu);
  }
  return volgende;
}

/** Zet de klok stil zonder de veiling te sluiten. */
export function stopVeilingKlok(
  state: SpellenState,
  veilingId: string,
  nu = Date.now(),
): SpellenUitkomst {
  const veiling = state.veilingen.find((item) => item.id === veilingId);
  if (!veiling) return fout(state, "Onbekende veiling.");
  if (!veiling.loopt) {
    return { state, ok: true, bericht: "De klok stond al stil." };
  }
  const volgende = kopie(state);
  const doel = volgende.veilingen.find((item) => item.id === veilingId)!;
  doel.loopt = false;
  doel.klokSinds = null;
  logToe(
    volgende,
    `Veilingklok voor ${doel.kavel} gestopt op ${doel.klok}.`,
    nu,
  );
  return maakUitkomst(state, volgende, "Veilingklok gestopt", nu);
}

function beschikbaarGeld(state: SpellenState, speler: string): number {
  if (state.kasSoort === "speler") return state.bezit[speler]?.geld ?? 0;
  // De pot en de kas zijn samen het geld van de groep. De pot is de zichtbare
  // naam, de kas blijft bestaan voor oude pakketten en bestaande standen.
  return state.kas + state.pot;
}

export function plaatsBod(
  state: SpellenState,
  veilingId: string,
  speler: string,
  bod: number,
  tijd = Date.now(),
): SpellenUitkomst {
  if (!spelerBestaat(state, speler)) return fout(state, "Onbekende speler.");
  const veiling = state.veilingen.find((item) => item.id === veilingId);
  if (!veiling) return fout(state, "Onbekende veiling.");
  if (veiling.status !== "open") return fout(state, "Deze veiling is gesloten.");
  if (!isGetal(bod) || geheel(bod) <= 0) return fout(state, "Vul een bod in.");
  const minimum = veiling.hoogste
    ? veiling.hoogste.bod + veiling.stap
    : veiling.startbod;
  if (geheel(bod) < minimum) {
    return fout(state, `Het bod moet minstens ${minimum} zijn.`);
  }
  const beschikbaar = beschikbaarGeld(state, speler);
  if (geheel(bod) > beschikbaar) {
    return fout(state, "Het bod is hoger dan de beschikbare kas.");
  }
  const volgende = kopie(state);
  const doel = volgende.veilingen.find((item) => item.id === veilingId);
  if (!doel) return fout(state, "Onbekende veiling.");
  const bieding = { speler, bod: geheel(bod), tijd };
  doel.biedingen.push(bieding);
  if (!doel.hoogste || bieding.bod > doel.hoogste.bod) doel.hoogste = bieding;
  logToe(volgende, `${speler} bood ${geheel(bod)} op ${doel.kavel}.`, tijd);
  return maakUitkomst(state, volgende, "Bod geplaatst", tijd);
}

function voegKavelToe(state: SpellenState, speler: string, kavel: string): void {
  const doel = state.bezit[speler]!;
  if (!doel) return;
  const naam = kavel.toLowerCase();
  if (naam.includes("joker")) doel.jokers += 1;
  else if (naam.includes("vrijstelling")) doel.vrijstellingen.groen += 1;
  else state.kavels.push(kavel);
}

export function sluitVeiling(
  state: SpellenState,
  veilingId: string,
  actor = "Spelleider",
  tijd = Date.now(),
): SpellenUitkomst {
  const veiling = state.veilingen.find((item) => item.id === veilingId);
  if (!veiling) return fout(state, "Onbekende veiling.");
  if (veiling.status !== "open") return fout(state, "Deze veiling is al gesloten.");
  const volgende = kopie(state);
  const doel = volgende.veilingen.find((item) => item.id === veilingId);
  if (!doel) return fout(state, "Onbekende veiling.");
  if (!doel.hoogste) {
    doel.status = "geenBieders";
    logToe(volgende, `${actor}: ${doel.kavel} ging terug naar de bank.`, tijd);
    return maakUitkomst(state, volgende, "Geen bieders", tijd);
  }
  const winnaar = doel.hoogste;
  const betaalrekening =
    volgende.kasSoort === "speler"
      ? `speler:${winnaar.speler}`
      : "kas";
  const betaalbaar =
    volgende.kasSoort === "speler"
      ? volgende.bezit[winnaar.speler]?.geld ?? 0
      : volgende.kas + volgende.pot;
  if (betaalbaar < winnaar.bod) {
    return fout(state, "De winnaar kan het bod niet meer betalen.");
  }
  if (volgende.kasSoort === "speler") {
    volgende.bezit[winnaar.speler]!.geld -= winnaar.bod;
    volgende.bezit[winnaar.speler]!.schuld = Math.max(
      0,
      -volgende.bezit[winnaar.speler]!.geld,
    );
    volgende.pot += winnaar.bod;
  } else {
    // Betaal eerst uit de kas en daarna uit de pot. Zo blijft een oude stand
    // met alleen kas werken, en kan een nieuwe stand ook uit de pot bieden.
    const uitKas = Math.min(volgende.kas, winnaar.bod);
    volgende.kas -= uitKas;
    volgende.pot = Math.max(0, volgende.pot - (winnaar.bod - uitKas));
    volgende.pot += winnaar.bod;
  }
  transactie(volgende, betaalrekening, "pot", winnaar.bod, `Veiling ${doel.kavel}`, actor, tijd);
  voegKavelToe(volgende, winnaar.speler, doel.kavel);
  doel.status = "gesloten";
  logToe(volgende, `${actor}: ${winnaar.speler} won ${doel.kavel} voor ${winnaar.bod}.`, tijd);
  return maakUitkomst(state, volgende, "Veiling gesloten", tijd);
}

export function maakKoffers(
  state: SpellenState,
  koffers: readonly { naam: string; bedrag: number; open?: boolean }[],
): SpellenState {
  const volgende = kopie(state);
  volgende.koffers = koffers.map((koffer, index) => ({
    id: `koffer-${index + 1}`,
    naam: koffer.naam,
    bedrag: Math.max(0, geheel(koffer.bedrag)),
    open: koffer.open ?? false,
    gekozenDoor: null,
  }));
  return volgende;
}

export function kiesKoffer(
  state: SpellenState,
  speler: string,
  kofferId: string,
  tijd = Date.now(),
): SpellenUitkomst {
  if (!spelerBestaat(state, speler)) return fout(state, "Onbekende speler.");
  const koffer = state.koffers.find((item) => item.id === kofferId);
  if (!koffer) return fout(state, "Onbekende koffer.");
  if (koffer.gekozenDoor) return fout(state, "Deze koffer is al gekozen.");
  const volgende = kopie(state);
  const doel = volgende.koffers.find((item) => item.id === kofferId);
  if (!doel) return fout(state, "Onbekende koffer.");
  doel.gekozenDoor = speler;
  logToe(volgende, `${speler} koos ${doel.naam}.`, tijd);
  return maakUitkomst(state, volgende, "Koffer gekozen", tijd);
}

export function ruilKoffers(
  state: SpellenState,
  spelerA: string,
  spelerB: string,
  tijd = Date.now(),
): SpellenUitkomst {
  const vanA = state.koffers.find((item) => item.gekozenDoor === spelerA);
  const vanB = state.koffers.find((item) => item.gekozenDoor === spelerB);
  if (!vanA || !vanB) return fout(state, "Beide spelers moeten een koffer hebben.");
  if (vanA.id === vanB.id) return fout(state, "Kies twee verschillende koffers.");
  const volgende = kopie(state);
  const a = volgende.koffers.find((item) => item.id === vanA.id);
  const b = volgende.koffers.find((item) => item.id === vanB.id);
  if (!a || !b) return fout(state, "Onbekende koffer.");
  a.gekozenDoor = spelerB;
  b.gekozenDoor = spelerA;
  logToe(volgende, `${spelerA} en ${spelerB} ruilden van koffer.`, tijd);
  return maakUitkomst(state, volgende, "Koffers geruild", tijd);
}

export function openKoffer(
  state: SpellenState,
  kofferId: string,
  actor = "Spelleider",
  tijd = Date.now(),
): SpellenUitkomst {
  const koffer = state.koffers.find((item) => item.id === kofferId);
  if (!koffer) return fout(state, "Onbekende koffer.");
  if (!koffer.gekozenDoor) return fout(state, "Deze koffer is nog niet gekozen.");
  if (koffer.open) return fout(state, "Deze koffer is al open.");
  const volgende = kopie(state);
  const doel = volgende.koffers.find((item) => item.id === kofferId);
  if (!doel) return fout(state, "Onbekende koffer.");
  doel.open = true;
  volgende.pot += doel.bedrag;
  transactie(volgende, "bank", "pot", doel.bedrag, `Koffer ${doel.naam}`, actor, tijd);
  logToe(volgende, `${actor}: ${doel.naam} geopend voor ${doel.bedrag}.`, tijd);
  return maakUitkomst(state, volgende, "Koffer geopend", tijd);
}

export function steelKoffer(
  state: SpellenState,
  van: string,
  naar: string,
  kofferId: string,
  tijd = Date.now(),
): SpellenUitkomst {
  const koffer = state.koffers.find((item) => item.id === kofferId);
  if (!koffer) return fout(state, "Onbekende koffer.");
  if (koffer.gekozenDoor !== van) return fout(state, "Deze speler bezit de koffer niet.");
  if (!spelerBestaat(state, naar)) return fout(state, "Onbekende speler.");
  const volgende = kopie(state);
  const doel = volgende.koffers.find((item) => item.id === kofferId);
  if (!doel) return fout(state, "Onbekende koffer.");
  doel.gekozenDoor = naar;
  logToe(volgende, `${naar} stal ${doel.naam} van ${van}.`, tijd);
  return maakUitkomst(state, volgende, "Koffer gestolen", tijd);
}

export function maakBom(
  state: SpellenState,
  invoer: { naam: string; tijd: number; geld: number; zichtbaar: boolean },
): SpellenState {
  const volgende = kopie(state);
  volgende.bommen.push({
    id: `bom-${volgende.bommen.length + 1}`,
    naam: invoer.naam,
    tijd: Math.max(0, geheel(invoer.tijd)),
    geld: Math.max(0, geheel(invoer.geld)),
    zichtbaar: invoer.zichtbaar,
    resteert: Math.max(0, geheel(invoer.tijd)),
    status: "stil",
  });
  return volgende;
}

export function startBom(
  state: SpellenState,
  bomId: string,
  actor = "Spelleider",
  tijd = Date.now(),
): SpellenUitkomst {
  const bom = state.bommen.find((item) => item.id === bomId);
  if (!bom) return fout(state, "Onbekende bom.");
  if (bom.status === "ontploft") return fout(state, "Deze bom is al ontploft.");
  const volgende = kopie(state);
  const doel = volgende.bommen.find((item) => item.id === bomId);
  if (!doel) return fout(state, "Onbekende bom.");
  doel.status = "loopt";
  logToe(volgende, `${actor}: ${doel.naam} tikt.`, tijd);
  return maakUitkomst(state, volgende, "Bom gestart", tijd);
}

export function tikBom(
  state: SpellenState,
  bomId: string,
  milliseconden: number,
  tijd = Date.now(),
): SpellenUitkomst {
  const bom = state.bommen.find((item) => item.id === bomId);
  if (!bom) return fout(state, "Onbekende bom.");
  if (bom.status !== "loopt") return fout(state, "Deze bom tikt niet.");
  if (!isGetal(milliseconden) || milliseconden <= 0) {
    return fout(state, "Vul een tijd groter dan nul in.");
  }
  const volgende = kopie(state);
  const doel = volgende.bommen.find((item) => item.id === bomId);
  if (!doel) return fout(state, "Onbekende bom.");
  doel.resteert = Math.max(0, doel.resteert - geheel(milliseconden));
  if (doel.resteert === 0) {
    doel.status = "ontploft";
    const schade = Math.min(volgende.kas, doel.geld);
    volgende.kas -= schade;
    transactie(volgende, "kas", "bank", schade, `Bom ${doel.naam}`, "Bom", tijd);
    logToe(volgende, `Bom ${doel.naam} ontplofte. Schade: ${schade}.`, tijd);
    return maakUitkomst(state, volgende, "Bom ontploft", tijd);
  }
  return maakUitkomst(state, volgende, "Bom tikt", tijd);
}

export function stopBom(
  state: SpellenState,
  bomId: string,
  actor = "Spelleider",
  tijd = Date.now(),
): SpellenUitkomst {
  const bom = state.bommen.find((item) => item.id === bomId);
  if (!bom) return fout(state, "Onbekende bom.");
  if (bom.status !== "loopt") return fout(state, "Deze bom tikt niet.");
  const volgende = kopie(state);
  const doel = volgende.bommen.find((item) => item.id === bomId);
  if (!doel) return fout(state, "Onbekende bom.");
  doel.status = "gestopt";
  logToe(volgende, `${actor}: ${doel.naam} gestopt.`, tijd);
  return maakUitkomst(state, volgende, "Bom gestopt", tijd);
}

export function maakDilemma(
  state: SpellenState,
  invoer: {
    naam: string;
    optieA: string;
    optieB: string;
    gevolgA: string;
    gevolgB: string;
  },
): SpellenState {
  const volgende = kopie(state);
  volgende.dilemmas.push({
    id: `dilemma-${volgende.dilemmas.length + 1}`,
    naam: invoer.naam,
    optieA: invoer.optieA,
    optieB: invoer.optieB,
    gevolgA: invoer.gevolgA,
    gevolgB: invoer.gevolgB,
    keuze: null,
    gevolg: "",
  });
  return volgende;
}

export function kiesDilemma(
  state: SpellenState,
  dilemmaId: string,
  speler: string,
  keuze: "A" | "B",
  tijd = Date.now(),
): SpellenUitkomst {
  const dilemma = state.dilemmas.find((item) => item.id === dilemmaId);
  if (!dilemma) return fout(state, "Onbekend dilemma.");
  if (dilemma.keuze) return fout(state, "Dit dilemma is al gekozen.");
  if (!spelerBestaat(state, speler)) return fout(state, "Onbekende speler.");
  const volgende = kopie(state);
  const doel = volgende.dilemmas.find((item) => item.id === dilemmaId);
  if (!doel) return fout(state, "Onbekend dilemma.");
  doel.keuze = keuze;
  doel.gevolg = keuze === "A" ? doel.gevolgA : doel.gevolgB;
  logToe(volgende, `${speler} koos ${keuze === "A" ? doel.optieA : doel.optieB}.`, tijd);
  return maakUitkomst(state, volgende, "Dilemma gekozen", tijd);
}

