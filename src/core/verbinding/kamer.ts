/**
 * Eén kamer voor alle transporten. BroadcastChannel doet tabbladen en
 * vensters op hetzelfde apparaat. Trystero doet andere apparaten via WebRTC.
 * De app merkt daar niets van: ze ziet één lijst deelnemers en één stuur()-.
 */
import {
  APP_ID,
  BerichtLimiet,
  MAX_DEELNEMERS,
  maakBericht,
  leesBericht,
  type Bericht,
  type BerichtSoort,
  type KamerRol,
  type Transport,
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

interface Kanaal {
  readonly transport: Transport;
  zelf(): string;
  start(): Promise<void>;
  stuur(bericht: Bericht, naar?: string): void;
  sluit(): void;
}

interface TrysteroActie {
  send: (
    data: unknown,
    opties?: { target?: string | null },
  ) => Promise<void>;
  onMessage: (
    cb: (data: unknown, context: { peerId: string }) => void,
  ) => () => void;
}

interface TrysteroRoom {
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

interface TrysteroModule {
  joinRoom: (
    config: Record<string, unknown>,
    roomId: string,
  ) => TrysteroRoom;
}

function korteId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

class BroadcastKanaal implements Kanaal {
  readonly transport = "broadcast" as const;
  private kanaal: BroadcastChannel | null = null;
  private readonly eigen = `bc-${korteId()}`;

  constructor(
    private readonly kamerId: string,
    private readonly ontvang: (bericht: Bericht) => void,
    private readonly meld: (fout: string) => void,
  ) {}

  zelf(): string {
    return this.eigen;
  }

  async start(): Promise<void> {
    if (typeof BroadcastChannel === "undefined") {
      throw new Error("BroadcastChannel is niet beschikbaar");
    }
    this.kanaal = new BroadcastChannel(`pqwidm:v1:${this.kamerId}`);
    this.kanaal.onmessage = (event) => {
      const bericht = leesBericht(event.data);
      if (bericht) this.ontvang(bericht);
    };
    this.kanaal.onmessageerror = () =>
      this.meld("Een lokaal bericht kon niet worden gelezen.");
  }

  stuur(bericht: Bericht): void {
    this.kanaal?.postMessage(bericht);
  }

  sluit(): void {
    this.kanaal?.close();
    this.kanaal = null;
  }
}

class TrysteroKanaal implements Kanaal {
  readonly transport = "trystero" as const;
  private room: TrysteroRoom | null = null;
  private actie: TrysteroActie | null = null;
  private eigen = "";
  private readonly wachtendeStreams: Array<{
    stream: MediaStream;
    opties?: { target?: string | null; metadata?: unknown };
  }> = [];
  private readonly streamListeners = new Set<
    (stream: MediaStream, info: MediaStreamInfo) => void
  >();

  constructor(
    private readonly kamerId: string,
    private readonly ontvang: (bericht: Bericht) => void,
    private readonly peerBij: (peerId: string) => void,
    private readonly peerWeg: (peerId: string) => void,
    private readonly meld: (fout: string) => void,
  ) {}

  zelf(): string {
    return this.eigen;
  }

  async start(): Promise<void> {
    const module = (await import("trystero")) as unknown as TrysteroModule;
    const room = module.joinRoom(
      {
        appId: APP_ID,
        identity: "none",
        maxUsers: MAX_DEELNEMERS,
      },
      `pqwidm-v1-${this.kamerId}`,
    );
    this.room = room;
    const actie = room.makeAction("pqwidm-bericht");
    this.actie = actie;
    actie.onMessage((data) => {
      const bericht = leesBericht(data);
      if (bericht) this.ontvang(bericht);
    });
    room.onPeerJoin(({ peerId }) => this.peerBij(peerId));
    room.onPeerLeave(({ peerId }) => this.peerWeg(peerId));
    room.onPeerStream((stream, context) => {
      for (const listener of [...this.streamListeners]) {
        listener(stream, {
          peerId: context.peerId,
          metadata: context.metadata,
        });
      }
    });
    await room.ready;
    const zelf = await room.getSelf();
    this.eigen = zelf.peerId;
    for (const wacht of this.wachtendeStreams.splice(0)) {
      await room.addStream(wacht.stream, wacht.opties).catch(() => undefined);
    }
  }

  media(): KamerMedia {
    return {
      voegStreamToe: async (stream, opties) => {
        if (!this.room) {
          this.wachtendeStreams.push({ stream, opties });
          return;
        }
        await this.room.ready;
        await this.room.addStream(stream, opties);
      },
      verwijderStream: (stream, opties) => {
        this.room?.removeStream(stream, opties);
      },
      opStream: (cb) => {
        this.streamListeners.add(cb);
        return () => this.streamListeners.delete(cb);
      },
    };
  }

  stuur(bericht: Bericht, naar?: string): void {
    if (!this.actie) return;
    void this.actie
      .send(bericht, { target: naar ?? null })
      .catch((fout: unknown) => {
        this.meld(
          `Netwerkbericht niet verstuurd: ${
            fout instanceof Error ? fout.message : String(fout)
          }`,
        );
      });
  }

  sluit(): void {
    const room = this.room;
    this.room = null;
    this.actie = null;
    this.eigen = "";
    if (room) void room.leave().catch(() => undefined);
  }
}

export interface KamerOpties {
  id: string;
  rol: KamerRol;
  apparaat: string;
  alleenLokaal?: boolean;
}

class Verbinding implements Kamer {
  readonly id: string;
  readonly rol: KamerRol;
  readonly apparaat: string;

  private readonly kanalen: Kanaal[] = [];
  private readonly gestart = new Set<Kanaal>();
  private readonly deelnemersMap = new Map<string, Deelnemer>();
  private readonly peerKanaal = new Map<string, Set<Kanaal>>();
  private readonly berichtListeners = new Set<(bericht: Bericht) => void>();
  private readonly deelnemerListeners = new Set<
    (deelnemers: Deelnemer[]) => void
  >();
  private readonly statusListeners = new Set<
    (status: Verbindingsstatus) => void
  >();
  private readonly limiet = new BerichtLimiet();
  private readonly gezien = new Set<string>();
  private readonly gezienVolgorde: string[] = [];
  private readonly fouten: string[] = [];
  private timer: ReturnType<typeof setInterval> | null = null;
  private huidigeStatus: Verbindingsstatus = "offline";
  private verzonden = 0;
  private ontvangen = 0;
  private geweigerd = 0;
  private gesloten = false;
  private gestartAl = false;
  private netwerk: TrysteroKanaal | null = null;

  constructor(opties: KamerOpties) {
    this.id = opties.id;
    this.rol = opties.rol;
    this.apparaat = opties.apparaat;

    const bc = new BroadcastKanaal(
      this.id,
      (bericht) => this.ontvang(bc, bericht),
      (fout) => this.meldFout(fout),
    );
    this.kanalen.push(bc);

    const lokaalBestand =
      typeof window !== "undefined" && window.location.protocol === "file:";
    if (!opties.alleenLokaal && !lokaalBestand) {
      const netwerk = new TrysteroKanaal(
        this.id,
        (bericht) => this.ontvang(netwerk, bericht),
        (peerId) => this.peerBij(netwerk, peerId),
        (peerId) => this.peerWeg(netwerk, peerId),
        (fout) => this.meldFout(fout),
      );
      this.netwerk = netwerk;
      this.kanalen.push(netwerk);
    }
  }

  start(): void {
    if (this.gestartAl) return;
    this.gestartAl = true;
    for (const kanaal of this.kanalen) void this.startKanaal(kanaal);
    this.timer = setInterval(() => this.tik(), 5000);
  }

  private async startKanaal(kanaal: Kanaal): Promise<void> {
    try {
      await kanaal.start();
      this.gestart.add(kanaal);
      // Alleen aanwezigheid melden. De app stuurt zelf een `hallo` met rol en
      // naam; anders krijgt een deelnemer twee antwoorden op één join.
      this.stuurOp(kanaal, "ping", {});
      this.werkStatusBij();
    } catch (fout) {
      this.meldFout(
        `${kanaal.transport}: ${
          fout instanceof Error ? fout.message : String(fout)
        }`,
      );
    }
  }

  private tik(): void {
    if (this.gesloten) return;
    this.stuur("ping", {});
    this.werkStatusBij();
  }

  deelnemers(): Deelnemer[] {
    return [...this.deelnemersMap.values()].sort((a, b) => a.sinds - b.sinds);
  }

  media(): KamerMedia | null {
    return this.netwerk?.media() ?? null;
  }

  stuur(soort: BerichtSoort, data: unknown, naar?: string): boolean {
    if (this.gesloten) return false;
    if (!this.limiet.mag()) {
      this.geweigerd += 1;
      this.meldFout("Te veel berichten in één seconde. Het bericht is niet verstuurd.");
      return false;
    }

    let verstuurd = false;
    for (const kanaal of this.gestart) {
      if (naar) {
        const kanalen = this.peerKanaal.get(naar);
        if (!kanalen?.has(kanaal)) continue;
      }
      if (this.stuurOp(kanaal, soort, data, naar)) verstuurd = true;
    }
    if (!verstuurd) this.geweigerd += 1;
    return verstuurd;
  }

  private stuurOp(
    kanaal: Kanaal,
    soort: BerichtSoort,
    data: unknown,
    naar?: string,
  ): boolean {
    const van = kanaal.zelf();
    if (!van) return false;
    const object =
      data && typeof data === "object" && !Array.isArray(data)
        ? (data as Record<string, unknown>)
        : { waarde: data };
    const bericht = maakBericht({
      kamer: this.id,
      van,
      soort,
      data: { ...object, apparaat: this.apparaat, rol: this.rol },
      ...(naar ? { naar } : {}),
    });
    if (!bericht) {
      this.geweigerd += 1;
      this.meldFout("Een bericht was te groot en is niet verstuurd.");
      return false;
    }
    kanaal.stuur(bericht, naar);
    this.verzonden += 1;
    return true;
  }

  private ontvang(kanaal: Kanaal, bericht: Bericht): void {
    if (this.gesloten) return;
    if (bericht.kamer !== this.id) return;
    if (bericht.naar && bericht.naar !== kanaal.zelf()) return;
    if (bericht.van === kanaal.zelf()) return;
    if (this.gezien.has(bericht.id)) return;

    this.gezien.add(bericht.id);
    this.gezienVolgorde.push(bericht.id);
    if (this.gezienVolgorde.length > 400) {
      const oud = this.gezienVolgorde.shift();
      if (oud) this.gezien.delete(oud);
    }

    this.ontvangen += 1;
    const data =
      bericht.data && typeof bericht.data === "object" && !Array.isArray(bericht.data)
        ? (bericht.data as Record<string, unknown>)
        : {};
    const rol: KamerRol =
      data.rol === "spelleider" || data.rol === "scherm" ? data.rol : "speler";
    const apparaat =
      typeof data.apparaat === "string" && data.apparaat
        ? data.apparaat
        : bericht.van;
    const naam =
      typeof data.naam === "string" && data.naam.trim()
        ? data.naam.trim()
        : undefined;

    if (bericht.soort === "weg") {
      this.verwijderPeer(kanaal, bericht.van);
      this.meldBericht(bericht);
      return;
    }

    const peerKanalen = this.peerKanaal.get(bericht.van) ?? new Set<Kanaal>();
    peerKanalen.add(kanaal);
    this.peerKanaal.set(bericht.van, peerKanalen);

    const bestaand = this.deelnemersMap.get(bericht.van);
    this.deelnemersMap.set(bericht.van, {
      peerId: bericht.van,
      apparaat,
      rol,
      ...(naam ? { naam } : {}),
      transport: kanaal.transport,
      sinds: bestaand?.sinds ?? Date.now(),
      laatste: Date.now(),
    });

    this.meldDeelnemers();
    this.werkStatusBij();
    this.meldBericht(bericht);
  }

  private peerBij(kanaal: Kanaal, peerId: string): void {
    const kanalen = this.peerKanaal.get(peerId) ?? new Set<Kanaal>();
    kanalen.add(kanaal);
    this.peerKanaal.set(peerId, kanalen);
    // Alleen aanwezigheid melden. Een echte `hallo` stuurt de app zelf, met
    // de rol en naam erbij. Anders krijgt een deelnemer twee antwoorden.
    this.stuurOp(kanaal, "ping", {}, peerId);
  }

  private peerWeg(kanaal: Kanaal, peerId: string): void {
    this.verwijderPeer(kanaal, peerId);
  }

  private verwijderPeer(kanaal: Kanaal, peerId: string): void {
    const kanalen = this.peerKanaal.get(peerId);
    kanalen?.delete(kanaal);
    if (kanalen && kanalen.size > 0) return;
    this.peerKanaal.delete(peerId);
    if (this.deelnemersMap.delete(peerId)) this.meldDeelnemers();
    this.werkStatusBij();
  }

  private meldBericht(bericht: Bericht): void {
    for (const listener of [...this.berichtListeners]) listener(bericht);
  }

  private meldDeelnemers(): void {
    const lijst = this.deelnemers();
    for (const listener of [...this.deelnemerListeners]) listener(lijst);
  }

  private werkStatusBij(): void {
    const nieuw = this.berekenStatus();
    if (nieuw === this.huidigeStatus) return;
    this.huidigeStatus = nieuw;
    for (const listener of [...this.statusListeners]) listener(nieuw);
  }

  private berekenStatus(): Verbindingsstatus {
    if (this.gesloten) return "offline";
    if (this.gestart.size === 0) return "offline";
    if (this.deelnemersMap.size === 0) return "zoeken";
    const nu = Date.now();
    let laatste = 0;
    for (const deelnemer of this.deelnemersMap.values()) {
      if (deelnemer.laatste > laatste) laatste = deelnemer.laatste;
    }
    if (nu - laatste < 15000) return "verbonden";
    if (nu - laatste < 30000) return "verzwakt";
    return "verbroken";
  }

  status(): Verbindingsstatus {
    return this.berekenStatus();
  }

  diagnose(): KamerDiagnose {
    return {
      transport: this.kanalen
        .filter((kanaal) => this.gestart.has(kanaal))
        .map((kanaal) => kanaal.transport),
      status: this.status(),
      peers: this.deelnemersMap.size,
      verzonden: this.verzonden,
      ontvangen: this.ontvangen,
      geweigerd: this.geweigerd,
      fouten: [...this.fouten],
    };
  }

  private meldFout(fout: string): void {
    if (this.fouten.includes(fout)) return;
    this.fouten.push(fout);
    if (this.fouten.length > 5) this.fouten.shift();
  }

  opBericht(cb: (bericht: Bericht) => void): () => void {
    this.berichtListeners.add(cb);
    return () => this.berichtListeners.delete(cb);
  }

  opDeelnemers(cb: (deelnemers: Deelnemer[]) => void): () => void {
    this.deelnemerListeners.add(cb);
    return () => this.deelnemerListeners.delete(cb);
  }

  opStatus(cb: (status: Verbindingsstatus) => void): () => void {
    this.statusListeners.add(cb);
    return () => this.statusListeners.delete(cb);
  }

  sluit(): void {
    if (this.gesloten) return;
    for (const kanaal of this.gestart) {
      const van = kanaal.zelf();
      if (!van) continue;
      const bericht = maakBericht({
        kamer: this.id,
        van,
        soort: "weg",
        data: { apparaat: this.apparaat, rol: this.rol },
      });
      if (bericht) kanaal.stuur(bericht);
    }
    this.gesloten = true;
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    for (const kanaal of this.kanalen) kanaal.sluit();
    this.gestart.clear();
    this.deelnemersMap.clear();
    this.huidigeStatus = "offline";
    for (const listener of [...this.statusListeners]) listener("offline");
  }
}

/** Maakt een kamer en start de transporten op de achtergrond. */
export function maakKamer(opties: KamerOpties): Kamer {
  const verbinding = new Verbinding(opties);
  verbinding.start();
  return verbinding;
}
