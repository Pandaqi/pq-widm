<script lang="ts">
  import { t } from "../core/i18n";
  import type { OpslagLaag } from "./opslag-lagen";

  interface Props {
    opslagFout: boolean;
    opslagLaag: OpslagLaag;
    aantalSessies: number;
    melding: string;
    notificaties: boolean;
    offlineTip: boolean;
    wachtOpUpdate: boolean;
    importFout: { naam: string; bericht: string } | null;
    heeftMislukteFile: boolean;
    onExportAlles: () => void;
    onSluitMelding: () => void;
    onSluitOfflineTip: () => void;
    onHerlaad: () => void;
    onHerprobeerImport: () => void;
    onSluitImportFout: () => void;
  }

  let {
    opslagFout,
    opslagLaag,
    aantalSessies,
    melding,
    notificaties,
    offlineTip,
    wachtOpUpdate,
    importFout,
    heeftMislukteFile,
    onExportAlles,
    onSluitMelding,
    onSluitOfflineTip,
    onHerlaad,
    onHerprobeerImport,
    onSluitImportFout,
  }: Props = $props();
</script>

{#if opslagFout}
  <section class="melding opslag-fout" role="alert">
    <strong>{t("sessie.opslag.fout")}</strong>
    {#if aantalSessies > 0}
      <button class="knop" type="button" onclick={onExportAlles}>
        {t("opslag.tip.export")}
      </button>
    {/if}
  </section>
{/if}

{#if opslagLaag !== "lokaal"}
  <section
    class="melding opslag-tip"
    role="status"
    aria-labelledby="opslag-tip-kop"
  >
    <strong id="opslag-tip-kop">{t("opslag.tip.titel")}</strong>
    <span>
      {opslagLaag === "tabblad"
        ? t("opslag.tip.tabblad")
        : t("opslag.tip.geheugen")}
    </span>
    {#if aantalSessies > 0}
      <button class="knop" type="button" onclick={onExportAlles}>
        {t("opslag.tip.export")}
      </button>
    {/if}
  </section>
{/if}

{#if melding && notificaties}
  <div class="toast" role="status" aria-live="polite">
    <span>{melding}</span>
    <button
      class="toast-sluit"
      type="button"
      aria-label={t("app.melding.sluit")}
      onclick={onSluitMelding}
    >×</button>
  </div>
{/if}

<style>
  /* Onderaan: daar dekt het bericht de kop en de menubalk niet af. */
  .toast {
    position: fixed;
    inset-block-end: 1.25rem;
    inset-inline: 0;
    margin-inline: auto;
    z-index: 60;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    inline-size: min(30rem, calc(100vw - 2rem));
    padding: 0.8rem 0.85rem 0.8rem 1rem;
    border: 1px solid var(--thema-accent);
    border-radius: 0.75rem;
    background: var(--thema-paneel);
    color: var(--thema-tekst);
    box-shadow: 0 12px 32px rgb(0 0 0 / 22%);
    animation: toast-in 180ms ease-out;
  }

  .toast span {
    flex: 1 1 auto;
    min-inline-size: 0;
    overflow-wrap: anywhere;
    line-height: 1.4;
  }

  .toast-sluit {
    flex: none;
    display: grid;
    place-items: center;
    inline-size: 2.1rem;
    block-size: 2.1rem;
    padding: 0;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.45rem;
    background: var(--thema-paneel-2);
    color: var(--thema-tekst);
    font: inherit;
    font-size: 1.1rem;
    line-height: 1;
    cursor: pointer;
  }

  @keyframes toast-in {
    from {
      opacity: 0;
      transform: translateY(0.6rem);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @media (max-width: 720px) {
    .toast {
      inset-inline: 0.75rem;
      inset-block-end: 0.75rem;
      inline-size: auto;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .toast {
      animation: none;
    }
  }
</style>

{#if offlineTip}
  <section class="melding offline-tip" role="status">
    <strong>{t("pwa.offline.titel")}</strong>
    <span>{t("pwa.offline.tekst")}</span>
    <button class="knop" type="button" onclick={onSluitOfflineTip}>
      {t("pwa.offline.sluit")}
    </button>
  </section>
{/if}

{#if wachtOpUpdate}
  <section class="melding pwa-update" role="status">
    <strong>{t("pwa.update.titel")}</strong>
    <span>{t("pwa.update.tekst")}</span>
    <button class="knop" type="button" onclick={onHerlaad}>
      {t("pwa.update.knop")}
    </button>
  </section>
{/if}

{#if importFout}
  <section class="diagnoseblok" aria-labelledby="importfout-kop">
    <h2 id="importfout-kop">{t("app.import.errorTitle")}</h2>
    <p><strong>{importFout.naam}</strong>: {importFout.bericht}</p>
    <div class="acties">
      {#if heeftMislukteFile}
        <button class="knop" type="button" onclick={onHerprobeerImport}>
          {t("app.import.retry")}
        </button>
      {/if}
      <button class="knop" type="button" onclick={onSluitImportFout}>
        {t("app.import.close")}
      </button>
    </div>
  </section>
{/if}
