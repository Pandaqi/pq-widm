<script lang="ts">
  interface Props {
    stream: MediaStream | null;
    /** Geluid aan of uit. De spelleider bepaalt dit per tegel. */
    audio?: boolean;
    label: string;
    element?: (el: HTMLVideoElement | null) => void;
  }

  let { stream, audio = false, label, element }: Props = $props();

  let video = $state<HTMLVideoElement | null>(null);

  $effect(() => {
    const el = video;
    if (!el) return;
    if (stream && el.srcObject !== stream) {
      el.srcObject = stream;
      void el.play().catch(() => undefined);
    }
    el.muted = !audio;
  });

  $effect(() => {
    const el = video;
    element?.(el);
    return () => element?.(null);
  });
</script>

<video
  bind:this={video}
  class="hq-beeld"
  playsinline
  autoplay
  muted={!audio}
  aria-label={label}
></video>

<style>
  .hq-beeld {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    min-block-size: 0;
    object-fit: cover;
    background: #0a0c0a;
  }
</style>
