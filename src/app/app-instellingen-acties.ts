import {
  beschikbareTalen,
  kiesStartTaal,
  laadTaal,
  t,
} from "../core/i18n";
import { kiesThema } from "../core/thema";
import {
  bewaarInstellingen,
  pasInstellingenToe,
  type AppInstellingen,
} from "./instellingen";
import { app } from "./app-context";

export async function wisselThema(id: string): Promise<void> {
  try {
    await kiesThema(id);
    app.themaId = id;
  } catch {
    app.toonMelding(t("instellingen.themaFout"));
  }
}

export function wijzigInstellingen(next: AppInstellingen): void {
  const taalWijziging = next.taal !== app.instellingen.taal;
  app.instellingen = next;
  bewaarInstellingen(next);
  pasInstellingenToe(next);
  if (!taalWijziging) return;
  const code = kiesStartTaal(next.taal);
  void laadTaal(code).then((gelukt) => {
    if (!gelukt) return;
    const naam =
      beschikbareTalen().find((taal) => taal.code === code)?.naam ?? code;
    app.toonMelding(t("instellingen.taalGewijzigd", { naam }));
  });
}

export function kiesUiTaal(code: string): void {
  wijzigInstellingen({ ...app.instellingen, taal: code });
}

export async function gebruikThema(id: string): Promise<void> {
  await wisselThema(id);
  app.toonMelding(t("pakket.thema.geactiveerd", { naam: id }));
}
