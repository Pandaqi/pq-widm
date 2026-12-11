import type { WidmSessieBestand } from "../../core/formaten/sessie";
import {
  beantwoordMolpostVraag,
  stelMolpostVraag,
  verwijderMolpostVraag,
  type MolUitslag,
} from "../../core/mol";
import {
  canoniekeSpeler,
  definitieVoor,
  logRegel,
  metState,
  molSessieVanSessie,
} from "../mol-sessie";
export interface MolpostUitkomst {
  sessie: WidmSessieBestand;
  uitslag: MolUitslag;
  bericht?: string;
}

/** Een speler stelt een vraag. Een fout laat de sessie ongemoeid. */
export function molPostSessie(
  sessie: WidmSessieBestand,
  speler: string,
  tekst: string,
  nu = Date.now(),
): MolpostUitkomst {
  const mol = molSessieVanSessie(sessie);
  const canoniek = canoniekeSpeler(sessie, speler);
  const definitie = mol ? definitieVoor(sessie, mol) : undefined;
  if (!mol || !canoniek || !definitie) {
    return { sessie, uitslag: "onbekend" };
  }
  const uitkomst = stelMolpostVraag(
    definitie,
    mol.state,
    canoniek,
    tekst,
    nu,
  );
  if (uitkomst.uitslag !== "ok") {
    return {
      sessie,
      uitslag: uitkomst.uitslag,
      ...(uitkomst.bericht ? { bericht: uitkomst.bericht } : {}),
    };
  }
  return {
    sessie: metState(sessie, mol, uitkomst.state),
    uitslag: "ok",
  };
}

/** Korte alias voor de speleractie in de app. */
export function molpostVraagSessie(
  sessie: WidmSessieBestand,
  speler: string,
  tekst: string,
  nu = Date.now(),
): WidmSessieBestand {
  return molPostSessie(sessie, speler, tekst, nu).sessie;
}

export function molpostAntwoordSessie(
  sessie: WidmSessieBestand,
  vraagId: string,
  tekst: string,
  nu = Date.now(),
  door: "mol" | "spelleider" = "spelleider",
): WidmSessieBestand {
  const mol = molSessieVanSessie(sessie);
  if (!mol) return sessie;
  const uitkomst = beantwoordMolpostVraag(mol.state, vraagId, tekst, nu, door);
  if (uitkomst.uitslag !== "ok") return sessie;
  return logRegel(
    metState(sessie, mol, uitkomst.state),
    "Molpost: een vraag is beantwoord.",
  );
}

export function molpostVerwijderSessie(
  sessie: WidmSessieBestand,
  vraagId: string,
): WidmSessieBestand {
  const mol = molSessieVanSessie(sessie);
  if (!mol) return sessie;
  const state = verwijderMolpostVraag(mol.state, vraagId);
  if (state === mol.state) return sessie;
  return logRegel(
    metState(sessie, mol, state),
    "Molpost: een vraag is verwijderd.",
  );
}

/** De spelleider geeft een hint vrij, eventueel met een gekozen betaler. */
