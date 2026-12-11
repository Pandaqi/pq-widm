import type { Kamer, KamerDiagnose, Deelnemer, LobbyDeelnemer, JoinVerzoek } from "../core/verbinding";
import type { MediaProjectie } from "../core/media";
import type { SpelleiderDefinitie } from "../core/spelleider";
import type { SpelleiderProps } from "./spelleider-props";

/**
 * De gedeelde context van de spelleider. De component maakt hem een keer en
 * geeft hem aan de kleine actiemodules. Zo blijft alle stand op één plek.
 */
/** Koppelt elke prop aan de context, zodat de actiemodules hem lezen en schrijven. */
export function koppelPropsAanContext(
  ctx: SpelleiderContext,
  props: SpelleiderProps,
): void {
  for (const sleutel of Object.keys(props)) {
    Object.defineProperty(ctx, sleutel, {
      get: () => (props as unknown as Record<string, unknown>)[sleutel],
      set: (waarde: unknown) => {
        (props as unknown as Record<string, unknown>)[sleutel] = waarde;
      },
    });
  }
}

export type SpelleiderContext = SpelleiderProps & {
  spelleiderDefinitie: SpelleiderDefinitie | undefined;
  kamerId: string;
  mediaProjectie: MediaProjectie | undefined;
  actieveId: string;
  verbinding: Kamer | null;
  opschonen: Array<() => void>;
  status: string;
  coreDeelnemers: Deelnemer[];
  toegelaten: LobbyDeelnemer[];
  wachtrij: JoinVerzoek[];
  diagnose: KamerDiagnose | null;
  qr: string;
  deelLink: string;
  gekopieerd: string;
  proef: string;
  spelleiderMelding: string;
  spelleiderMeldingTimer: ReturnType<typeof setTimeout> | undefined;
  bestandInvoer: HTMLInputElement | null;
  feedbackVoor: string;
  mediaSynchroniseert: boolean;
  timerVerstuurd: number;
  [naam: string]: any;
};
