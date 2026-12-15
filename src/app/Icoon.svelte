<script lang="ts">
  import type { IcoonNaam } from "./iconen";

  let { naam, maat = 20 }: { naam: IcoonNaam; maat?: number } = $props();
</script>

<svg
  width={maat}
  height={maat}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
  focusable="false"
>
  {#if naam === "trofee"}
    <path d="M8 21h8" />
    <path d="M12 17v4" />
    <path d="M7 4h10v5a5 5 0 0 1-10 0Z" />
    <path d="M7 6H4a3 3 0 0 0 3 3" />
    <path d="M17 6h3a3 3 0 0 1-3 3" />
  {:else if naam === "vraag"}
    <path d="M4 19V9" />
    <path d="M10 19V5" />
    <path d="M16 19v-7" />
    <path d="M22 19V3" />
  {:else if naam === "oog"}
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  {:else if naam === "download"}
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <path d="m7 10 5 5 5-5" />
    <path d="M12 15V3" />
  {:else if naam === "upload"}
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <path d="m7 8 5-5 5 5" />
    <path d="M12 3v12" />
  {:else if naam === "printer"}
    <path d="M6 9V3h12v6" />
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
    <rect x="6" y="14" width="12" height="8" rx="1" />
  {:else if naam === "reset"}
    <path d="M3 12a9 9 0 1 0 3-6.7" />
    <path d="M3 4v5h5" />
  {:else if naam === "play"}
    <path d="m6 3 14 9-14 9V3Z" />
  {:else if naam === "kruis"}
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  {:else if naam === "check"}
    <path d="m20 6-11 11-5-5" />
  {:else if naam === "chevron"}
    <path d="m6 9 6 6 6-6" />
  {:else if naam === "klok"}
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  {:else if naam === "joker"}
    <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" />
  {:else if naam === "overslaan"}
    <path d="m5 4 10 8-10 8V4Z" />
    <path d="M19 5v14" />
  {:else if naam === "link"}
    <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
    <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
  {:else if naam === "extern"}
    <path d="M15 3h6v6" />
    <path d="M10 14 21 3" />
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
  {:else if naam === "pakket"}
    <path d="m12 3 8 4v10l-8 4-8-4V7Z" />
    <path d="m4 7 8 4 8-4" />
    <path d="M12 11v10" />
  {:else if naam === "gereedschap"}
    <path d="M14.5 4.5a4.5 4.5 0 0 0 5 5L10 19a2.8 2.8 0 0 1-4-4Z" />
    <path d="m5 5 3 3" />
  {:else if naam === "instellingen"}
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4v-.2a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H2.8v-4h.2a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.6v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z" />
  {:else if naam === "zoek"}
    <circle cx="11" cy="11" r="7" />
    <path d="m16 16 5 5" />
  {:else if naam === "toevoegen"}
    <path d="M12 5v14" />
    <path d="M5 12h14" />
  {:else if naam === "info"}
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5" />
    <path d="M12 8h.01" />
  {:else if naam === "waarschuwing"}
    <path d="M12 3 2 21h20Z" />
    <path d="M12 9v5" />
    <path d="M12 18h.01" />
  {:else if naam === "muziek"}
    <path d="M9 18V5l11-2v13" />
    <circle cx="6" cy="18" r="3" />
    <circle cx="17" cy="16" r="3" />
  {:else if naam === "menu"}
    <path d="M4 6h16" />
    <path d="M4 12h16" />
    <path d="M4 18h16" />
  {:else if naam === "tekst"}
    <path d="M5 3h14v18H5Z" />
    <path d="M8 8h8" />
    <path d="M8 12h8" />
    <path d="M8 16h5" />
  {:else if naam === "vorm"}
    <path d="M4 6h7" />
    <path d="M15 6h5" />
    <circle cx="13" cy="6" r="2" />
    <path d="M4 12h3" />
    <path d="M11 12h9" />
    <circle cx="9" cy="12" r="2" />
    <path d="M4 18h9" />
    <path d="M17 18h3" />
    <circle cx="15" cy="18" r="2" />
  {:else if naam === "code"}
    <path d="m8 8-4 4 4 4" />
    <path d="m16 8 4 4-4 4" />
    <path d="m13 5-2 14" />
  {:else if naam === "thuis"}
    <path d="m3 11 9-8 9 8" />
    <path d="M5 10v10h14V10" />
    <path d="M10 20v-6h4v6" />
  {:else if naam === "potlood"}
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
  {:else if naam === "help"}
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9a2.5 2.5 0 1 1 3.8 2.1c-.8.5-1.3 1-1.3 2.1" />
    <path d="M12 17h.01" />
  {:else if naam === "personen"}
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  {:else if naam === "geld"}
    <circle cx="12" cy="12" r="9" />
    <path d="M15.5 9.5a3.5 3.5 0 1 0 0 5" />
    <path d="M8 11h5" />
    <path d="M8 13h5" />
  {:else if naam === "verbinding"}
    <path d="M5 12.5a10 10 0 0 1 14 0" />
    <path d="M8.5 16a5.5 5.5 0 0 1 7 0" />
    <path d="M12 20h.01" />
  {:else if naam === "lijst"}
    <path d="M8 6h13" />
    <path d="M8 12h13" />
    <path d="M8 18h13" />
    <path d="M3 6h.01" />
    <path d="M3 12h.01" />
    <path d="M3 18h.01" />
  {:else if naam === "paneel"}
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="M3 9h18" />
    <path d="M12 9v12" />
  {:else if naam === "palet"}
    <path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-2-1-3 1-2 2-2h3a3 3 0 0 0 3-3 9 9 0 0 0-9-8Z" />
    <circle cx="7.5" cy="10" r="1" />
    <circle cx="10" cy="6.5" r="1" />
    <circle cx="14.5" cy="6.5" r="1" />
  {/if}
</svg>
