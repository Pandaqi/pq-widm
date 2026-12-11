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
} from "./types";

function isGetal(waarde: unknown): waarde is number {
  return typeof waarde === "number" && Number.isFinite(waarde);
}

function geheel(waarde: number): number {
  return Math.trunc(waarde);
}

function kopie<T>(waarde: T): T {
  return JSON.parse(JSON.stringify(waarde)) as T;
}

function logToe(state: SpellenState, tekst: string, tijd: number): void {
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

function maakUitkomst(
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

function fout(state: SpellenState, bericht: string): SpellenUitkomst {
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

type Account =
  | { soort: "bank" }
  | { soort: "pot"; waarde: number }
  | { soort: "kas"; waarde: number }
  | { soort: "team"; naam: string; waarde: number }
  | { soort: "speler"; naam: string; waarde: number };

function leesAccount(state: SpellenState, account: string): Account | null {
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

function zetAccount(state: SpellenState, account: Account, waarde: number): void {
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

function transactie(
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

function spelerBestaat(state: SpellenState, speler: string): boolean {
  return Boolean(state.bezit[speler]!);
}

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

export function telGeld(state: SpellenState): SpellenTelling {
  const spelers: Record<string, { geld: number; schuld: number }> = {};
  let schulden = 0;
  for (const [naam, bezit] of Object.entries(state.bezit)) {
    spelers[naam] = { geld: bezit.geld, schuld: bezit.schuld };
    schulden += bezit.schuld;
  }
  return {
    pot: state.pot,
    kas: state.kas,
    teamkassen: { ...state.teamkassen },
    spelers,
    schulden,
  };
}

export function verantwoording(state: SpellenState): SpellenTransactie[] {
  return state.transacties.map((regel) => ({ ...regel }));
}

export function stelAfgevallenIn(
  state: SpellenState,
  namen: readonly string[],
  tijd = Date.now(),
): SpellenState {
  const volgende = kopie(state);
  volgende.afgevallen = [...new Set(namen)].filter((naam) =>
    spelerBestaat(state, naam),
  );
  logToe(
    volgende,
    volgende.afgevallen.length
      ? `Afgevallen: ${volgende.afgevallen.join(", ")}.`
      : "Afgevallen lijst leeggemaakt.",
    tijd,
  );
  return maakUitkomst(state, volgende, "Afgevallen bijgewerkt", tijd).state;
}

export function maakJury(state: SpellenState, modus: JuryModus): SpellenState {
  const volgende = kopie(state);
  volgende.jury = { modus, stemmen: [], onthuld: false };
  return volgende;
}

export function brengJuryStemUit(
  state: SpellenState,
  speler: string,
  op: string,
  tijd = Date.now(),
): SpellenUitkomst {
  if (state.jury.modus === "nee") return fout(state, "De jury staat uit.");
  if (!state.jury) return fout(state, "De jury staat uit.");
  if (!spelerBestaat(state, speler)) return fout(state, "Onbekende speler.");
  if (!spelerBestaat(state, op)) return fout(state, "Onbekende kandidaat.");
  if (!state.afgevallen.includes(speler)) {
    return fout(state, "Alleen afgevallen spelers mogen jury-stemmen.");
  }
  if (speler === op) return fout(state, "Je kunt niet op jezelf stemmen.");
  if (state.jury.stemmen.some((stem) => stem.speler === speler)) {
    return fout(state, "Deze speler heeft al gestemd.");
  }
  if (!state.jury.stemmen) return fout(state, "De jury staat uit.");
  const volgende = kopie(state);
  volgende.jury.stemmen.push({ speler, op, tijd });
  logToe(volgende, `${speler} bracht een jury-stem uit.`, tijd);
  return maakUitkomst(state, volgende, "Jury-stem", tijd);
}

export function juryUitslag(state: SpellenState): SpellenJuryUitslag[] {
  const telling = new Map<string, number>();
  for (const stem of state.jury.stemmen) {
    telling.set(stem.op, (telling.get(stem.op) ?? 0) + 1);
  }
  return [...telling.entries()]
    .map(([naam, stemmen]) => ({ naam, stemmen }))
    .sort((a, b) => b.stemmen - a.stemmen || a.naam.localeCompare(b.naam));
}

export function kanFinale(state: SpellenState): boolean {
  if (state.jury.modus === "nee") return true;
  if (state.afgevallen.length === 0) return false;
  return state.afgevallen.every((speler) =>
    state.jury.stemmen.some((stem) => stem.speler === speler),
  );
}

export function noteerVerdachte(
  state: SpellenState,
  speler: string,
  verdachte: string,
  ronde: number,
  tijd = Date.now(),
): SpellenUitkomst {
  if (!spelerBestaat(state, speler)) return fout(state, "Onbekende speler.");
  if (!spelerBestaat(state, verdachte)) return fout(state, "Onbekende verdachte.");
  if (speler === verdachte) return fout(state, "Je kunt jezelf niet als verdachte noteren.");
  const volgende = kopie(state);
  volgende.bezit[speler]!.molboekje.push({ ronde, verdachte, tijd });
  logToe(volgende, `${speler} noteerde een verdachte in ronde ${ronde}.`, tijd);
  return maakUitkomst(state, volgende, "Molboekje", tijd);
}

export function draaiTerug(
  state: SpellenState,
  tijd = Date.now(),
): SpellenUitkomst {
  const moment = state.geschiedenis.at(-1);
  if (!moment) return fout(state, "Er is niets om terug te draaien.");
  const volgende: SpellenState = {
    ...kopie(moment.snapshot),
    geschiedenis: state.geschiedenis.slice(0, -1),
    revisie: state.revisie + 1,
  };
  volgende.log = [
    ...volgende.log,
    {
      id: `log-${volgende.log.length + 1}`,
      tijd,
      tekst: `Ongedaan: ${moment.reden}.`,
    },
  ];
  return { state: volgende, ok: true };
}

/**
 * Oude standen bewaarden groepslgeld in `kas`. De zichtbare naam is nu de pot.
 * Deze migratie maakt dat geld zichtbaar en uitgaveklaar zonder de oude stand
 * te verliezen.
 */
export function migreerKasNaarPot(state: SpellenState): SpellenState {
  if (state.kas <= 0) return state;
  const volgende = kopie(state);
  volgende.pot += volgende.kas;
  volgende.kas = 0;
  return volgende;
}

export function leesSpellenState(
  basis: SpellenState,
  waarde: unknown,
): SpellenState {
  if (!waarde || typeof waarde !== "object" || Array.isArray(waarde)) {
    return kopie(basis);
  }
  const object = waarde as Record<string, unknown>;
  const state = kopie(basis);
  if (isGetal(object.pot)) state.pot = Math.max(0, geheel(object.pot));
  if (isGetal(object.kas)) state.kas = Math.max(0, geheel(object.kas));
  if (typeof object.penningmeester === "string") {
    state.penningmeester = object.penningmeester;
  }
  if (isGetal(object.inzetBedrag)) {
    state.inzetBedrag = Math.max(0, geheel(object.inzetBedrag));
  }
  if (Array.isArray(object.testJokersGebruikt)) {
    state.testJokersGebruikt = object.testJokersGebruikt.filter(
      (vraagId): vraagId is string => typeof vraagId === "string",
    );
  }

  if (object.bezit && typeof object.bezit === "object") {
    const bezit = object.bezit as Record<string, unknown>;
    for (const speler of Object.keys(state.bezit)) {
      const ruw = bezit[speler];
      if (!ruw || typeof ruw !== "object") continue;
      const rij = ruw as Record<string, unknown>;
      const doel = state.bezit[speler]!;
      if (isGetal(rij.jokers)) doel.jokers = Math.max(0, geheel(rij.jokers));
      if (isGetal(rij.pasvragen)) doel.pasvragen = Math.max(0, geheel(rij.pasvragen));
      if (isGetal(rij.verdubbelaars)) {
        doel.verdubbelaars = Math.max(0, geheel(rij.verdubbelaars));
      }
      if (isGetal(rij.geld)) doel.geld = geheel(rij.geld);
      if (isGetal(rij.schuld)) doel.schuld = Math.max(0, geheel(rij.schuld));
      if (rij.vrijstellingen && typeof rij.vrijstellingen === "object") {
        const vrij = rij.vrijstellingen as Record<string, unknown>;
        for (const soort of ["groen", "zwart", "groep"] as const) {
          if (isGetal(vrij[soort])) {
            doel.vrijstellingen[soort] = Math.max(0, geheel(vrij[soort]));
          }
        }
      }
      if (Array.isArray(rij.molboekje)) {
        doel.molboekje = rij.molboekje
          .filter((regel): regel is Record<string, unknown> =>
            Boolean(regel) && typeof regel === "object",
          )
          .map((regel) => ({
            ronde: isGetal(regel.ronde) ? geheel(regel.ronde) : 0,
            verdachte: typeof regel.verdachte === "string" ? regel.verdachte : "",
            tijd: isGetal(regel.tijd) ? geheel(regel.tijd) : 0,
          }))
          .filter((regel) => Boolean(regel.verdachte));
      }
    }
  }

  if (Array.isArray(object.koffers)) {
    state.koffers = object.koffers.filter(
      (koffer): koffer is SpellenKoffer =>
        Boolean(koffer) &&
        typeof koffer === "object" &&
        typeof (koffer as SpellenKoffer).id === "string",
    );
  } else {
    state.koffers = [];
  }
  if (Array.isArray(object.veilingen)) {
    state.veilingen = object.veilingen
      .filter(
        (veiling): veiling is SpellenVeiling =>
          Boolean(veiling) &&
          typeof veiling === "object" &&
          typeof (veiling as SpellenVeiling).id === "string",
      )
      .map((veiling) => ({
        ...veiling,
        klok: isGetal(veiling.klok) ? Math.max(0, geheel(veiling.klok)) : 0,
        loopt: veiling.loopt === true,
        klokSinds: isGetal(veiling.klokSinds) ? veiling.klokSinds : null,
      }));
  }
  if (Array.isArray(object.dilemmas)) {
    state.dilemmas = object.dilemmas.filter(
      (dilemma): dilemma is SpellenDilemma =>
        Boolean(dilemma) &&
        typeof dilemma === "object" &&
        typeof (dilemma as SpellenDilemma).id === "string",
    );
  }
  if (Array.isArray(object.log)) {
    state.log = object.log.filter(
      (regel): regel is SpellenState["log"][number] =>
        Boolean(regel) && typeof regel === "object" && typeof regel.tekst === "string",
    );
  }
  state.revisie = basis.revisie + 1;
  return state;
}

export function controleerSpellen(definitie: SpellenDefinitie): string[] {
  const problemen: string[] = [];
  if (definitie.verdubbelaars && definitie.testPunten <= 0) {
    problemen.push("Verdubbelaars vragen om punten in de test.");
  }
  if (definitie.jury !== "nee" && definitie.afgevallen.length === 0) {
    problemen.push("De jury heeft nog geen afgevallen spelers.");
  }
  if (definitie.veiling && definitie.spelers.length === 0) {
    problemen.push("Een veiling zonder spelers kan niet bieden.");
  }
  return problemen;
}
