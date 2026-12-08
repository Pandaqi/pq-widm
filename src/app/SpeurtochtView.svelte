<script lang="ts">
  import { onMount, untrack } from "svelte";
  import type { WidmRecord } from "../core/widm";
  import {
    gebruikSpeurtochtHint,
    isSpeurtochtState,
    keurCheckpointGoed,
    leesSpeurtochtState,
    maakSpeurtochtState,
    volgendeCheckpoint,
    voortgang,
    type SpeurtochtInvoer,
    type SpeurtochtState,
  } from "../core/speurtocht";
  import { speurtochtDefinitieVanWaarden } from "../core/speurtocht/definitie";
  import { formaatDuur, actieveSessie, bewaarSessie, bronVoor } from "./opdrachten-hulp";
  import {
    bewaarInzendingBytes,
    leesInzendingBytes,
    verwijderInzendingBytes,
  } from "./inzending-opslag";
  import {
    bewaarOpdrachtState,
    leesOpdrachtSessie,
  } from "./opdrachten-sessie";

  interface Props {
    waarden?: Record<string, unknown>;
    records?: readonly WidmRecord[];
  }

  let { waarden = {}, records = [] }: Props = $props();

  const eersteSessie = actieveSessie();
  let sessie = $state(eersteSessie);
  const bron = untrack(() => bronVoor(eersteSessie, "speurtocht", waarden, records));
  const definitie = speurtochtDefinitieVanWaarden(bron.waarden, bron.records, {
    toolId: "speurtocht",
    naam: "Speurtocht",
  });
  const basis = maakSpeurtochtState(definitie);
  const bewaard = eersteSessie
    ? leesOpdrachtSessie(eersteSessie, "speurtocht", isSpeurtochtState)
    : undefined;
  let stand = $state<SpeurtochtState>(
    bewaard ? leesSpeurtochtState(basis, bewaard.state) : basis,
  );

  let code = $state("");
  let melding = $state("");
  let hint = $state("");
  let fotoBestand = $state<File | null>(null);
  let fotoUrl = $state("");
  let fotoUrls = $state<Record<string, string>>({});

  let huidig = $derived(volgendeCheckpoint(stand, definitie));
  let voortgangStand = $derived(voortgang(stand, definitie));
  let fotoNodig = $derived(
    Boolean(huidig && (huidig.foto || definitie.modus === "Foto")),
  );

  async function laadFotoBewijzen(): Promise<void> {
    for (const [id, gehaald] of Object.entries(stand.gehaald)) {
      if (!gehaald.foto || fotoUrls[id]) continue;
      try {
        const blob = await leesInzendingBytes(gehaald.foto);
        if (blob) {
          fotoUrls = { ...fotoUrls, [id]: URL.createObjectURL(blob) };
        }
      } catch {
        // Zonder bytes blijft de checkpointtekst staan.
      }
    }
  }

  onMount(() => {
    void laadFotoBewijzen();
    return () => {
      if (fotoUrl) URL.revokeObjectURL(fotoUrl);
      for (const url of Object.values(fotoUrls)) URL.revokeObjectURL(url);
    };
  });

  function bewaarState(nieuw: SpeurtochtState): void {
    stand = nieuw;
    if (!sessie) return;
    sessie = bewaarOpdrachtState(
      sessie,
      "speurtocht",
      "speurtocht",
      nieuw,
    );
    bewaarSessie(sessie);
  }

  async function keur(invoer: SpeurtochtInvoer = {}): Promise<void> {
    if (!huidig) return;
    const checkpointId = huidig.id;
    let foto = invoer.foto;
    let nieuwFotoId: string | undefined;
    if (!foto && fotoBestand && invoer.via !== "host") {
      nieuwFotoId = `speurtocht-${checkpointId}-${Date.now()}`;
      try {
        await bewaarInzendingBytes(nieuwFotoId, fotoBestand);
        foto = nieuwFotoId;
      } catch {
        melding = "De foto bewaren lukt niet in deze browser.";
        return;
      }
    }
    const uitkomst = keurCheckpointGoed(
      stand,
      definitie,
      checkpointId,
      { code, ...invoer, ...(foto ? { foto } : {}) },
      Date.now(),
    );
    if (!uitkomst.ok) {
      if (nieuwFotoId) {
        void verwijderInzendingBytes(nieuwFotoId).catch(() => undefined);
      }
      melding = uitkomst.bericht ?? "Dat klopt niet.";
      return;
    }
    melding = uitkomst.bericht ?? "Gehaald.";
    hint = "";
    code = "";
    if (nieuwFotoId && fotoUrl) {
      fotoUrls = { ...fotoUrls, [checkpointId]: fotoUrl };
      fotoUrl = "";
      fotoBestand = null;
    } else if (fotoUrl) {
      URL.revokeObjectURL(fotoUrl);
      fotoUrl = "";
      fotoBestand = null;
    }
    bewaarState(uitkomst.state);
  }

  function kiesFoto(event: Event): void {
    const invoer = event.currentTarget as HTMLInputElement;
    const bestand = invoer.files?.[0];
    invoer.value = "";
    if (!bestand) return;
    if (!bestand.type.startsWith("image/")) {
      melding = "Kies een afbeelding als bewijs.";
      return;
    }
    if (bestand.size > 20 * 1024 * 1024) {
      melding = "De foto is groter dan 20 MB. Verklein hem en probeer opnieuw.";
      return;
    }
    if (fotoUrl) URL.revokeObjectURL(fotoUrl);
    fotoBestand = bestand;
    fotoUrl = URL.createObjectURL(bestand);
    melding = "";
  }

  function gebruikHint(): void {
    if (!huidig) return;
    const uitkomst = gebruikSpeurtochtHint(
      stand,
      definitie,
      huidig.id,
      "Speler",
    );
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? "De hint is niet beschikbaar.";
      return;
    }
    hint = uitkomst.bericht ?? "";
    bewaarState(uitkomst.state);
  }

  function vrijgeven(): void {
    void keur({ via: "host" });
  }

  function gebruikGps(): void {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      melding = "Deze browser heeft geen GPS. Typ de code.";
      return;
    }
    melding = "Locatie ophalen…";
    navigator.geolocation.getCurrentPosition(
      (positie) => {
        void keur({
          locatie: {
            lat: positie.coords.latitude,
            lon: positie.coords.longitude,
          },
        });
      },
      () => {
        melding = "Geen toestemming voor je locatie. Typ de code.";
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }

  interface BarcodeDetectorLike {
    detect(bron: CanvasImageSource): Promise<{ rawValue: string }[]>;
  }
  type BarcodeDetectorCtor = new (opties: {
    formats: string[];
  }) => BarcodeDetectorLike;

  async function scanQr(): Promise<void> {
    const Detector = (
      window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }
    ).BarcodeDetector;
    if (!Detector || !navigator.mediaDevices?.getUserMedia) {
      melding = "Scannen kan hier niet. Typ de code van de QR-kaart.";
      return;
    }
    melding = "Camera starten…";
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      const video = document.createElement("video");
      video.srcObject = stream;
      video.muted = true;
      await video.play();
      await new Promise((resolve) => setTimeout(resolve, 400));
      const detector = new Detector({ formats: ["qr_code"] });
      const resultaten = await detector.detect(video);
      const waarde = resultaten[0]?.rawValue?.trim();
      if (waarde) {
        code = waarde;
        await keur();
      } else {
        melding = "Geen QR gevonden. Typ de code.";
      }
    } catch {
      melding = "De camera werkt niet. Typ de code van de QR-kaart.";
    } finally {
      stream?.getTracks().forEach((track) => track.stop());
    }
  }

  let gehaald = $derived(
    definitie.checkpoints.filter((checkpoint) => stand.gehaald[checkpoint.id]),
  );
</script>

<section class="opdracht">
  <header class="kop">
    <div>
      <p class="meta">Speurtocht</p>
      <h1>{definitie.naam}</h1>
      <p>
        {voortgangStand.gehaald} van {voortgangStand.totaal} checkpoints gehaald.
        {#if definitie.timer > 0}
          De klok staat op {formaatDuur(definitie.timer)}.
        {/if}
      </p>
    </div>
    {#if definitie.kaart && huidig?.locatie}
      <p class="coördinaat">
        {huidig.locatie.lat.toFixed(5)}, {huidig.locatie.lon.toFixed(5)}
      </p>
    {/if}
  </header>

  {#if huidig}
    <article class="paneel">
      <p class="meta">
        Checkpoint {voortgangStand.gehaald + 1} van {voortgangStand.totaal}
      </p>
      <h2>{huidig.naam}</h2>
      {#if huidig.tekst}<p>{huidig.tekst}</p>{/if}
      {#if huidig.locatie}
        <p class="meta">
          Locatie: {huidig.locatie.lat.toFixed(5)}, {huidig.locatie.lon.toFixed(5)}
          · radius {definitie.radius} m
        </p>
      {/if}

      {#if fotoNodig}
        <div class="foto">
          <label class="veld">
            <span>Foto als bewijs</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onchange={kiesFoto}
            />
          </label>
          {#if fotoUrl}
            <img src={fotoUrl} alt="Gekozen foto als bewijs" />
          {/if}
          <p class="meta">
            Dit checkpoint vraagt een foto. De spelleider kan het ook vrijgeven.
          </p>
        </div>
      {/if}

      <label class="veld">
        <span>Code</span>
        <input
          type="text"
          inputmode="text"
          autocomplete="off"
          bind:value={code}
          onkeydown={(event) => {
            if (event.key === "Enter") void keur();
          }}
        />
      </label>

      <div class="acties">
        <button class="knop knop--primair" type="button" onclick={() => void keur()}>
          Controleer
        </button>
        <button class="knop" type="button" onclick={gebruikGps}>
          Gebruik mijn locatie
        </button>
        <button class="knop" type="button" onclick={scanQr}>
          Scan QR
        </button>
        {#if huidig.hint}
          <button class="knop" type="button" onclick={gebruikHint}>
            Hint
          </button>
        {/if}
        <button class="knop knop--gevaar" type="button" onclick={vrijgeven}>
          Geef vrij
        </button>
      </div>

      {#if hint}
        <p class="hint">{hint}</p>
      {/if}
      {#if melding}
        <p class="melding" role="status">{melding}</p>
      {/if}
    </article>
  {:else}
    <article class="paneel klaar">
      <h2>Alle checkpoints zijn gehaald.</h2>
      <p>Meld je bij de spelleider voor de volgende opdracht.</p>
    </article>
  {/if}

  {#if gehaald.length > 0}
    <section class="paneel">
      <h2>Gehaald</h2>
      <ul class="lijst">
        {#each gehaald as checkpoint (checkpoint.id)}
          <li>
            <strong>{checkpoint.naam}</strong>
            <span class="meta">via {stand.gehaald[checkpoint.id]?.via}</span>
            {#if fotoUrls[checkpoint.id]}
              <img
                class="bewijs"
                src={fotoUrls[checkpoint.id]}
                alt="Fotobewijs voor {checkpoint.naam}"
              />
            {/if}
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  {#if stand.log.length > 0}
    <section class="paneel">
      <h2>Logboek</h2>
      <ul class="lijst log">
        {#each stand.log.slice(-8).reverse() as regel}
          <li>{regel.tekst}</li>
        {/each}
      </ul>
    </section>
  {/if}
</section>

<style>
  .opdracht {
    display: grid;
    gap: 1.75rem;
    min-inline-size: 0;
  }

  .kop {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    justify-content: space-between;
    gap: 1rem;
  }

  .kop h1 {
    margin: 0.2rem 0 0.5rem;
    font-size: clamp(2rem, 5vw, 2.75rem);
  }

  .kop p {
    max-inline-size: 46rem;
    margin: 0;
  }

  .coördinaat {
    font-family: var(--thema-mono, monospace);
    font-size: 0.95rem;
    color: var(--thema-tekst-zacht);
  }

  .paneel {
    padding: clamp(1.25rem, 4vw, 2rem);
    border-inline-start: 4px solid var(--thema-accent);
    border-radius: 0.75rem;
    background: var(--thema-paneel);
  }

  .paneel h2 {
    margin: 0 0 0.75rem;
    font-size: clamp(1.4rem, 3vw, 1.8rem);
  }

  .paneel p {
    margin: 0 0 1rem;
    max-inline-size: 52rem;
  }

  .meta {
    color: var(--thema-tekst-zacht);
    font-size: 0.9rem;
  }

  .veld {
    display: grid;
    gap: 0.35rem;
    margin-block: 1rem 1.25rem;
    max-inline-size: 22rem;
  }

  .veld input {
    inline-size: 100%;
    min-inline-size: 0;
    padding: 0.7rem 0.8rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font: inherit;
  }

  .foto {
    display: grid;
    gap: 0.75rem;
    margin-block-start: 1rem;
    padding: 1rem;
    border: 1px dashed var(--thema-lijn);
    border-radius: 0.6rem;
  }

  .foto .veld {
    margin: 0;
  }

  .foto img,
  .bewijs {
    inline-size: 100%;
    max-inline-size: 16rem;
    max-block-size: 12rem;
    border-radius: 0.5rem;
    object-fit: cover;
  }

  .bewijs {
    flex: 1 1 100%;
  }

  .acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem;
  }

  .knop--gevaar {
    border-color: var(--thema-gevaar, #a33);
    color: var(--thema-gevaar, #a33);
  }

  .hint {
    margin-block-start: 1rem;
    padding: 1rem 1.1rem;
    border-inline-start: 3px solid var(--thema-accent);
    background: var(--thema-accent-zacht);
    border-radius: 0.4rem;
  }

  .melding {
    margin-block-start: 1rem;
    font-weight: 600;
  }

  .klaar {
    text-align: center;
  }

  .lijst {
    display: grid;
    gap: 0.6rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .lijst li {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.65rem 0.8rem;
    border-radius: 0.45rem;
    background: var(--thema-achtergrond);
  }

  .log li {
    display: block;
    font-size: 0.92rem;
  }

  @media (max-width: 480px) {
    .acties > * {
      flex: 1 1 100%;
    }
  }
</style>
