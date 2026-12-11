import type {
  JuryModus,
  SpellenBezit,
  SpellenDefinitie,
  SpellenDilemma,
  SpellenJuryUitslag,
  SpellenKoffer,
  SpellenMoment,
  SpellenState,
  SpellenStateOpties,
  SpellenStateZonderGeschiedenis,
  SpellenTelling,
  SpellenTransactie,
  SpellenUitkomst,
  SpellenVeiling,
  VrijstellingSoort,
} from "../types";

export function isGetal(waarde: unknown): waarde is number {
  return typeof waarde === "number" && Number.isFinite(waarde);
}

export function geheel(waarde: number): number {
  return Math.trunc(waarde);
}

export function kopie<T>(waarde: T): T {
  return JSON.parse(JSON.stringify(waarde)) as T;
}

export function logToe(state: SpellenState, tekst: string, tijd: number): void {
  state.log.push({
    id: `log-${state.log.length + 1}`,
    tijd,
    tekst,
  });
}

function snapshot(state: SpellenState): SpellenStateZonderGeschiedenis {
  const { geschiedenis: _geschiedenis, ...zonder } = kopie(state);
  return zonder;
}

export function maakUitkomst(
  oud: SpellenState,
  nieuw: SpellenState,
  reden: string,
  tijd: number,
): SpellenUitkomst {
  const { geschiedenis: _geschiedenis, ...zonder } = nieuw;
  const moment: SpellenMoment = {
    id: `moment-${oud.geschiedenis.length + 1}`,
    tijd,
    reden,
    snapshot: snapshot(oud),
  };
  return {
    state: {
      ...zonder,
      geschiedenis: [...oud.geschiedenis, moment].slice(-50),
      revisie: oud.revisie + 1,
    },
    ok: true,
  };
}

export function fout(state: SpellenState, bericht: string): SpellenUitkomst {
  return { state, ok: false, bericht };
}

function leegBezit(speler: string): SpellenBezit {
  return {
    speler,
    jokers: 0,
    vrijstellingen: { groen: 0, zwart: 0, groep: 0 },
    pasvragen: 0,
    verdubbelaars: 0,
    geld: 0,
    schuld: 0,
    molboekje: [],
  };
}

export function maakSpellenState(
  definitie: SpellenDefinitie,
  opties: SpellenStateOpties = {},
): SpellenState {
  const nu = opties.nu ?? Date.now();
  const kas = Math.max(0, geheel(opties.kas ?? 0));
  const pot = Math.max(0, geheel(opties.pot ?? 0));
  const bezit: Record<string, SpellenBezit> = {};
  for (const speler of definitie.spelers) {
    bezit[speler] = leegBezit(speler);
  }

  const records = definitie.records;
  for (const schuld of records.schulden) {
    const doel = bezit[schuld.speler];
    if (!doel) continue;
    const bedrag = Math.max(0, geheel(schuld.bedrag));
    doel.geld -= bedrag;
    doel.schuld += bedrag;
  }

  return {
    versie: 1,
    pot,
    kas,
    kasSoort: definitie.kas,
    penningmeester: definitie.penningmeester.trim(),
    inzetBedrag: Math.max(0, geheel(definitie.inzet)),
    afgevallen: [...definitie.afgevallen],
    teamkassen: {},
    bezit,
    transacties: [],
    veilingen: records.veilingen.map((veiling, index) => ({
      id: `veiling-${index + 1}`,
      naam: veiling.naam,
      kavel: veiling.kavel,
      startbod: Math.max(0, geheel(veiling.startbod)),
      stap: Math.max(1, geheel(veiling.stap)),
      gesloten: veiling.gesloten,
      status: "open",
      hoogste: null,
      biedingen: [],
      klok: 0,
      loopt: false,
      klokSinds: null,
    })),
    koffers: records.koffers.map((koffer, index) => ({
      id: `koffer-${index + 1}`,
      naam: koffer.naam,
      bedrag: Math.max(0, geheel(koffer.bedrag)),
      open: koffer.open,
      gekozenDoor: null,
    })),
    bommen: records.bommen.map((bom, index) => ({
      id: `bom-${index + 1}`,
      naam: bom.naam,
      tijd: Math.max(0, geheel(bom.tijd)),
      geld: Math.max(0, geheel(bom.geld)),
      zichtbaar: bom.zichtbaar,
      resteert: Math.max(0, geheel(bom.tijd)),
      status: "stil",
    })),
    dilemmas: records.dilemmas.map((dilemma, index) => ({
      id: `dilemma-${index + 1}`,
      naam: dilemma.naam,
      optieA: dilemma.optieA,
      optieB: dilemma.optieB,
      gevolgA: dilemma.gevolgA,
      gevolgB: dilemma.gevolgB,
      keuze: null,
      gevolg: "",
    })),
    inzetten: [],
    vrijstellingenIngezet: [],
    pasvragenGebruikt: [],
    verdubbelaarsIngezet: [],
    testJokersGebruikt: [],
    veilig: [],
    afvaller: null,
    kavels: [],
    jury: {
      modus: definitie.jury,
      stemmen: [],
      onthuld: false,
    },
    log: [
      {
        id: "log-1",
        tijd: nu,
        tekst: `Spellen gestart voor ${definitie.spelers.length} spelers.`,
      },
    ],
    geschiedenis: [],
    revisie: 1,
  };
}

export type Account =
  | { soort: "bank" }
  | { soort: "pot"; waarde: number }
  | { soort: "kas"; waarde: number }
  | { soort: "team"; naam: string; waarde: number }
  | { soort: "speler"; naam: string; waarde: number };

export function leesAccount(state: SpellenState, account: string): Account | null {
  if (account === "bank") return { soort: "bank" };
  if (account === "pot") return { soort: "pot", waarde: state.pot };
  if (account === "kas") return { soort: "kas", waarde: state.kas };
  if (account.startsWith("team:")) {
    const naam = account.slice(5);
    return { soort: "team", naam, waarde: state.teamkassen[naam] ?? 0 };
  }
  if (account.startsWith("speler:")) {
    const naam = account.slice(7);
    const bezit = state.bezit[naam]!;
    return bezit ? { soort: "speler", naam, waarde: bezit.geld } : null;
  }
  return null;
}

export function zetAccount(state: SpellenState, account: Account, waarde: number): void {
  if (account.soort === "pot") state.pot = Math.max(0, geheel(waarde));
  if (account.soort === "kas") state.kas = Math.max(0, geheel(waarde));
  if (account.soort === "team") {
    state.teamkassen[account.naam] = Math.max(0, geheel(waarde));
  }
  if (account.soort === "speler") {
    const bezit = state.bezit[account.naam]!;
    if (!bezit) return;
    bezit.geld = geheel(waarde);
    bezit.schuld = Math.max(0, -bezit.geld);
  }
}

export function transactie(
  state: SpellenState,
  van: string,
  naar: string,
  bedrag: number,
  reden: string,
  actor: string,
  tijd: number,
): void {
  const regel: SpellenTransactie = {
    id: `transactie-${state.transacties.length + 1}`,
    tijd,
    van,
    naar,
    bedrag: Math.abs(geheel(bedrag)),
    reden: reden.trim() || "Handmatig",
    actor: actor.trim() || "Spelleider",
  };
  state.transacties.push(regel);
}

export function wisselPenningmeester(
  state: SpellenState,
  speler: string,
  actor = "Spelleider",
  tijd = Date.now(),
): SpellenUitkomst {
  if (!spelerBestaat(state, speler)) return fout(state, "Onbekende speler.");
  if (state.penningmeester === speler) {
    return { state, ok: true, bericht: `${speler} is al penningmeester.` };
  }
  const volgende = kopie(state);
  const oud = volgende.penningmeester;
  volgende.penningmeester = speler;
  logToe(
    volgende,
    `${actor}: ${speler} is de nieuwe penningmeester${oud ? ` na ${oud}` : ""}.`,
    tijd,
  );
  return maakUitkomst(state, volgende, "Penningmeester gewisseld", tijd);
}

export function pasGeldToe(
  state: SpellenState,
  account: string,
  bedrag: number,
  reden: string,
  actor = "Spelleider",
  tijd = Date.now(),
): SpellenUitkomst {
  if (!isGetal(bedrag) || geheel(bedrag) === 0) {
    return fout(state, "Vul een bedrag in.");
  }
  const doel = leesAccount(state, account);
  if (!doel || doel.soort === "bank") {
    return fout(state, `Onbekende geldrekening "${account}".`);
  }
  const nieuw = doel.waarde + geheel(bedrag);
  if (doel.soort !== "speler" && nieuw < 0) {
    return fout(state, "De kas kan niet onder nul.");
  }
  const volgende = kopie(state);
  const doelInKopie = leesAccount(volgende, account);
  if (!doelInKopie || doelInKopie.soort === "bank") {
    return fout(state, `Onbekende geldrekening "${account}".`);
  }
  zetAccount(volgende, doelInKopie, nieuw);
  const van = bedrag > 0 ? "bank" : account;
  const naar = bedrag > 0 ? account : "bank";
  transactie(volgende, van, naar, bedrag, reden, actor, tijd);
  logToe(
    volgende,
    `${actor}: ${bedrag > 0 ? "+" : ""}${geheel(bedrag)} naar ${account} (${reden}).`,
    tijd,
  );
  return maakUitkomst(state, volgende, reden, tijd);
}

export function verplaatsGeld(
  state: SpellenState,
  van: string,
  naar: string,
  bedrag: number,
  reden: string,
  actor = "Spelleider",
  tijd = Date.now(),
): SpellenUitkomst {
  if (!isGetal(bedrag) || geheel(bedrag) <= 0) {
    return fout(state, "Vul een bedrag groter dan nul in.");
  }
  const bron = leesAccount(state, van);
  const doel = leesAccount(state, naar);
  if (!bron || !doel || bron.soort === "bank" || doel.soort === "bank") {
    return fout(state, "Kies twee geldrekeningen.");
  }
  if (bron.soort === "kas" && bron.waarde < geheel(bedrag)) {
    return fout(state, "De kas kan niet onder nul.");
  }
  if (bron.soort !== "speler" && bron.waarde < geheel(bedrag)) {
    return fout(state, "Er staat niet genoeg geld op deze rekening.");
  }
  const volgende = kopie(state);
  const bronKopie = leesAccount(volgende, van);
  const doelKopie = leesAccount(volgende, naar);
  if (
    !bronKopie ||
    !doelKopie ||
    bronKopie.soort === "bank" ||
    doelKopie.soort === "bank"
  ) {
    return fout(state, "Onbekende geldrekening.");
  }
  zetAccount(volgende, bronKopie, bronKopie.waarde - geheel(bedrag));
  zetAccount(volgende, doelKopie, doelKopie.waarde + geheel(bedrag));
  transactie(volgende, van, naar, bedrag, reden, actor, tijd);
  logToe(
    volgende,
    `${actor}: ${geheel(bedrag)} van ${van} naar ${naar} (${reden}).`,
    tijd,
  );
  return maakUitkomst(state, volgende, reden, tijd);
}

export function betaalVanKas(
  state: SpellenState,
  bedrag: number,
  naar: string,
  reden: string,
  actor = "Spelleider",
  tijd = Date.now(),
): SpellenUitkomst {
  return verplaatsGeld(state, "kas", naar, bedrag, reden, actor, tijd);
}

export function voegPotToe(
  state: SpellenState,
  bedrag: number,
  reden: string,
  actor = "Spelleider",
  tijd = Date.now(),
): SpellenUitkomst {
  return pasGeldToe(state, "pot", bedrag, reden, actor, tijd);
}

export function neemUitPot(
  state: SpellenState,
  bedrag: number,
  reden: string,
  actor = "Spelleider",
  tijd = Date.now(),
): SpellenUitkomst {
  return pasGeldToe(state, "pot", -Math.abs(bedrag), reden, actor, tijd);
}


export function spelerBestaat(state: SpellenState, speler: string): boolean {
  return Boolean(state.bezit[speler]!);
}
