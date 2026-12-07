<script lang="ts">
  type Naam =
    | "afvaller"
    | "check"
    | "download"
    | "extern"
    | "joker"
    | "klok"
    | "kruis"
    | "link"
    | "oog"
    | "overslaan"
    | "play"
    | "printer"
    | "reset"
    | "trofee"
    | "upload"
    | "vraag";

  let { naam, maat = 20 }: { naam: Naam; maat?: number } = $props();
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
  {:else if naam === "afvaller"}
    <path d="M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="8.5" cy="7" r="4" />
    <path d="m17 8 5 5" />
    <path d="m22 8-5 5" />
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
  {/if}
</svg>
