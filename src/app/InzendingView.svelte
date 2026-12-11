<script lang="ts">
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
  import { t } from "../core/i18n";

  interface Props {
    waarden?: Record<string, unknown>;
    records?: readonly WidmRecord[];
    soort?: "foto" | "video";
  }

  let { waarden = {}, records = [], soort = "foto" }: Props = $props();

  const eersteSessie = actieveSessie();
  let sessie = $state(eersteSessie);
  const bron = untrack(() => bronVoor(eersteSessie, soort, waarden, records));
  const definitie = untrack(() =>
    inzendingDefinitieVanWaarden(bron.waarden, bron.records, {
      toolId: soort,
      naam: soort === "foto" ? "Foto" : "Video",
      soort,
    }),
  );
  const basis = maakInzendingState(definitie);
  const bewaard = eersteSessie
    ? untrack(() => leesOpdrachtSessie(eersteSessie, soort, isInzendingState))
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
          bestandsUrls = {
            ...bestandsUrls,
            [inzending.id]: URL.createObjectURL(blob),
          };
        }
      } catch {
        // Zonder bytes blijft de metadata zichtbaar.
      }
    }
  }

  onMount(() => {
    void laadBeelden();
    return () => {
      for (const url of Object.values(bestandsUrls)) {
        URL.revokeObjectURL(url);
      }
    };
  });

  function bewaarState(nieuw: InzendingState): void {
    stand = nieuw;
    if (!sessie) return;
    sessie = bewaarOpdrachtState(sessie, soort, soort, nieuw);
    bewaarSessie(sessie);
  }

  async function leesDuurMs(bestand: File): Promise<number | undefined> {
    if (!bestand.type.startsWith("video/")) return undefined;
    if (typeof document === "undefined") return undefined;
    return await new Promise<number | undefined>((resolve) => {
      const video = document.createElement("video");
      const url = URL.createObjectURL(bestand);
      let klaar = false;
      let timer: number | undefined;
      const afronden = (duur?: number): void => {
        if (klaar) return;
        klaar = true;
        if (timer !== undefined) clearTimeout(timer);
        video.onloadedmetadata = null;
        video.ondurationchange = null;
        video.onseeked = null;
        video.onerror = null;
        video.removeAttribute("src");
        video.load();
        URL.revokeObjectURL(url);
        resolve(duur);
      };
      timer = window.setTimeout(() => afronden(undefined), 5000);
      video.preload = "metadata";
      const probeerDuur = (): boolean => {
        const duur = video.duration;
        if (!Number.isFinite(duur) || duur <= 0) return false;
        afronden(Math.round(duur * 1000));
        return true;
      };
      video.onloadedmetadata = () => {
        if (probeerDuur()) return;
        // Een WebM uit MediaRecorder heeft soms geen duur in de metadata.
        // Zoek het einde op, dan vult de browser de duur alsnog in.
        video.currentTime = 1e101;
      };
      video.ondurationchange = () => {
        probeerDuur();
      };
      video.onseeked = () => {
        probeerDuur();
      };
      video.onerror = () => afronden(undefined);
      video.src = url;
    });
  }

  async function kiesBestand(event: Event): Promise<void> {
    const invoer = event.currentTarget as HTMLInputElement;
    const bestand = invoer.files?.[0];
    invoer.value = "";
    if (!bestand) return;
    const duur = soort === "video" ? await leesDuurMs(bestand) : undefined;
    const uitkomst = voegInzendingToe(
      stand,
      definitie,
      {
        speler,
        ...(opdrachtId ? { opdrachtId } : {}),
        bestandsnaam: bestand.name,
        type: bestand.type,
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
    if (url) URL.revokeObjectURL(url);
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
</script>

<section class="opdracht">
  <header class="kop">
    <div>
      <p class="meta">{soort === "foto" ? t("spel.inzending.foto.meta") : t("spel.inzending.video.meta")}</p>
      <h1>{definitie.naam}</h1>
      <p>{definitie.opdracht || t("spel.inzending.intro")}</p>
    </div>
    <p class="meta">
      {t("spel.inzending.telling", {
        aantal,
        maximum: definitie.maxInzendingen,
        mb: Math.round(definitie.maxBytes / 1024 / 1024),
      })}{#if soort === "video"
        }{t("spel.inzending.max.duur", { duur: formaatDuur(definitie.maxDuur) })}{/if}
    </p>
  </header>

  {#if definitie.opdrachten.length > 0}
    <section class="paneel">
      <h2>{t("spel.inzending.opdrachten")}</h2>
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
    </section>
  {/if}

  <section class="paneel">
    <h2>{t("spel.inzending.insturen")}</h2>
    <div class="formulier">
      <label class="veld">
        <span>{t("spel.inzending.speler")}</span>
        <select bind:value={speler}>
          {#each spelers as naam (naam)}
            <option value={naam}>{naam}</option>
          {/each}
        </select>
      </label>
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
          accept={soort === "foto" ? "image/*" : "video/*"}
          disabled={definitie.opdrachten.length > 0 && kiesbareOpdrachten.length === 0}
          onchange={kiesBestand}
        />
      </label>
    </div>
    {#if gekozenOpdracht}
      <p class="meta">{gekozenOpdracht.tekst}</p>
    {/if}
    {#if melding}
      <p class="melding" role="status">{melding}</p>
    {/if}
  </section>

  <section class="paneel">
    <h2>{t("spel.inzending.galerij")}</h2>
    {#if stand.inzendingen.length === 0}
      <p>{t("spel.inzending.leeg")}</p>
    {:else}
      <div class="galerij">
        {#each stand.inzendingen as inzending (inzending.id)}
          <article class="inzending" class:winnaar={inzending.winnaar}>
            {#if bestandsUrls[inzending.id]}
              {#if soort === "foto"}
                <img
                  src={bestandsUrls[inzending.id]}
                  alt={definitie.toonNamen
                    ? t("spel.inzending.van", { naam: inzending.speler })
                    : t("spel.inzending.inzending")}
                  loading="lazy"
                />
              {:else}
                <!-- svelte-ignore a11y_media_has_caption -->
                <video
                  src={bestandsUrls[inzending.id]}
                  controls
                  preload="metadata"
                ></video>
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
  </section>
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
    max-inline-size: 48rem;
    margin: 0;
  }

  .meta {
    color: var(--thema-tekst-zacht);
    font-size: 0.9rem;
  }

  .paneel {
    padding: clamp(1.25rem, 4vw, 2rem);
    border-inline-start: 4px solid var(--thema-accent);
    border-radius: 0.75rem;
    background: var(--thema-paneel);
  }

  .paneel h2 {
    margin: 0 0 1rem;
    font-size: clamp(1.4rem, 3vw, 1.8rem);
  }

  .opdrachten {
    display: grid;
    gap: 0.8rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .opdrachten li {
    display: grid;
    gap: 0.3rem;
    padding: 0.85rem 1rem;
    border-radius: 0.5rem;
    background: var(--thema-achtergrond);
  }

  .formulier {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
    gap: 1rem;
    align-items: end;
  }

  .veld {
    display: grid;
    gap: 0.35rem;
    min-inline-size: 0;
  }

  .veld input,
  .veld select {
    inline-size: 100%;
    min-inline-size: 0;
    padding: 0.65rem 0.75rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font: inherit;
  }

  .veld--breed {
    grid-column: 1 / -1;
  }

  .melding {
    margin-block-start: 1rem;
    font-weight: 600;
  }

  .galerij {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr));
    gap: 1rem;
  }

  .inzending {
    display: grid;
    gap: 0.75rem;
    align-content: start;
    padding: 0.85rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.75rem;
    background: var(--thema-achtergrond);
    min-inline-size: 0;
  }

  .inzending.winnaar {
    border-color: var(--thema-accent);
    box-shadow: 0 0 0 2px var(--thema-accent-zacht);
  }

  .inzending img,
  .inzending video {
    inline-size: 100%;
    block-size: auto;
    max-block-size: 18rem;
    border-radius: 0.5rem;
    background: #000;
    object-fit: cover;
  }

  .geen-beeld {
    margin: 0;
    padding: 2rem 1rem;
    text-align: center;
    color: var(--thema-tekst-zacht);
  }

  .inzending-kop {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .badge {
    padding: 0.15rem 0.5rem;
    border-radius: 999px;
    background: var(--thema-accent);
    color: var(--thema-op-accent, #fff);
    font-size: 0.8rem;
    font-weight: 700;
  }

  .cijfers {
    display: flex;
    gap: 0.35rem;
  }

  .cijfer {
    inline-size: 2.2rem;
    block-size: 2.2rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.45rem;
    background: var(--thema-paneel);
    color: var(--thema-tekst);
    font: inherit;
    cursor: pointer;
  }

  .cijfer.gekozen {
    background: var(--thema-accent);
    border-color: var(--thema-accent);
    color: var(--thema-op-accent, #fff);
    font-weight: 700;
  }

  .acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .knop--gevaar {
    border-color: var(--thema-gevaar, #a33);
    color: var(--thema-gevaar, #a33);
  }

  @media (max-width: 480px) {
    .acties > * {
      flex: 1 1 100%;
    }
  }
</style>
