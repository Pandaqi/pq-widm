/** Houdt het scherm wakker en wisselt volledig beeld, met nette fouten. */
export function maakSchermWakker() {
  let wakker: { release(): Promise<void> } | null = null;

  async function houd(): Promise<void> {
    if (typeof navigator === "undefined") return;
    const wakeLock = (
      navigator as unknown as {
        wakeLock?: {
          request(type: "screen"): Promise<{ release(): Promise<void> }>;
        };
      }
    ).wakeLock;
    if (!wakeLock || wakker) return;
    try {
      wakker = await wakeLock.request("screen");
    } catch {
      // De browser mag de aanvraag weigeren; het scherm blijft gewoon staan.
    }
  }

  async function laat(): Promise<void> {
    const oud = wakker;
    wakker = null;
    await oud?.release().catch(() => {});
  }

  async function volledigScherm(): Promise<void> {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // De browser mag fullscreen weigeren; het scherm blijft gewoon staan.
    }
  }

  return { houd, laat, volledigScherm };
}
