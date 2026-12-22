<script lang="ts">
  import "./styles/speurtocht-view.css";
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
  import Paneel from "./Paneel.svelte";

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

<section class="opdracht speurtocht-view">
  <header class="kop pagina-toneel op-nacht">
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
    <Paneel klasse="paneel" titel={t("spel.speurtocht.gehaald.titel")}>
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
    </Paneel>
  {/if}

  {#if stand.log.length > 0}
    <Paneel klasse="paneel" titel={t("spel.logboek")}>
      <ul class="lijst log">
        {#each stand.log.slice(-8).reverse() as regel}
          <li>{regel.tekst}</li>
        {/each}
      </ul>
    </Paneel>
  {/if}
</section>
