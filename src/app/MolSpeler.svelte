<script lang="ts">
  import { t } from "../core/i18n";
  import type { MolGeheimStatus, MolProjectie } from "../core/mol";
  import { maakRolhoud } from "./rolhoud.svelte";
  import "../tools/mol/teksten-lader";

  interface Props {
    projectie: MolProjectie;
    melding?: string;
    onVraag: (tekst: string) => void;
    onHint: (id: string) => void;
    onGeheim: (id: string) => void;
  }

  let { projectie, melding = "", onVraag, onHint, onGeheim }: Props = $props();

  const rolhoud = maakRolhoud();
  let concept = $state("");

  const rolTekst = $derived(
    projectie.rol === "mol"
      ? t("mol.speler.rolcheck.mol")
      : t("mol.speler.rolcheck.kandidaat"),
  );
  const vragenNog = $derived(projectie.vragenNog);
  const kanSturen = $derived(
    projectie.molpost && vragenNog > 0 && concept.trim().length > 0,
  );

  function statusTekst(status: MolGeheimStatus): string {
    if (status === "geslaagd") return t("mol.speler.geheimen.geslaagd");
    if (status === "mislukt") return t("mol.speler.geheimen.mislukt");
    return t("mol.speler.geheimen.open");
  }

  function stuur(event: SubmitEvent): void {
    event.preventDefault();
    if (!kanSturen) return;
    onVraag(concept);
    concept = "";
  }

  
</script>

<section class="mol-speler" aria-labelledby="mol-speler-kop">
  <span class="meta">{t("mol.meta")}</span>
  <h2 id="mol-speler-kop">{t("mol.speler.titel")}</h2>

  {#if melding}
    <p class="melding" role="status">{melding}</p>
  {/if}

  {#if projectie.hulpmiddelen}
    <p class="tellers">
      <span class="chip">{t("mol.speler.jokers", { aantal: projectie.jokers })}</span>
      <span class="chip"
        >{t("mol.speler.vrijstellingen", {
          aantal: projectie.vrijstellingen,
        })}</span
      >
    </p>
  {/if}

  {#if projectie.rolcheck && projectie.rol}
    <section class="kaart rolkaart" aria-labelledby="rol-kop">
      <h3 id="rol-kop">{t("mol.speler.rolcheck.titel")}</h3>
      {#if rolhoud.zichtbaar}
        <p class="rol groot" aria-live="polite">{rolTekst}</p>
        {#if projectie.rol === "mol" && projectie.molinfo}
          <div class="molinfo">
            <span class="meta">{t("mol.speler.rolcheck.molinfo")}</span>
            <p>{projectie.molinfo}</p>
          </div>
        {/if}
        <p class="privacy">{t("mol.speler.rolcheck.openbaar")}</p>
      {:else}
        <p>{t("mol.speler.rolcheck.uitleg")}</p>
      {/if}
      <button
        class="knop knop--primair"
        type="button"
        data-rol-houd
        onpointerdown={rolhoud.toon}
        onpointerup={rolhoud.verberg}
        onpointercancel={rolhoud.verberg}
        onkeydown={rolhoud.toetsOmlaag}
        onkeyup={rolhoud.toetsOmhoog}
      >
        {rolhoud.zichtbaar
          ? t("mol.speler.rolcheck.verberg")
          : t("mol.speler.rolcheck.houd")}
      </button>
    </section>
  {:else if projectie.rolcheck}
    <p class="meta">{t("mol.speler.rolcheck.uit")}</p>
  {/if}

  {#if projectie.molpost}
    <section class="kaart" aria-labelledby="molpost-kop">
      <span class="meta">{t("mol.speler.molpost.titel")}</span>
      <h3 id="molpost-kop">{t("mol.speler.molpost.titel")}</h3>
      <p>{t("mol.speler.molpost.uitleg")}</p>
      {#if projectie.vragen.length === 0}
        <p class="leeg">{t("mol.speler.molpost.leeg")}</p>
      {:else}
        <ul class="vragen">
          {#each projectie.vragen as vraag (vraag.id)}
            <li class="vraag">
              <p class="vraagtekst">{vraag.tekst}</p>
              {#if vraag.antwoord}
                <p class="antwoord">
                  <strong>{t("mol.speler.molpost.antwoord")}</strong>
                  {vraag.antwoord}
                </p>
              {:else}
                <p class="meta">{t("mol.speler.molpost.wacht")}</p>
              {/if}
            </li>
          {/each}
        </ul>
      {/if}
      {#if vragenNog > 0}
        <form class="composer" onsubmit={stuur}>
          <label for="molpost-invoer">{t("mol.speler.molpost.placeholder")}</label>
          <textarea
            id="molpost-invoer"
            rows="2"
            maxlength="500"
            bind:value={concept}
            placeholder={t("mol.speler.molpost.placeholder")}
          ></textarea>
          <p class="meta">
            {t("mol.speler.molpost.nog", {
              aantal: vragenNog,
              opdracht: projectie.opdracht,
            })}
          </p>
          <button
            class="knop knop--primair"
            type="submit"
            disabled={!kanSturen}
          >
            {t("mol.speler.molpost.stuur")}
          </button>
        </form>
      {:else}
        <p class="meta">{t("mol.speler.molpost.op")}</p>
      {/if}
    </section>
  {/if}

  {#if projectie.hints && projectie.hints.length > 0}
    <section class="kaart" aria-labelledby="hints-kop">
      <span class="meta">{t("mol.speler.hints.titel")}</span>
      <h3 id="hints-kop">{t("mol.speler.hints.titel")}</h3>
      <ul class="hints">
        {#each projectie.hints as hint (hint.id)}
          {@const teWeinig = hint.kosten > projectie.jokers}
          <li class="hint">
            <p class="hinttekst">{hint.tekst}</p>
            {#if hint.vrijgegeven}
              <p class="meta">{t("mol.speler.hints.vrij")}</p>
            {:else}
              <p class="meta">
                {hint.kosten === 1
                  ? t("mol.speler.hints.kosten", { aantal: hint.kosten })
                  : t("mol.speler.hints.kostenMeer", { aantal: hint.kosten })}
              </p>
              {#if teWeinig}
                <p class="waarschuwing">
                  {projectie.jokers === 1
                    ? t("mol.speler.hints.teWeinigEen", {
                        nodig: hint.kosten,
                      })
                    : t("mol.speler.hints.teWeinig", {
                        heeft: projectie.jokers,
                        nodig: hint.kosten,
                      })}
                </p>
              {/if}
              <button
                class="knop"
                type="button"
                disabled={teWeinig}
                onclick={() => onHint(hint.id)}
              >
                {t("mol.speler.hints.neem")}
              </button>
            {/if}
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  {#if projectie.geheimen.length > 0}
    <section class="kaart" aria-labelledby="geheim-kop">
      <span class="meta">{t("mol.speler.geheimen.titel")}</span>
      <h3 id="geheim-kop">{t("mol.speler.geheimen.titel")}</h3>
      {#each projectie.geheimen as geheim (geheim.id)}
        <article class="geheim" aria-labelledby={`geheim-${geheim.id}`}>
          <h4 id={`geheim-${geheim.id}`}>{geheim.naam}</h4>
          <p>{geheim.tekst}</p>
          {#if geheim.beloning}
            <p class="meta">
              {t("mol.speler.geheimen.beloning")}: {geheim.beloning}
            </p>
          {/if}
          {#if geheim.straf}
            <p class="meta">
              {t("mol.speler.geheimen.straf")}: {geheim.straf}
            </p>
          {/if}
          <p class="status">{statusTekst(geheim.status)}</p>
          {#if geheim.status === "open" && !geheim.gemeld}
            <button
              class="knop"
              type="button"
              onclick={() => onGeheim(geheim.id)}
            >
              {t("mol.speler.geheimen.gedaan")}
            </button>
          {:else if geheim.gemeld && geheim.status === "open"}
            <p class="meta">{t("mol.speler.geheimen.gemeld")}</p>
          {/if}
        </article>
      {/each}
    </section>
  {/if}
</section>

<style>
  .mol-speler {
    display: grid;
    gap: 1.75rem;
    min-inline-size: 0;
  }

  h2 {
    margin: 0;
    font-size: clamp(1.6rem, 4vw, 2.1rem);
  }

  h3 {
    margin: 0;
    font-size: 1.3rem;
  }

  h4 {
    margin: 0;
    font-size: 1.1rem;
  }

  .tellers {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin: 0;
  }

  .chip {
    padding: 0.35rem 0.65rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 999px;
    background: var(--thema-paneel-2);
    font-size: 0.85rem;
  }

  .rolkaart {
    border-left: 4px solid var(--thema-accent);
  }

  .rol.groot {
    margin: 0;
    font-size: clamp(1.8rem, 6vw, 2.6rem);
    font-weight: 800;
    letter-spacing: 0.01em;
  }

  .privacy {
    color: var(--thema-tekst-zwak);
  }

  .molinfo {
    display: grid;
    gap: 0.35rem;
    padding: 0.85rem 1rem;
    border-left: 3px solid var(--thema-accent);
    border-radius: 0 0.5rem 0.5rem 0;
    background: var(--thema-paneel-2);
  }

  .molinfo p {
    margin: 0;
    overflow-wrap: anywhere;
  }

  .leeg {
    color: var(--thema-tekst-zwak);
  }

  .vragen,
  .hints {
    display: grid;
    gap: 0.85rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .vraag,
  .hint,
  .geheim {
    display: grid;
    gap: 0.5rem;
    padding: 0.9rem 1rem;
    border-radius: 0.6rem;
    background: var(--thema-paneel-2);
    min-inline-size: 0;
  }

  .vraag p,
  .hint p,
  .geheim p {
    margin: 0;
    overflow-wrap: anywhere;
  }

  .vraagtekst,
  .hinttekst {
    font-weight: 600;
  }

  .antwoord {
    padding-left: 0.75rem;
    border-left: 3px solid var(--thema-accent);
  }

  .composer {
    display: grid;
    gap: 0.6rem;
    min-inline-size: 0;
  }

  .composer label {
    font-weight: 600;
  }

  textarea {
    inline-size: 100%;
    min-inline-size: 0;
    padding: 0.65rem 0.75rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-paneel-2);
    color: var(--thema-tekst);
    font: inherit;
  }

  .status {
    font-weight: 700;
  }

  .geheim {
    border-left: 3px solid var(--thema-accent);
  }
</style>
