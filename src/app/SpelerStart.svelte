<script lang="ts">
  import { t } from "../core/i18n";
  import Mascotte from "./Mascotte.svelte";
  import "./teksten/verbinding";
  import "./teksten/verbinding-en-lader";

  interface Props {
    fase: "code" | "verbinden" | "naam" | "wacht" | "fout";
    codeInvoer: string;
    codeFout: string;
    statusLabel: string;
    namen: string[];
    sessieNaam: string | null;
    fout: string;
    onKiesCode: (event: SubmitEvent) => void;
    onKiesNaam: (naam: string) => void;
    onWissel: () => void;
    onOpnieuw: () => void;
    onNaarCode: () => void;
  }

  let {
    fase,
    codeInvoer = $bindable(""),
    codeFout,
    statusLabel,
    namen,
    sessieNaam,
    fout,
    onKiesCode,
    onKiesNaam,
    onWissel,
    onOpnieuw,
    onNaarCode,
  }: Props = $props();
</script>

{#if fase === "code"}
    <form class="kaart speler-form op-nacht" onsubmit={onKiesCode}>
      <div class="speler-mol"><Mascotte /></div>
      <label for="kamer-code">{t("verbinding.speler.code")}</label>
      <input
        id="kamer-code"
        type="text"
        inputmode="text"
        autocomplete="off"
        autocapitalize="characters"
        maxlength="6"
        bind:value={codeInvoer}
        placeholder="4F7K2M"
      />
      <button class="knop knop--primair" type="submit">
        {t("verbinding.speler.codeKnop")}
      </button>
      {#if codeFout}
        <p class="waarschuwing" role="status">{codeFout}</p>
      {/if}
    </form>
    <details class="speler-uitleg">
      <summary>{t("verbinding.speler.nieuw")}</summary>
      <ul>
        <li>{t("verbinding.speler.nieuw.mol")}</li>
        <li>{t("verbinding.speler.nieuw.pot")}</li>
        <li>{t("verbinding.speler.nieuw.test")}</li>
      </ul>
    </details>
  {:else if fase === "verbinden"}
    <section class="kaart speler-status" aria-live="polite">
      <h2>{t("verbinding.speler.verbinden")}</h2>
      <p class="meta">{t("verbinding.speler.evenGeduld")}</p>
    </section>
  {:else if fase === "naam"}
    <section class="kaart" aria-labelledby="naam-kop">
      <h2 id="naam-kop">{t("verbinding.speler.kiesNaam")}</h2>
      <p>{t("verbinding.speler.kiesNaamUitleg")}</p>
      {#if sessieNaam}
        <p class="meta">{t("verbinding.speler.sessie", { naam: sessieNaam })}</p>
      {/if}
      <ul class="naam-lijst">
        {#each namen as naam (naam)}
          <li>
            <button class="knop" type="button" onclick={() => onKiesNaam(naam)}>
              {naam}
            </button>
          </li>
        {/each}
      </ul>
    </section>
  {:else if fase === "wacht"}
    <section class="kaart speler-status" aria-live="polite">
      <h2>{t("verbinding.speler.wacht")}</h2>
      {#if sessieNaam}
        <p>{t("verbinding.speler.sessie", { naam: sessieNaam })}</p>
      {/if}
      <p class="meta">{statusLabel}</p>
      <div class="acties">
        <button class="knop" type="button" onclick={onWissel}>
          {t("verbinding.speler.wissel")}
        </button>
      </div>
    </section>

{:else if fase === "fout"}
    <section class="kaart speler-status" aria-live="assertive">
      <h2>{t("verbinding.speler.mislukt")}</h2>
      <p class="waarschuwing">{fout}</p>
      <div class="acties">
        <button class="knop knop--primair" type="button" onclick={onOpnieuw}>
          {t("verbinding.speler.opnieuw")}
        </button>
        <button class="knop" type="button" onclick={onNaarCode}>
          {t("verbinding.speler.andereCode")}
        </button>
      </div>
    </section>
{/if}
