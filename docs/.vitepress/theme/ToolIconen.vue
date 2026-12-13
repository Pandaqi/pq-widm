<script setup lang="ts">
import { toolIcoon } from "../../../src/app/tool-iconen";

const tools = [
  { id: "code", naam: "Code" },
  { id: "timer", naam: "Timer" },
  { id: "mol", naam: "Rollen" },
  { id: "pot", naam: "Pot" },
  { id: "troeven", naam: "Troeven" },
  { id: "inzending", naam: "Inzendingen" },
  { id: "opdrachten", naam: "Opdrachten" },
  { id: "schermen", naam: "Schermen" },
  { id: "test", naam: "Test" },
  { id: "portofoon", naam: "Portofoon" },
  { id: "verhoor", naam: "Verhoor" },
  { id: "media", naam: "Media" },
].map((tool) => ({ ...tool, vormen: toolIcoon(tool.id) }));
</script>

<template>
  <ul class="pq-tool-iconen" aria-label="Iconen van de hulpmiddelen">
    <li v-for="tool in tools" :key="tool.id">
      <span class="pq-tool-icoon" aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <template v-for="(vorm, index) in tool.vormen" :key="index">
            <path v-if="vorm.soort === 'pad'" :d="vorm.d" />
            <circle
              v-else-if="vorm.soort === 'cirkel'"
              :cx="vorm.cx"
              :cy="vorm.cy"
              :r="vorm.r"
            />
            <rect
              v-else
              :x="vorm.x"
              :y="vorm.y"
              :width="vorm.breedte"
              :height="vorm.hoogte"
              :rx="vorm.rx"
            />
          </template>
        </svg>
      </span>
      <span>{{ tool.naam }}</span>
    </li>
  </ul>
</template>
