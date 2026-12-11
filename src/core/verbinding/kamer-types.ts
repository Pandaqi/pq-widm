import type {
  Bericht,
  BerichtSoort,
  KamerRol,
  Transport,
} from "./protocol";

export type Verbindingsstatus =
  | "offline"
  | "zoeken"
  | "verbonden"
  | "verzwakt"
  | "verbroken"
  | "opnieuw";

export interface Deelnemer {
  peerId: string;
  apparaat: string;
  rol: KamerRol;
  naam?: string;
  transport: Transport;
  sinds: number;
  laatste: number;
}

export interface KamerDiagnose {
  transport: Transport[];
  status: Verbindingsstatus;
  peers: number;
  verzonden: number;
  ontvangen: number;
  geweigerd: number;
  fouten: string[];
}

export interface MediaStreamInfo {
  peerId: string;
  metadata?: unknown;
}

export interface KamerMedia {
  voegStreamToe(
    stream: MediaStream,
    opties?: { target?: string | null; metadata?: unknown },
  ): Promise<void>;
  verwijderStream(
    stream: MediaStream,
    opties?: { target?: string | null },
  ): void;
  opStream(cb: (stream: MediaStream, info: MediaStreamInfo) => void): () => void;
}

export interface Kamer {
  readonly id: string;
  readonly rol: KamerRol;
  readonly apparaat: string;
  deelnemers(): Deelnemer[];
  stuur(soort: BerichtSoort, data: unknown, naar?: string): boolean;
  opBericht(cb: (bericht: Bericht) => void): () => void;
  opDeelnemers(cb: (deelnemers: Deelnemer[]) => void): () => void;
  opStatus(cb: (status: Verbindingsstatus) => void): () => void;
  status(): Verbindingsstatus;
  diagnose(): KamerDiagnose;
  /** Alleen het netwerktransport kan beeld en geluid dragen. */
  media(): KamerMedia | null;
  sluit(): void;
}

export interface Kanaal {
  readonly transport: Transport;
  zelf(): string;
  start(): Promise<void>;
  stuur(bericht: Bericht, naar?: string): void;
  sluit(): void;
}

export interface TrysteroActie {
  send: (
    data: unknown,
    opties?: { target?: string | null },
  ) => Promise<void>;
  onMessage: (
    cb: (data: unknown, context: { peerId: string }) => void,
  ) => () => void;
}

export interface TrysteroRoom {
  ready: Promise<void>;
  makeAction: (naam: string) => TrysteroActie;
  onPeerJoin: (cb: (context: { peerId: string }) => void) => () => void;
  onPeerLeave: (cb: (context: { peerId: string }) => void) => () => void;
  onPeerStream: (
    cb: (stream: MediaStream, context: { peerId: string; metadata?: unknown }) => void,
  ) => () => void;
  addStream: (
    stream: MediaStream,
    opties?: { target?: string | null; metadata?: unknown },
  ) => Promise<void>;
  removeStream: (
    stream: MediaStream,
    opties?: { target?: string | null },
  ) => void;
  getSelf: () => Promise<{ peerId: string }>;
  leave: () => Promise<void>;
}

export interface KamerOpties {
  id: string;
  rol: KamerRol;
  apparaat: string;
  alleenLokaal?: boolean;
}

export interface TrysteroModule {
  joinRoom: (
    config: Record<string, unknown>,
    roomId: string,
  ) => TrysteroRoom;
}

