<script lang="ts">
  import { t } from "../core/i18n";
  import type { MolDefinitie } from "../core/mol";

  interface Props {
    definities: MolDefinitie[];
    onStart: (toolId: string) => void;
  }

  let { definities, onStart }: Props = $props();
</script>

<div class="startlijst">
  {#each definities as item (item.toolId)}
    <section class="kaart" aria-labelledby={`mol-start-${item.toolId}`}>
      <span class="meta">{t("mol.meta")}</span>
      <h3 id={`mol-start-${item.toolId}`}>{item.naam}</h3>
      <p>
        {t("mol.paneel.legUit", { naam: item.naam })}
      </p>
      <dl class="gegevens">
        <div>
          <dt>{t("mol.view.rolcheck")}</dt>
          <dd>{item.rolcheck ? t("mol.view.aan") : t("mol.view.uit")}</dd>
        </div>
        <div>
          <dt>{t("mol.view.molpost")}</dt>
          <dd>{item.molpost ? t("mol.view.aan") : t("mol.view.uit")}</dd>
        </div>
        <div>
          <dt>{t("mol.view.hints")}</dt>
          <dd>{item.hints ? t("mol.view.aan") : t("mol.view.uit")}</dd>
        </div>
        <div>
          <dt>{t("mol.view.codes")}</dt>
          <dd>{item.codes}</dd>
        </div>
      </dl>
      {#if item.problemen.length > 0}
        <ul class="problemen">
          {#each item.problemen as probleem}
            <li>{probleem}</li>
          {/each}
        </ul>
      {/if}
      <div class="acties">
        <button
          class="knop knop--primair"
          type="button"
          onclick={() => onStart(item.toolId)}
        >
          {t("mol.paneel.start")}
        </button>
      </div>
    </section>
  {/each}
</div>
