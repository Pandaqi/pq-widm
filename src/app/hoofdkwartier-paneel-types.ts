import type {
  HoofdkwartierDefinitie,
  HoofdkwartierInstellingen,
  HoofdkwartierKanaalStand,
  HoofdkwartierKanaalToevoer,
  HoofdkwartierSessie,
} from "../core/hoofdkwartier";
import type { Kamer, MediaStreamInfo } from "../core/verbinding";

export interface HoofdkwartierPaneelProps {
    definities: HoofdkwartierDefinitie[];
    sessies: HoofdkwartierSessie[];
    verbinding: Kamer | null;
    verbonden: boolean;
    onStart: (toolId: string) => void;
    onStop: (toolId: string) => void;
    onSluit: (toolId: string) => void;
    onOpen: (toolId: string) => void;
    onWis: (toolId: string) => void;
    onExport: (toolId: string) => void;
    onBericht: (toolId: string, kanaalId: string, tekst: string) => void;
    onVerwijderBericht: (toolId: string, berichtId: string) => void;
    onKanaalStatus: (toolId: string, kanaalId: string, status: string) => void;
    onKanaalNotitie: (toolId: string, kanaalId: string, notitie: string) => void;
    onApparaatStatus: (toolId: string, apparaatId: string, status: string) => void;
    onApparaatKanaal: (
      toolId: string,
      apparaatId: string,
      kanaalId: string,
    ) => void;
    onKanaalToevoegen: (
      toolId: string,
      invoer: HoofdkwartierKanaalToevoer,
    ) => void;
    onKanaalWijzigen: (
      toolId: string,
      kanaalId: string,
      wijziging: Partial<Omit<HoofdkwartierKanaalStand, "id">>,
    ) => void;
    onKanaalVerwijderen: (toolId: string, kanaalId: string) => void;
    onKanalenHerschikken: (toolId: string, volgorde: string[]) => void;
    onInstellingen: (
      toolId: string,
      wijziging: Partial<HoofdkwartierInstellingen>,
    ) => void;
    onOpnameStart: (
      toolId: string,
      kanaalId: string | null,
      door: string,
    ) => string | undefined;
    onOpnameStop: (
      toolId: string,
      opnameId: string,
      bytes: number,
      bestandsnaam: string,
    ) => void;
    onOpnameVerwijderen: (toolId: string, opnameId: string) => void;
  }

export interface HqStream {
    sleutel: string;
    toolId: string;
    kanaalId: string;
    apparaatId: string;
    naam: string;
    bron: string;
    stream: MediaStream;
  }

export interface Loper {
    recorder: MediaRecorder;
    chunks: Blob[];
    toolId: string;
    opnameId: string;
    kanaalId: string | null;
    naam: string;
    timer: ReturnType<typeof setTimeout> | null;
    stopExtra: () => void;
  }

