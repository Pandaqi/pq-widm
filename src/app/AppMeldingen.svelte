<script lang="ts">
  import { t } from "../core/i18n";
  import type { OpslagLaag } from "./opslag-lagen";

  interface Props {
    opslagFout: boolean;
    opslagLaag: OpslagLaag;
    aantalSessies: number;
    melding: string;
    offlineTip: boolean;
    wachtOpUpdate: boolean;
    importFout: { naam: string; bericht: string } | null;
    heeftMislukteFile: boolean;
    onExportAlles: () => void;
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
    offlineTip,
    wachtOpUpdate,
    importFout,
    heeftMislukteFile,
    onExportAlles,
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

{#if melding}
  <p class="melding" role="status">{melding}</p>
{/if}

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
