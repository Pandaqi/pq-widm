<script lang="ts">
  import { BRAND } from "../brand";
  import { t } from "../core/i18n";
  import { APP_VERSIE } from "../versie";

  interface Props {
    online: boolean;
  }

  let { online }: Props = $props();
</script>

<footer class="site-footer">
  <span>{t("app.footer.version", { naam: BRAND.name, versie: APP_VERSIE })}</span>
  <span>
    <span class="offline-badge" class:is-offline={!online}>
      {online ? t("hub.status.online") : t("hub.status.offline")}
    </span>
    ·
    <a href={BRAND.docs} target="_blank" rel="noreferrer">{t("app.footer.help")}</a>
    ·
    <a href="https://github.com/pandaqi/pq-widm">{t("app.footer.source")}</a>
  </span>
</footer>
