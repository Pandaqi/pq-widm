import { bestandsnaamVoor } from "../../core/bestandsnamen";
import type { WidmSessieBestand } from "../../core/formaten/sessie";
import { serialiseerRolBestand } from "../../core/formaten";
import {
  molPrintHtml,
  molProjectie,
  rolBestandVoorSpeler,
  type MolProjectie,
} from "../../core/mol";
import {
  canoniekeSpeler,
  definitieVoor,
  molSessieVanSessie,
} from "../mol-sessie";
export function molVoorKijker(
  sessie: WidmSessieBestand,
  speler: string,
  nu = Date.now(),
): MolProjectie | null {
  const mol = molSessieVanSessie(sessie);
  if (!mol) return null;
  const definitie = definitieVoor(sessie, mol);
  if (!definitie) return null;
  return molProjectie(definitie, mol.state, speler, { nu });
}

export interface MolRolbestandUitkomst {
  tekst: string;
  bestandsnaam: string;
  rol: string;
}

/** Een persoonlijk `.widm-rol`-bestand voor één speler, zonder code. */
export function molRolBestandSessie(
  sessie: WidmSessieBestand,
  speler: string,
): MolRolbestandUitkomst | undefined {
  const mol = molSessieVanSessie(sessie);
  const canoniek = canoniekeSpeler(sessie, speler);
  if (!mol || !canoniek) return undefined;
  const definitie = definitieVoor(sessie, mol);
  if (!definitie) return undefined;
  const rol = rolBestandVoorSpeler(definitie, mol.state, canoniek);
  if (!rol) return undefined;
  return {
    tekst: serialiseerRolBestand(rol),
    bestandsnaam: bestandsnaamVoor(
      `${sessie.naam}-rol-${canoniek}`,
      "rol",
    ),
    rol: rol.rol,
  };
}

/** Printbare kaarten: de open joinkaart of de dichte rolkaart. */
export function molPrintSessie(
  sessie: WidmSessieBestand,
  soort: "rol" | "join" | "joker" | "vrijstelling",
): string | undefined {
  const mol = molSessieVanSessie(sessie);
  if (!mol) return undefined;
  const definitie = definitieVoor(sessie, mol);
  if (!definitie) return undefined;
  return molPrintHtml(definitie, mol.state, soort);
}
