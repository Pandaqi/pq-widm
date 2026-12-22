<script lang="ts">
  import "./styles/inzending-view.css";
  import "./teksten/spel-ui-lader";
  import { onMount, untrack } from "svelte";
  import type { WidmRecord } from "../core/widm";
  import {
    beoordeelInzending,
    inzendingDefinitieVanWaarden,
    isInzendingState,
    kiesInzendingWinnaar,
    leesInzendingState,
    maakInzendingState,
    verwijderInzending,
    voegInzendingToe,
    soortVanType,
    type InzendingSoort,
    type InzendingState,
  } from "../core/inzending";
  import { actieveSessie, bewaarSessie, bronVoor, formaatDuur } from "./opdrachten-hulp";
  import {
    bewaarInzendingBytes,
    leesInzendingBytes,
    verwijderInzendingBytes,
  } from "./inzending-opslag";
  import {
    bewaarOpdrachtState,
    leesOpdrachtSessie,
  } from "./opdrachten-sessie";
  import { leesMediaDuur, startMediaOpname } from "./opname";
  import { t } from "../core/i18n";
  import Paneel from "./Paneel.svelte";

  interface Props {
    waarden?: Record<string, unknown>;
    records?: readonly WidmRecord[];
    soort?: InzendingSoort | "alles";
  }

  let { waarden = {}, records = [], soort = "foto" }: Props = $props();

  const eersteSessie = actieveSessie();
  let sessie = $state(eersteSessie);

  // De route geeft deze waarden één keer mee. Daarna is de sessie de bron.
  const beginSoort = untrack(() => soort);
  const beginWaarden = untrack(() => waarden);

  // Een samengevoegd hulpmiddel bewaart zijn stand onder één vaste sleutel.
  // Een oud Foto- of Videopakket houdt de oude sleutel, zodat niets verdwijnt.
  const heeftEigenSoort =
    typeof beginWaarden.soort === "string" && Boolean(beginWaarden.soort);
  const slot = heeftEigenSoort
    ? "inzending"
    : beginSoort === "foto" || beginSoort === "video" || beginSoort === "audio"
      ? beginSoort
      : "inzending";
  const basisSoort: InzendingSoort =
    beginSoort === "foto" || beginSoort === "video" || beginSoort === "audio"
      ? beginSoort
      : "foto";

  const bron = untrack(() =>
    bronVoor(eersteSessie, slot, beginWaarden, untrack(() => records)),
  );
  const definitie = untrack(() =>
    inzendingDefinitieVanWaarden(bron.waarden, bron.records, {
      toolId: slot,
      naam:
        beginSoort === "alles" || heeftEigenSoort
          ? "Inzendingen"
          : basisSoort === "foto"
            ? "Foto"
            : basisSoort === "video"
              ? "Video"
              : "Audio",
      soort: basisSoort,
    }),
  );
  const basis = maakInzendingState(definitie);
  const bewaard = eersteSessie
    ? untrack(() => leesOpdrachtSessie(eersteSessie, slot, isInzendingState))
    : undefined;
  let stand = $state<InzendingState>(
    bewaard ? leesInzendingState(basis, bewaard.state) : basis,
  );

  const spelers =
    eersteSessie?.spelers.map((speler) => speler.naam) ??
    [t("spel.knop.speler", { nummer: 1 })];
  let speler = $state(spelers[0] ?? t("spel.knop.speler", { nummer: 1 }));
  let opdrachtId = $state(definitie.opdrachten[0]?.id ?? "");
  let melding = $state("");
  let bestandsUrls = $state<Record<string, string>>({});
  const gemaakteUrls = new Set<string>();

  let soorten = $derived(definitie.soorten ?? [definitie.soort]);
  let soortKeuze = $state<InzendingSoort>(
    definitie.soorten?.[0] ?? basisSoort,
  );
  let actieveSoort = $derived(
    soorten.includes(soortKeuze) ? soortKeuze : (soorten[0] ?? basisSoort),
  );
  let meerdereSoorten = $derived(soorten.length > 1);

  // Opnemen in de browser. De opname blijft eerst een voorbeeld en gaat pas
  // naar de galerij als de speler op Bewaar drukt.
  let opname = $state<{
    url: string;
    blob: Blob;
    soort: InzendingSoort;
    duur: number;
  } | null>(null);
  let neemtOp = $state(false);
  let seconden = $state(0);
  let opnameFout = $state("");
  let actieveOpname: { stop: () => void; opruimen: () => void } | null = null;
  let opnameVerzoek = 0;
  let opnameAnnuleer = false;

  let gekozenOpdracht = $derived(
    definitie.opdrachten.find((opdracht) => opdracht.id === opdrachtId),
  );
  let kiesbareOpdrachten = $derived(
    definitie.opdrachten.filter((opdracht) => {
      const voor = opdracht.voor.trim().toLowerCase();
      return (
        !voor ||
        voor === "iedereen" ||
        voor === "everyone" ||
        voor === speler.trim().toLowerCase()
      );
    }),
  );

  $effect(() => {
    if (!kiesbareOpdrachten.some((opdracht) => opdracht.id === opdrachtId)) {
      opdrachtId = kiesbareOpdrachten[0]?.id ?? "";
    }
  });

  async function laadBeelden(): Promise<void> {
    for (const inzending of stand.inzendingen) {
      if (bestandsUrls[inzending.id]) continue;
      try {
        const blob = await leesInzendingBytes(inzending.id);
        if (blob) {
          const url = URL.createObjectURL(blob);
          gemaakteUrls.add(url);
          bestandsUrls = { ...bestandsUrls, [inzending.id]: url };
        }
      } catch {
        // Zonder bytes blijft de metadata zichtbaar.
      }
    }
  }

  onMount(() => {
    void laadBeelden();
    return () => {
      opnameVerzoek += 1;
      actieveOpname?.opruimen();
      actieveOpname = null;
      for (const url of gemaakteUrls) URL.revokeObjectURL(url);
      gemaakteUrls.clear();
    };
  });

  function bewaarState(nieuw: InzendingState): void {
    stand = nieuw;
    if (!sessie) return;
    sessie = bewaarOpdrachtState(sessie, slot, slot, nieuw);
    bewaarSessie(sessie);
  }

  /** Een bestand zonder type krijgt een type op basis van zijn extensie. */
  function typeVoorBestand(bestand: File): string {
    if (bestand.type) return bestand.type;
    const naam = bestand.name.toLowerCase();
    if (/\.(jpe?g|png|gif|webp|heic|avif)$/.test(naam)) return "image/jpeg";
    // Een webm-bestand kan beeld of alleen geluid zijn. De gekozen soort
    // bepaalt dan wat het is.
    if (/\.webm$/.test(naam)) {
      return actieveSoort === "audio" ? "audio/webm" : "video/webm";
    }
    if (/\.(mp4|mov|m4v)$/.test(naam)) return "video/mp4";
    if (/\.(mp3|wav|m4a|ogg|opus|flac)$/.test(naam)) return "audio/mpeg";
    return "application/octet-stream";
  }

  async function voegBestandToe(
    bestand: File,
    duurMs?: number,
  ): Promise<void> {
    const type = typeVoorBestand(bestand);
    const duur =
      duurMs ??
      (type.startsWith("video/") || type.startsWith("audio/")
        ? await leesMediaDuur(bestand, type)
        : undefined);
    const uitkomst = voegInzendingToe(
      stand,
      definitie,
      {
        speler,
        ...(opdrachtId ? { opdrachtId } : {}),
        bestandsnaam: bestand.name,
        type,
        bytes: bestand.size,
        ...(duur !== undefined ? { duur } : {}),
      },
      Date.now(),
    );
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? t("spel.inzending.fout.bestand");
      return;
    }
    const nieuw = uitkomst.state.inzendingen[uitkomst.state.inzendingen.length - 1]!;
    try {
      await bewaarInzendingBytes(nieuw.id, bestand);
    } catch {
      melding = t("spel.inzending.fout.bewaren");
      return;
    }
    bewaarState(uitkomst.state);
    await laadBeelden();
    melding = t("spel.inzending.toegevoegd");
  }

  async function kiesBestand(event: Event): Promise<void> {
    const invoer = event.currentTarget as HTMLInputElement;
    const bestand = invoer.files?.[0];
    invoer.value = "";
    if (!bestand) return;
    await voegBestandToe(bestand);
  }

  function stopOpname(): void {
    if (actieveOpname) {
      actieveOpname.stop();
      actieveOpname = null;
      neemtOp = false;
      return;
    }
    // De opname wacht nog op toestemming: stop hem zodra hij begint.
    opnameAnnuleer = true;
    neemtOp = false;
  }

  function opnieuwOpnemen(): void {
    if (opname) URL.revokeObjectURL(opname.url);
    opname = null;
    opnameFout = "";
  }

  async function startOpname(): Promise<void> {
    opnameFout = "";
    opnameAnnuleer = false;
    opnieuwOpnemen();
    neemtOp = true;
    seconden = 0;
    const verzoek = ++opnameVerzoek;
    const start = await startMediaOpname({
      soort: actieveSoort === "video" ? "video" : "audio",
      camera: "omgeving",
      maxSeconden: Math.max(1, Math.round(definitie.maxDuur / 1000)),
      onTik: (waarde) => {
        seconden = waarde;
      },
      onKlaar: (uitkomst) => {
        if (verzoek !== opnameVerzoek) return;
        neemtOp = false;
        actieveOpname = null;
        if ("fout" in uitkomst) {
          opnameFout =
            uitkomst.fout === "leeg"
              ? t("spel.inzending.opnemen.leeg")
              : t("spel.inzending.opnemen.geen");
          return;
        }
        const url = URL.createObjectURL(uitkomst.blob);
        gemaakteUrls.add(url);
        opname = {
          url,
          blob: uitkomst.blob,
          soort: actieveSoort,
          duur: uitkomst.duur,
        };
      },
    });
    if (opnameAnnuleer || verzoek !== opnameVerzoek) {
      if (start.ok) start.opruimen();
      return;
    }
    if (!start.ok) {
      neemtOp = false;
      opnameFout =
        start.fout === "toegang"
          ? t("spel.inzending.opnemen.toegang")
          : t("spel.inzending.opnemen.geen");
      return;
    }
    actieveOpname = { stop: start.stop, opruimen: start.opruimen };
  }

  async function bewaarOpname(): Promise<void> {
    if (!opname) return;
    const extensie = opname.blob.type.includes("mp4") ? "mp4" : "webm";
    const bestand = new File(
      [opname.blob],
      `opname-${stand.inzendingen.length + 1}.${extensie}`,
      { type: opname.blob.type || (opname.soort === "video" ? "video/webm" : "audio/webm") },
    );
    await voegBestandToe(bestand, opname.duur);
    opnieuwOpnemen();
  }

  function beoordeel(id: string, cijfer: number): void {
    const uitkomst = beoordeelInzending(stand, id, cijfer);
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? t("spel.inzending.fout.cijfer");
      return;
    }
    bewaarState(uitkomst.state);
  }

  function kiesWinnaar(id: string): void {
    const uitkomst = kiesInzendingWinnaar(stand, id);
    if (uitkomst.ok) bewaarState(uitkomst.state);
  }

  async function verwijder(id: string): Promise<void> {
    const uitkomst = verwijderInzending(stand, id);
    if (!uitkomst.ok) return;
    const url = bestandsUrls[id];
    if (url) {
      URL.revokeObjectURL(url);
      gemaakteUrls.delete(url);
    }
    bestandsUrls = Object.fromEntries(
      Object.entries(bestandsUrls).filter(([sleutel]) => sleutel !== id),
    );
    try {
      await verwijderInzendingBytes(id);
    } catch {
      // De metadata is al weg. Een achtergebleven blob ruimt de browser op.
    }
    bewaarState(uitkomst.state);
    melding = t("spel.inzending.verwijderd");
  }

  let aantal = $derived(stand.inzendingen.length);
  const ACCEPT: Record<InzendingSoort, string> = {
    foto: "image/*",
    video: "video/*",
    audio: "audio/*",
  };
  const accept = $derived(
    meerdereSoorten
      ? soorten.map((optie) => ACCEPT[optie]).join(",")
      : ACCEPT[actieveSoort],
  );

  function metaTekst(): string {
    if (soorten.length > 1) {
      return t("spel.inzending.meta.alles");
    }
    return actieveSoort === "audio"
      ? t("spel.inzending.audio.meta")
      : actieveSoort === "video"
        ? t("spel.inzending.video.meta")
        : t("spel.inzending.foto.meta");
  }
</script>

<section class="opdracht inzending-view">
  <header class="kop pagina-toneel op-nacht">
    <div>
      <p class="meta">{metaTekst()}</p>
      <h1>{definitie.naam}</h1>
      <p>{definitie.opdracht || t("spel.inzending.intro")}</p>
    </div>
    <p class="meta">
      {t("spel.inzending.telling", {
        aantal,
        maximum: definitie.maxInzendingen,
        mb: Math.round(definitie.maxBytes / 1024 / 1024),
      })}{#if soorten.includes("video") || soorten.includes("audio")}{t("spel.inzending.max.duur", { duur: formaatDuur(definitie.maxDuur) })}{/if}
    </p>
  </header>

  {#if definitie.opdrachten.length > 0}
    <Paneel klasse="paneel" titel={t("spel.inzending.opdrachten")}>
      <ul class="opdrachten">
        {#each definitie.opdrachten as opdracht (opdracht.id)}
          <li>
            <strong>{opdracht.naam}</strong>
            <span>{opdracht.tekst}</span>
            <span class="meta">{t("spel.inzending.punten", {
              punten: opdracht.punten,
              voor: opdracht.voor,
            })}</span>
          </li>
        {/each}
      </ul>
    </Paneel>
  {/if}

  <Paneel klasse="paneel" titel={t("spel.inzending.insturen")}>
    <div class="formulier">
      <label class="veld">
        <span>{t("spel.inzending.speler")}</span>
        <select bind:value={speler}>
          {#each spelers as naam (naam)}
            <option value={naam}>{naam}</option>
          {/each}
        </select>
      </label>
      {#if meerdereSoorten}
        <label class="veld">
          <span>{t("spel.inzending.soort")}</span>
          <select bind:value={soortKeuze}>
            {#each soorten as optie (optie)}
              <option value={optie}>
                {optie === "foto"
                  ? t("spel.inzending.soort.foto")
                  : optie === "video"
                    ? t("spel.inzending.soort.video")
                    : t("spel.inzending.soort.audio")}
              </option>
            {/each}
          </select>
        </label>
      {/if}
      {#if kiesbareOpdrachten.length > 0}
        <label class="veld">
          <span>{t("spel.inzending.opdracht")}</span>
          <select bind:value={opdrachtId}>
            {#each kiesbareOpdrachten as opdracht (opdracht.id)}
              <option value={opdracht.id}>{opdracht.naam}</option>
            {/each}
          </select>
        </label>
      {:else if definitie.opdrachten.length > 0}
        <p class="melding veld--breed">
          {t("spel.inzending.geen.opdracht")}
        </p>
      {/if}
      <label class="veld veld--breed">
        <span>{t("spel.inzending.bestand")}</span>
        <input
          type="file"
          {accept}
          disabled={definitie.opdrachten.length > 0 && kiesbareOpdrachten.length === 0}
          onchange={kiesBestand}
        />
      </label>
    </div>

    {#if actieveSoort !== "foto"}
      <div class="opnemen">
        {#if !opname}
          <button
            class="knop knop--primair"
            type="button"
            disabled={!neemtOp &&
              definitie.opdrachten.length > 0 &&
              kiesbareOpdrachten.length === 0}
            onclick={neemtOp ? stopOpname : startOpname}
          >
            {neemtOp
              ? t("spel.inzending.opnemen.stop", { seconden })
              : actieveSoort === "video"
                ? t("spel.inzending.opnemen.video")
                : t("spel.inzending.opnemen.audio")}
          </button>
          <p class="meta">
            {t("spel.inzending.opnemen.uitleg", {
              duur: formaatDuur(definitie.maxDuur),
            })}
          </p>
          {#if opnameFout}<p class="melding" role="alert">{opnameFout}</p>{/if}
        {:else}
          <div class="opname-voorbeeld">
            {#if opname.soort === "video"}
              <!-- svelte-ignore a11y_media_has_caption -->
              <video src={opname.url} controls></video>
            {:else}
              <!-- svelte-ignore a11y_media_has_caption -->
              <audio src={opname.url} controls></audio>
            {/if}
            <div class="acties">
              <button class="knop knop--primair" type="button" onclick={bewaarOpname}>
                {t("spel.inzending.opnemen.bewaar")}
              </button>
              <button class="knop" type="button" onclick={opnieuwOpnemen}>
                {t("spel.inzending.opnemen.opnieuw")}
              </button>
            </div>
          </div>
        {/if}
      </div>
    {/if}

    {#if gekozenOpdracht}
      <p class="meta">{gekozenOpdracht.tekst}</p>
    {/if}
    {#if melding}
      <p class="melding" role="status">{melding}</p>
    {/if}
  </Paneel>

  <Paneel klasse="paneel" titel={t("spel.inzending.galerij")}>
    {#if stand.inzendingen.length === 0}
      <p>{t("spel.inzending.leeg")}</p>
    {:else}
      <div class="galerij">
        {#each stand.inzendingen as inzending (inzending.id)}
          {@const soortVanInzending = soortVanType(inzending.type)}
          <article class="inzending" class:winnaar={inzending.winnaar}>
            {#if bestandsUrls[inzending.id]}
              {#if soortVanInzending === "foto"}
                <img
                  src={bestandsUrls[inzending.id]}
                  alt={definitie.toonNamen
                    ? t("spel.inzending.van", { naam: inzending.speler })
                    : t("spel.inzending.inzending")}
                  loading="lazy"
                />
              {:else if soortVanInzending === "video"}
                <!-- svelte-ignore a11y_media_has_caption -->
                <video
                  src={bestandsUrls[inzending.id]}
                  controls
                  preload="metadata"
                ></video>
              {:else}
                <!-- svelte-ignore a11y_media_has_caption -->
                <audio src={bestandsUrls[inzending.id]} controls></audio>
              {/if}
            {:else}
              <p class="geen-beeld">{t("spel.inzending.beeld.laden")}</p>
            {/if}
            <div class="inzending-kop">
              {#if definitie.toonNamen}
                <strong>{inzending.speler}</strong>
              {:else}
                <strong>{t("spel.inzending.inzending")}</strong>
              {/if}
              {#if inzending.winnaar}<span class="badge">{t("spel.inzending.winnaar")}</span>{/if}
            </div>
            {#if definitie.beoordeling !== "Winnaar"}
              <div class="cijfers" aria-label={t("spel.inzending.cijfer")}>
                {#each [1, 2, 3, 4, 5] as cijfer (cijfer)}
                  <button
                    class="cijfer"
                    class:gekozen={inzending.cijfer === cijfer}
                    type="button"
                    onclick={() => beoordeel(inzending.id, cijfer)}
                  >{cijfer}</button>
                {/each}
              </div>
            {/if}
            <div class="acties">
              {#if definitie.beoordeling !== "Cijfers"}
                <button
                  class="knop knop--primair"
                  type="button"
                  onclick={() => kiesWinnaar(inzending.id)}
                >{t("spel.inzending.kies.winnaar")}</button>
              {/if}
              <button
                class="knop knop--gevaar"
                type="button"
                onclick={() => verwijder(inzending.id)}
              >{t("spel.inzending.verwijder")}</button>
            </div>
          </article>
        {/each}
      </div>
    {/if}
  </Paneel>
</section>
