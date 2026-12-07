/**
 * Wat mag een scherm of een speler zien? Nooit het juiste antwoord, nooit de
 * delen van een code. Alleen de opdracht, de hint en de voortgang.
 */
import { actiefSlot } from "./motor";
import type {
  CodeDefinitie,
  CodeProjectie,
  CodeProjectieSlot,
  CodeState,
} from "./types";

function slotProjectie(
  definitie: CodeDefinitie,
  state: CodeState,
): CodeProjectieSlot | null {
  const slot = actiefSlot(definitie, state);
  if (!slot) return null;
  const stand = state.slots[slot.id] ?? {
    pogingen: 0,
    opgelost: false,
    mislukt: false,
  };
  return {
    id: slot.id,
    naam: slot.naam,
    kop: slot.kop,
    tekst: slot.tekst,
    type: slot.type,
    velden: slot.velden,
    labels: [...slot.labels],
    placeholders: [...slot.placeholders],
    opmerkingen: [...slot.opmerkingen],
    samenvoegen: slot.samenvoegen,
    scheidingsteken: slot.scheidingsteken,
    knop: slot.knop,
    toonLengte: slot.toonLengte,
    lengtes: [...slot.lengtes],
    pogingen: slot.pogingen,
    pogingenGebruikt: stand.pogingen,
    pogingenOver:
      slot.pogingen > 0 ? Math.max(0, slot.pogingen - stand.pogingen) : null,
    hint: slot.hint,
    hintZichtbaar: Boolean(slot.hint) && stand.pogingen >= slot.hintNa,
    hintNa: slot.hintNa,
    feedbackGoed: slot.feedbackGoed,
    feedbackFout: slot.feedbackFout,
    vrijgave: slot.vrijgave,
    einde: slot.einde,
    geluid: slot.geluid,
    scherm: slot.scherm,
  };
}

export function codeProjectie(
  definitie: CodeDefinitie,
  state: CodeState,
): CodeProjectie {
  const index = definitie.volgorde.indexOf(state.actief);
  return {
    versie: 1,
    id: definitie.toolId,
    naam: definitie.naam,
    status: state.status,
    fase: state.fase,
    nummer: index >= 0 ? index + 1 : 0,
    totaal: definitie.volgorde.length,
    slot: slotProjectie(definitie, state),
    opgelost: definitie.slots
      .filter((slot) => state.slots[slot.id]?.opgelost)
      .map((slot) => slot.naam),
    laatsteUitslag: state.laatsteUitslag,
    poging: state.poging,
    geluidAan: definitie.geluid,
    revisie: state.revisie,
  };
}
