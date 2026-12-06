<script lang="ts">
  import { t } from "../core/i18n";
  import { linkVoor, volgLink } from "./router";

  const HUB = { naam: "hub" } as const;

  interface Props {
    titel: string;
    tekst: string;
  }

  let { titel, tekst }: Props = $props();
</script>

<section class="placeholder">
  <h1>{titel}</h1>
  <p>{tekst}</p>
  <a
    class="knop"
    href={linkVoor(HUB)}
    onclick={(event) => volgLink(event, HUB)}
  >{t("placeholder.back")}</a>
</section>
