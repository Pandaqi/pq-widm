<script lang="ts">
  import "./teksten/spel-ui-lader";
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
  import { t } from "../core/i18n";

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
        melding = t("spel.speurtocht.fout.foto");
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
      melding = uitkomst.bericht ?? t("spel.speurtocht.fout.code");
      return;
    }
    melding = uitkomst.bericht ?? t("spel.speurtocht.gehaald");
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
      melding = t("spel.speurtocht.kies.foto");
      return;
    }
    if (bestand.size > 20 * 1024 * 1024) {
      melding = t("spel.speurtocht.foto.groot");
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
      melding = uitkomst.bericht ?? t("spel.speurtocht.fout.hint");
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
      melding = t("spel.speurtocht.geen.gps");
      return;
    }
    melding = t("spel.speurtocht.locatie.bezig");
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
        melding = t("spel.speurtocht.geen.locatie");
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
      melding = t("spel.speurtocht.geen.scan");
      return;
    }
    melding = t("spel.speurtocht.camera.bezig");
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
        melding = t("spel.speurtocht.geen.qr");
      }
    } catch {
      melding = t("spel.speurtocht.camera.fout");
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
      <p class="meta">{t("spel.speurtocht.meta")}</p>
      <h1>{definitie.naam}</h1>
      <p>
        {t("spel.speurtocht.voortgang", {
          gehaald: voortgangStand.gehaald,
          totaal: voortgangStand.totaal,
        })}
        {#if definitie.timer > 0}
          {t("spel.speurtocht.klok", { tijd: formaatDuur(definitie.timer) })}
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
        {t("spel.speurtocht.checkpoint", {
          nummer: voortgangStand.gehaald + 1,
          totaal: voortgangStand.totaal,
        })}
      </p>
      <h2>{huidig.naam}</h2>
      {#if huidig.tekst}<p>{huidig.tekst}</p>{/if}
      {#if huidig.locatie}
        <p class="meta">
          {t("spel.speurtocht.locatie", {
            lat: huidig.locatie.lat.toFixed(5),
            lon: huidig.locatie.lon.toFixed(5),
            radius: definitie.radius,
          })}
        </p>
      {/if}

      {#if fotoNodig}
        <div class="foto">
          <label class="veld">
            <span>{t("spel.speurtocht.foto")}</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onchange={kiesFoto}
            />
          </label>
          {#if fotoUrl}
            <img src={fotoUrl} alt={t("spel.speurtocht.foto.alt")} />
          {/if}
          <p class="meta">{t("spel.speurtocht.foto.uitleg")}</p>
        </div>
      {/if}

      <label class="veld">
        <span>{t("spel.speurtocht.code")}</span>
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
          {t("spel.speurtocht.controleer")}
        </button>
        <button class="knop" type="button" onclick={gebruikGps}>
          {t("spel.speurtocht.gps")}
        </button>
        <button class="knop" type="button" onclick={scanQr}>
          {t("spel.speurtocht.scan")}
        </button>
        {#if huidig.hint}
          <button class="knop" type="button" onclick={gebruikHint}>
            {t("spel.speurtocht.hint")}
          </button>
        {/if}
        <button class="knop knop--gevaar" type="button" onclick={vrijgeven}>
          {t("spel.speurtocht.vrij")}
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
      <h2>{t("spel.speurtocht.klaar.titel")}</h2>
      <p>{t("spel.speurtocht.klaar.tekst")}</p>
    </article>
  {/if}

  {#if gehaald.length > 0}
    <section class="paneel">
      <h2>{t("spel.speurtocht.gehaald.titel")}</h2>
      <ul class="lijst">
        {#each gehaald as checkpoint (checkpoint.id)}
          <li>
            <strong>{checkpoint.naam}</strong>
            <span class="meta">{t("spel.speurtocht.via", {
              via: stand.gehaald[checkpoint.id]?.via ?? "",
            })}</span>
            {#if fotoUrls[checkpoint.id]}
              <img
                class="bewijs"
                src={fotoUrls[checkpoint.id]}
                alt={t("spel.speurtocht.bewijs.alt", { naam: checkpoint.naam })}
              />
            {/if}
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  {#if stand.log.length > 0}
    <section class="paneel">
      <h2>{t("spel.logboek")}</h2>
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
