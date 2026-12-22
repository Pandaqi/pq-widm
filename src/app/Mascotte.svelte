<script lang="ts">
  /** De mol van PQ WIDM: eigen tekening, puur versiering. */
</script>

<svg class="mascotte" data-mascotte viewBox="0 0 240 220" aria-hidden="true">
  <defs>
    <linearGradient id="mol-straal" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="#ffd678" stop-opacity="0.55" />
      <stop offset="1" stop-color="#ffd678" stop-opacity="0" />
    </linearGradient>
  </defs>
  <g class="lijf">
    <path d="M52 196 V112 C52 66 82 38 120 38 s68 28 68 74 v84 Z" fill="#6b5578" />
    <path d="M78 196 v-50 c0-28 18-46 42-46 s42 18 42 46 v50 Z" fill="#a58cab" />
    <!-- hoed -->
    <path d="M70 62 C76 24 98 14 120 14 s44 10 50 48 Z" fill="#2a1f4d" />
    <path d="M70 52 h100 v12 H70 Z" fill="#ff7a66" />
    <rect x="50" y="60" width="140" height="12" rx="6" fill="#2a1f4d" />
    <!-- zonnebril -->
    <rect x="74" y="84" width="40" height="26" rx="12" fill="#14102a" />
    <rect x="126" y="84" width="40" height="26" rx="12" fill="#14102a" />
    <path d="M112 93 q8-6 16 0" stroke="#14102a" stroke-width="5" fill="none" />
    <path d="M82 91 l10 0 M134 91 l10 0" stroke="#fff" stroke-width="4" stroke-linecap="round" />
    <!-- neus en snorharen -->
    <ellipse cx="120" cy="126" rx="19" ry="14" fill="#ff9db0" />
    <circle cx="113" cy="126" r="3" fill="#8a3550" />
    <circle cx="127" cy="126" r="3" fill="#8a3550" />
    <path d="M96 130 H66 M97 138 L70 148 M144 130 H174 M143 138 L170 148" stroke="#e9def0" stroke-width="3" stroke-linecap="round" />
    <path d="M104 148 q16 14 34-3" stroke="#3b2948" stroke-width="5" fill="none" stroke-linecap="round" />
  </g>
  <!-- poten, zaklamp en aarde -->
  <path d="M186 129 L232 62 Q262 78 262 118 L200 148 Z" fill="url(#mol-straal)" />
  <rect x="152" y="138" width="46" height="20" rx="8" transform="rotate(-36 175 148)" fill="#ffc247" />
  <ellipse cx="62" cy="186" rx="22" ry="15" fill="#ff9db0" />
  <ellipse cx="166" cy="166" rx="19" ry="14" fill="#ff9db0" />
  <path d="M10 220 C24 182 64 184 78 198 C96 176 140 178 156 198 C178 182 220 186 232 220 Z" fill="#8a5a3c" />
  <path d="M40 210 h.1 M110 205 h.1 M190 209 h.1 M140 214 h.1" stroke="#c9936b" stroke-width="7" stroke-linecap="round" />
</svg>

<style>
  .mascotte {
    display: block;
    inline-size: 100%;
    block-size: auto;
    overflow: visible;
  }

  .lijf {
    animation: gluur 6s ease-in-out infinite;
  }

  @keyframes gluur {
    0%, 70%, 100% { translate: 0 0; }
    82% { translate: 0 10px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .lijf { animation: none; }
  }
</style>
