import { huidigeTaal } from "../core/i18n";
import {
  bewaarSessieOpslag,
  leesSessieOpslag,
  sessieOpslagLaag,
} from "./sessie-opslag";
import {
  pasInstellingenToe,
  heeftOnboardingGezien,
  leesInstellingen,
} from "./instellingen";
import { huidigThema, STANDAARD_THEMA_ID } from "../core/thema";
import { leesRol } from "./rol";
import { kiesPakketVoorTaal } from "./pakket-taal";
import { downloadTekst } from "./pakket-import";
import { navigeer } from "./router";
import type { SessieUitkomst } from "./sessie-controller";
import type { WidmSessieBestand } from "../core/formaten";
import type { PakketRecord } from "./types";
import {
  ACTIEF_PAKKET_SLEUTEL,
  type AppState,
} from "./app-state";

function hostVan(state: AppState): WidmSessieBestand | null {
  return (
    state.sessies.find((sessie) => sessie.id === state.actieveSessieId) ??
    [...state.sessies]
      .filter((sessie) => sessie.status !== "gearchiveerd")
      .sort((a, b) => b.bijgewerkt.localeCompare(a.bijgewerkt))[0] ??
    null
  );
}

export interface AppMethodes {
  toonMelding: (tekst: string) => void;
  sluitMelding: () => void;
  zetActiefPakket: (id: string | null) => void;
  bewaarSessies: (
    nieuw: WidmSessieBestand[],
    actief?: string | null,
  ) => boolean;
  vindSessie: (id: string | null) => WidmSessieBestand | undefined;
  wijzigHostSessie: (
    wijzig: (sessie: WidmSessieBestand) => WidmSessieBestand,
  ) => void;
  sessieCodeOntbreekt: (sessie: WidmSessieBestand) => boolean;
  vindPakket: (id: string) => PakketRecord | undefined;
  bevestig: (vraag: string) => Promise<boolean>;
  antwoordTrust: (antwoord: boolean) => void;
  pasSessieUitkomstToe: (uitkomst: SessieUitkomst) => void;
  initialiseer: () => void;
}

export function maakMethodes(state: AppState): AppMethodes {
  return {
    toonMelding(tekst: string): void {
      state.melding = tekst;
      if (state.meldingTimer) clearTimeout(state.meldingTimer);
      state.meldingTimer = setTimeout(() => {
        state.melding = "";
      }, 8000);
    },

    sluitMelding(): void {
      state.melding = "";
      if (state.meldingTimer) clearTimeout(state.meldingTimer);
      state.meldingTimer = undefined;
    },

    zetActiefPakket(id: string | null): void {
      if (state.actiefPakketId === id) return;
      state.actiefPakketId = id;
      try {
        if (id) localStorage.setItem(ACTIEF_PAKKET_SLEUTEL, id);
        else localStorage.removeItem(ACTIEF_PAKKET_SLEUTEL);
      } catch {
        // De keuze geldt dan alleen tot de volgende herlaad.
      }
    },

    bewaarSessies(
      nieuw: WidmSessieBestand[],
      actief: string | null = state.actieveSessieId,
    ): boolean {
      state.sessies = nieuw;
      state.actieveSessieId = actief;
      state.opslag = { versie: 1, sessies: nieuw, actief };
      const gelukt = bewaarSessieOpslag(state.opslag);
      if (!gelukt) state.opslagFoutSessies = true;
      return gelukt;
    },

    vindSessie(id: string | null): WidmSessieBestand | undefined {
      return state.sessies.find((sessie) => sessie.id === id);
    },

    wijzigHostSessie(
      wijzig: (sessie: WidmSessieBestand) => WidmSessieBestand,
    ): void {
      const huidig = hostVan(state);
      if (!huidig) return;
      state.sessies = state.sessies.map((sessie) =>
        sessie.id === huidig.id ? wijzig(sessie) : sessie,
      );
      state.actieveSessieId = huidig.id;
      state.opslag = {
        versie: 1,
        sessies: state.sessies,
        actief: huidig.id,
      };
      const gelukt = bewaarSessieOpslag(state.opslag);
      if (!gelukt) state.opslagFoutSessies = true;
    },

    sessieCodeOntbreekt(sessie: WidmSessieBestand): boolean {
      const hash = sessie.pakket.codeHash;
      if (!hash) return false;
      return !state.pakketten.some(
        (pakket) => pakket.geladen?.codeHash === hash,
      );
    },

    vindPakket(id: string): PakketRecord | undefined {
      const record = state.pakketten.find((pakket) => pakket.id === id);
      return record
        ? kiesPakketVoorTaal(record, state.pakketten, huidigeTaal())
        : undefined;
    },

    bevestig(vraag: string): Promise<boolean> {
      state.trustResolver?.(false);
      state.trustVraag = vraag;
      return new Promise<boolean>((resolve) => {
        state.trustResolver = resolve;
      });
    },

    antwoordTrust(antwoord: boolean): void {
      const resolver = state.trustResolver;
      state.trustResolver = null;
      state.trustVraag = null;
      resolver?.(antwoord);
    },

    pasSessieUitkomstToe(uitkomst: SessieUitkomst): void {
      state.sessies = uitkomst.sessies;
      state.actieveSessieId = uitkomst.actief;
      state.opslag = {
        versie: 1,
        sessies: uitkomst.sessies,
        actief: uitkomst.actief,
      };
      const gelukt = bewaarSessieOpslag(state.opslag);
      if (!gelukt) state.opslagFoutSessies = true;
      if (uitkomst.actiefPakket !== undefined) {
        state.actiefPakketId = uitkomst.actiefPakket;
        try {
          if (uitkomst.actiefPakket) {
            localStorage.setItem(
              ACTIEF_PAKKET_SLEUTEL,
              uitkomst.actiefPakket,
            );
          } else {
            localStorage.removeItem(ACTIEF_PAKKET_SLEUTEL);
          }
        } catch {
          // De keuze geldt dan alleen tot de volgende herlaad.
        }
      }
      if (uitkomst.download) {
        downloadTekst(
          uitkomst.download.tekst,
          uitkomst.download.naam,
          "sessie",
        );
      }
      if (uitkomst.melding) {
        state.melding = uitkomst.melding;
        if (state.meldingTimer) clearTimeout(state.meldingTimer);
        state.meldingTimer = setTimeout(() => {
          state.melding = "";
        }, 8000);
      }
      if (uitkomst.naarHub) navigeer({ naam: "hub" });
    },

    initialiseer(): void {
      state.opslag = leesSessieOpslag();
      state.opslagLaag = sessieOpslagLaag();
      state.sessies = state.opslag.sessies;
      state.actieveSessieId = state.opslag.actief;
      state.instellingen = leesInstellingen();
      pasInstellingenToe(state.instellingen);
      state.onboardingGezien = heeftOnboardingGezien();
      state.rol = leesRol();
      state.themaId = huidigThema()?.id ?? STANDAARD_THEMA_ID;
      state.online = navigator.onLine;
    },
  };
}
