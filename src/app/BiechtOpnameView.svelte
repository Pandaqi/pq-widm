<script lang="ts">
  import "./teksten/spel-ui-lader";
  import "./teksten/spelUiTeksten-biecht-opname-lader";
  import { onMount, untrack } from "svelte";
  import type { WidmRecord } from "../core/widm";
  import type { WidmSessieBestand } from "../core/formaten/sessie";
  import { t } from "../core/i18n";
  import { actieveSessie, bronVoor, formaatDuur } from "./opdrachten-hulp";
  import {
    bewaarBiecht,
    biechtenVanSessie,
    leesBiechtBytes,
    verwijderBiecht,
    type BiechtOpname,
    type BiechtSoort,
  } from "./biecht-sessie";
  import { startMediaOpname } from "./opname";
  import Paneel from "./Paneel.svelte";
  import BiechtView from "./BiechtView.svelte";

  interface Props {
    waarden?: Record<string, unknown>;
    records?: readonly WidmRecord[];
  }

  let { waarden = {}, records = [] }: Props = $props();

  const eersteSessie = untrack(() => actieveSessie());
  const sessie: WidmSessieBestand | undefined = eersteSessie;
  const sessieId = sessie?.id ?? "los";
  const bron = untrack(() => bronVoor(sessie, "biecht", waarden, records));

  function tekst(sleutel: string, standaard = ""): string {
    const waarde = bron.waarden[sleutel];
    return typeof waarde === "string" && waarde.trim()
      ? waarde.trim()
      : standaard;
  }

  function getal(sleutel: string, standaard: number): number {
    const waarde = bron.waarden[sleutel];
    return typeof waarde === "number" && Number.isFinite(waarde) && waarde > 0
      ? Math.trunc(waarde)
      : standaard;
  }

  const soort: BiechtSoort = (() => {
    const naam = tekst("soort", "Video").toLowerCase();
    if (naam.startsWith("audio") || naam.startsWith("geluid")) return "audio";
    if (naam.startsWith("tekst")) return "tekst";
    return "video";
  })();
  const vraag = tekst("vraag");
  const maxDuur = getal("maxduur", 60_000);
  const maxTekens = getal("maxtekens", 600);
  const anoniem = bron.waarden.anoniem === true;
  const onthul = tekst("onthul", "BijAfterparty");
  const naam = tekst("naam") || "Biecht";

  const spelers =
    sessie?.spelers.map((speler) => speler.naam) ??
    [t("spel.knop.speler", { nummer: 1 })];
  let speler = $state(spelers[0] ?? t("spel.knop.speler", { nummer: 1 }));

  let alle = $state<BiechtOpname[]>([]);
  let eigen = $derived(
    alle.filter((item) => item.speler === speler),
  );
  let urls = $state<Record<string, string>>({});
  const gemaakteUrls = new Set<string>();
  let melding = $state("");
  let fout = $state("");

  let opname = $state<{ url: string; blob: Blob; duur: number } | null>(null);
  let neemtOp = $state(false);
  let seconden = $state(0);
  let actieveOpname: { stop: () => void; opruimen: () => void } | null = null;
  let opnameVerzoek = 0;
  let opnameAnnuleer = false;

  let tekstInvoer = $state("");

  const maximumSeconden = Math.max(1, Math.round(maxDuur / 1000));

  async function ververs(): Promise<void> {
    alle = biechtenVanSessie(sessieId);
    for (const item of alle) {
      if (item.soort === "tekst" || urls[item.id]) continue;
      try {
        const blob = await leesBiechtBytes(item.id);
        if (!blob) continue;
        const url = URL.createObjectURL(blob);
        gemaakteUrls.add(url);
        urls = { ...urls, [item.id]: url };
      } catch {
        // Zonder bytes blijft de regel zichtbaar zonder speler.
      }
    }
  }

  onMount(() => {
    void ververs();
    return () => {
      opnameVerzoek += 1;
      actieveOpname?.opruimen();
      actieveOpname = null;
      if (opname) URL.revokeObjectURL(opname.url);
      for (const url of gemaakteUrls) URL.revokeObjectURL(url);
      gemaakteUrls.clear();
    };
  });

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

  function wisOpname(): void {
    if (opname) {
      URL.revokeObjectURL(opname.url);
      gemaakteUrls.delete(opname.url);
    }
    opname = null;
    fout = "";
  }

  async function startOpname(): Promise<void> {
    fout = "";
    wisOpname();
    if (soort === "tekst") return;
    seconden = 0;
    opnameAnnuleer = false;
    neemtOp = true;
    const verzoek = ++opnameVerzoek;
    const start = await startMediaOpname({
      soort: soort === "video" ? "video" : "audio",
      camera: "zelf",
      maxSeconden: maximumSeconden,
      onTik: (waarde) => {
        seconden = waarde;
      },
      onKlaar: (uitkomst) => {
        if (verzoek !== opnameVerzoek) return;
        neemtOp = false;
        actieveOpname = null;
        if ("fout" in uitkomst) {
          fout =
            uitkomst.fout === "leeg"
              ? t("spel.biechtopname.opnemen.leeg")
              : t("spel.biechtopname.opnemen.geen");
          return;
        }
        const url = URL.createObjectURL(uitkomst.blob);
        gemaakteUrls.add(url);
        opname = { url, blob: uitkomst.blob, duur: uitkomst.duur };
      },
    });
    if (opnameAnnuleer || verzoek !== opnameVerzoek) {
      if (start.ok) start.opruimen();
      return;
    }
    if (!start.ok) {
      neemtOp = false;
      fout =
        start.fout === "toegang"
          ? t("spel.biechtopname.opnemen.toegang")
          : t("spel.biechtopname.opnemen.geen");
      return;
    }
    actieveOpname = { stop: start.stop, opruimen: start.opruimen };
  }

  async function bewaarOpname(): Promise<void> {
    if (!opname) return;
    const bewaard = await bewaarBiecht({
      sessieId,
      speler,
      soort,
      vraag,
      blob: opname.blob,
      duur: opname.duur,
      anoniem,
      onthul,
    });
    if (!bewaard) {
      fout = t("spel.biechtopname.fout.bewaren");
      return;
    }
    wisOpname();
    melding = t("spel.biechtopname.bevestigd");
    await ververs();
  }

  async function bewaarTekst(): Promise<void> {
    const bewaard = await bewaarBiecht({
      sessieId,
      speler,
      soort: "tekst",
      vraag,
      tekst: tekstInvoer,
      anoniem,
      onthul,
    });
    if (!bewaard) {
      fout = t("spel.biechtopname.fout.tekst");
      return;
    }
    tekstInvoer = "";
    fout = "";
    melding = t("spel.biechtopname.bevestigd");
    await ververs();
  }

  async function verwijder(item: BiechtOpname): Promise<void> {
    if (!window.confirm(t("spel.biechtopname.verwijder.vraag"))) return;
    const gelukt = await verwijderBiecht(item.id);
    if (!gelukt) {
      fout = t("spel.biechtopname.fout.verwijderen");
      return;
    }
    const url = urls[item.id];
    if (url) {
      URL.revokeObjectURL(url);
      gemaakteUrls.delete(url);
    }
    urls = Object.fromEntries(
      Object.entries(urls).filter(([sleutel]) => sleutel !== item.id),
    );
    melding = t("spel.biechtopname.verwijderd");
    await ververs();
  }

  function toonNaam(item: BiechtOpname): boolean {
    return !anoniem || item.speler === speler;
  }

  // Een oud pakket schreef zijn vragen onder `Biecht`. Dat gedrag blijft
  // werken: herken de oude sleutels en toon het Verhoor zoals voorheen.
  const oudVerhoor = (() => {
    const oudeSleutels = ["modus", "liegen", "maxvragen", "betaal"];
    return (
      oudeSleutels.some((sleutel) => sleutel in bron.waarden) ||
      bron.records.some(
        (record) => record.soort.trim().toLowerCase() === "vraag",
      )
    );
  })();
</script>

{#if oudVerhoor}
  <BiechtView
    waarden={bron.waarden}
    records={bron.records}
    slot="biecht"
    alleenMeegegeven
  />
{:else}
<section class="biecht-opname">
  <header class="kop pagina-toneel op-nacht">
    <p class="meta">{t("spel.biechtopname.meta")}</p>
    <h1>{naam}</h1>
    <p>{t("spel.biechtopname.intro")}</p>
  </header>

  {#if vraag}
    <div class="vraag">
      <span class="meta">{t("spel.biechtopname.vraag")}</span>
      <p>{vraag}</p>
    </div>
  {/if}

  <Paneel klasse="paneel" titel={t("spel.biechtopname.jouw")}>
    <label class="veld">
      <span>{t("spel.biechtopname.speler")}</span>
      <select bind:value={speler}>
        {#each spelers as optie (optie)}
          <option value={optie}>{optie}</option>
        {/each}
      </select>
    </label>

    {#if soort === "tekst"}
      <label class="veld veld--breed">
        <span>{t("spel.biechtopname.tekst")}</span>
        <textarea
          bind:value={tekstInvoer}
          maxlength={maxTekens}
          rows="6"
          placeholder={t("spel.biechtopname.tekst.placeholder")}
        ></textarea>
      </label>
      <button
        class="knop knop--primair"
        type="button"
        disabled={!tekstInvoer.trim()}
        onclick={bewaarTekst}
      >{t("spel.biechtopname.tekst.bewaar")}</button>
    {:else}
      <p class="meta">
        {t("spel.biechtopname.opnemen.uitleg", {
          duur: formaatDuur(maxDuur),
        })}
      </p>
      {#if !opname}
        <button
          class="knop knop--primair"
          type="button"
          onclick={neemtOp ? stopOpname : startOpname}
        >
          {neemtOp
            ? t("spel.biechtopname.opnemen.stop", { seconden })
            : soort === "video"
              ? t("spel.biechtopname.opnemen.video")
              : t("spel.biechtopname.opnemen.audio")}
        </button>
      {:else}
        <div class="voorbeeld">
          {#if soort === "video"}
            <!-- svelte-ignore a11y_media_has_caption -->
            <video src={opname.url} controls></video>
          {:else}
            <!-- svelte-ignore a11y_media_has_caption -->
            <audio src={opname.url} controls></audio>
          {/if}
          <div class="acties">
            <button
              class="knop knop--primair"
              type="button"
              onclick={bewaarOpname}
            >{t("spel.biechtopname.bewaar")}</button>
            <button class="knop" type="button" onclick={wisOpname}>
              {t("spel.biechtopname.opnieuw")}
            </button>
          </div>
        </div>
      {/if}
    {/if}

    {#if anoniem}
      <p class="meta">{t("spel.biechtopname.anoniem")}</p>
    {/if}
    {#if onthul === "BijAfterparty"}
      <p class="meta">{t("spel.biechtopname.afterparty")}</p>
    {/if}
    {#if fout}
      <p class="melding fout" role="alert">{fout}</p>
    {/if}
    {#if melding}
      <p class="melding" role="status">{melding}</p>
    {/if}
  </Paneel>

  <Paneel klasse="paneel" titel={t("spel.biechtopname.lijst")}>
    {#if eigen.length === 0}
      <p>{t("spel.biechtopname.leeg")}</p>
    {:else}
      <ul class="lijst">
        {#each eigen as item (item.id)}
          <li>
            <div class="lijst-kop">
              {#if toonNaam(item)}<strong>{item.speler}</strong>{/if}
              <span class="meta">
                {item.soort === "video"
                  ? t("spel.biechtopname.soort.video")
                  : item.soort === "audio"
                    ? t("spel.biechtopname.soort.audio")
                    : t("spel.biechtopname.soort.tekst")}
              </span>
            </div>
            {#if item.vraag}<p class="meta">{item.vraag}</p>{/if}
            {#if item.soort === "tekst"}
              <p>{item.tekst}</p>
            {:else if urls[item.id]}
              {#if item.soort === "video"}
                <!-- svelte-ignore a11y_media_has_caption -->
                <video src={urls[item.id]} controls preload="metadata"></video>
              {:else}
                <!-- svelte-ignore a11y_media_has_caption -->
                <audio src={urls[item.id]} controls></audio>
              {/if}
            {/if}
            <button
              class="knop knop--gevaar"
              type="button"
              onclick={() => verwijder(item)}
            >{t("spel.biechtopname.verwijder")}</button>
          </li>
        {/each}
      </ul>
    {/if}
  </Paneel>
</section>
{/if}

<style>
  .biecht-opname {
    display: grid;
    gap: 1.75rem;
    min-inline-size: 0;
  }

  .kop h1 {
    margin: 0.2rem 0 0.5rem;
    font-size: clamp(2rem, 5vw, 2.75rem);
  }

  .kop p {
    max-inline-size: 48rem;
    margin: 0;
    line-height: 1.6;
  }

  .meta {
    color: var(--thema-tekst-zwak);
    font-size: 0.9rem;
  }

  .vraag {
    display: grid;
    gap: 0.35rem;
    padding: 1.35rem 1.5rem;
    border-inline-start: 4px solid var(--thema-accent);
    border-radius: 0 0.75rem 0.75rem 0;
    background: var(--thema-accent-zacht);
  }

  .vraag p {
    margin: 0;
    font-size: clamp(1.15rem, 3vw, 1.5rem);
    font-weight: 650;
    line-height: 1.4;
  }

  :global(.biecht-opname .paneel) {
    display: grid;
    gap: 1rem;
    padding: clamp(1.25rem, 4vw, 2rem);
    border-inline-start: 4px solid var(--thema-accent);
    border-radius: 0.75rem;
    background: var(--thema-paneel);
  }

  .veld {
    display: grid;
    gap: 0.4rem;
    max-inline-size: 32rem;
  }

  .veld--breed {
    max-inline-size: none;
  }

  .veld select,
  .veld textarea {
    inline-size: 100%;
    min-inline-size: 0;
    padding: 0.7rem 0.8rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font: inherit;
  }

  .veld textarea {
    min-block-size: 9rem;
    resize: vertical;
    line-height: 1.55;
  }
.knop {
    min-block-size: 3rem;
    justify-self: start;
}

  .voorbeeld {
    display: grid;
    gap: 1rem;
  }

  .voorbeeld video,
  .voorbeeld audio {
    inline-size: 100%;
    max-block-size: 22rem;
    border-radius: 0.5rem;
    background: var(--thema-achtergrond);
  }

  .acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem;
  }

  .melding {
    margin: 0;
    font-weight: 600;
  }

  .melding.fout {
    color: var(--thema-gevaar);
  }

  .lijst {
    display: grid;
    gap: 1rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .lijst li {
    display: grid;
    gap: 0.6rem;
    padding: 1rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.6rem;
    background: var(--thema-paneel-2);
    min-inline-size: 0;
  }

  .lijst-kop {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .lijst video,
  .lijst audio {
    inline-size: 100%;
    max-block-size: 18rem;
    border-radius: 0.45rem;
    background: var(--thema-achtergrond);
  }
.lijst .knop {
    justify-self: start;
}

  @media (max-width: 480px) {
    .acties > * {
      flex: 1 1 100%;
    }
  }
</style>
