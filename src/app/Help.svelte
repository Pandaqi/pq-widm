<script lang="ts">
  import { t } from "../core/i18n";
  import "./teksten/help";
  import "./teksten/help-en-lader";
  import { linkVoor, volgLink } from "./router";

  const HUB = { naam: "hub" } as const;
</script>

<section class="placeholder">
  <h1>{t("app.help.titel")}</h1>
  <p>{t("app.help.tekst")}</p>
  {#if __PQ_EDITOR__}
    <p>{t("app.help.editor")}</p>
  {/if}
  <a
    class="knop"
    href={linkVoor(HUB)}
    onclick={(event) => volgLink(event, HUB)}
  >{t("placeholder.back")}</a>
</section>
