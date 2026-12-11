<script lang="ts">
  import { untrack } from "svelte";
  import { t } from "../core/i18n";
  import { leesInstellingen } from "./instellingen";

  interface Props {
    tekst: string;
    docs?: string;
  }

  let { tekst, docs = "" }: Props = $props();
  let open = $state(untrack(() => leesInstellingen().uitlegOpen));

  function wissel(): void {
    open = !open;
  }

  function buiten(event: PointerEvent): void {
    if (event.target instanceof Element && event.target.closest(".paneel-tip")) {
      return;
    }
    open = false;
  }

  function escape(event: KeyboardEvent): void {
    if (event.key === "Escape") open = false;
  }

  $effect(() => {
    document.addEventListener("pointerdown", buiten);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", buiten);
      document.removeEventListener("keydown", escape);
    };
  });
</script>

<span class="paneel-tip paneel-tip--titel">
  <button
    type="button"
    class="paneel-tip-knop"
    aria-label={t("kernui.tip.uitleg")}
    aria-expanded={open}
    onclick={wissel}>?</button
  >
  <span class="paneel-tip-box" role="tooltip" hidden={!open}>
    <span>{tekst}</span>
    {#if docs}
      <a href={docs} target="_blank" rel="noreferrer">{t("kernui.tip.docs")}</a>
    {/if}
  </span>
</span>
