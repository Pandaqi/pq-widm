<script lang="ts">
  import { t } from "../core/i18n";

  interface Props {
    titel: string;
    tekst: string;
  }

  let { titel, tekst }: Props = $props();
</script>

<section class="placeholder">
  <h1>{titel}</h1>
  <p>{tekst}</p>
  <a class="knop" href="#/">{t("placeholder.back")}</a>
</section>
