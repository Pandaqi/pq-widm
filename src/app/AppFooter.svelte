<script lang="ts">
  import { BRAND } from "../brand";
  import { beschikbareTalen, huidigeTaal, t } from "../core/i18n";
  import { APP_VERSIE } from "../versie";

  interface Props {
    online: boolean;
    onTaal: (code: string) => void;
  }

  let { online, onTaal }: Props = $props();
</script>

<footer class="site-footer">
  <span class="voet-versie"
    >{t("app.footer.version", { naam: BRAND.name, versie: APP_VERSIE })}</span
  >
  <span class="voet-links">
    <span class="offline-badge" class:is-offline={!online}>
      {online ? t("hub.status.online") : t("hub.status.offline")}
    </span>
    ·
    <a href={BRAND.docs} target="_blank" rel="noreferrer"
      >{t("app.footer.help")}</a
    >
    ·
    <a href="https://github.com/pandaqi/pq-widm">{t("app.footer.source")}</a>
  </span>
  <label class="taal-kiezer">
    <span>{t("app.nav.taal")}</span>
    <select
      aria-label={t("app.nav.taal")}
      value={huidigeTaal()}
      onchange={(event) =>
        onTaal((event.currentTarget as HTMLSelectElement).value)}
    >
      {#each beschikbareTalen() as taal (taal.code)}
        <option value={taal.code}>{taal.naam}</option>
      {/each}
    </select>
  </label>
</footer>

<style>
  .voet-links {
    flex: 1 1 auto;
    min-inline-size: 0;
  }

  .taal-kiezer {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    min-inline-size: 0;
  }

  .taal-kiezer span {
    color: var(--thema-tekst-zwak);
  }

  .taal-kiezer select {
    min-block-size: 2.4rem;
    max-inline-size: 8rem;
    padding: 0.3rem 0.45rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.45rem;
    background: var(--thema-paneel);
    color: var(--thema-tekst);
    font: inherit;
    font-size: 0.8rem;
  }

  .taal-kiezer select:hover {
    border-color: var(--thema-accent);
  }

  @media (max-width: 640px) {
    .taal-kiezer {
      inline-size: 100%;
      justify-content: space-between;
    }

    .taal-kiezer select {
      max-inline-size: none;
    }
  }
</style>
