interface Wakker {
  release(): Promise<void>;
}

interface WakeLockApi {
  request(type: "screen"): Promise<Wakker>;
}

let sentinel: Wakker | null = null;

/** Houdt het scherm wakker zolang de avond loopt en de instelling aan staat. */
export async function zetWakker(aan: boolean): Promise<void> {
  if (typeof navigator === "undefined") return;
  const wakeLock = (navigator as unknown as { wakeLock?: WakeLockApi }).wakeLock;
  if (!wakeLock) return;

  if (!aan) {
    const huidig = sentinel;
    sentinel = null;
    await huidig?.release().catch(() => {});
    return;
  }

  if (sentinel) return;
  try {
    sentinel = await wakeLock.request("screen");
  } catch {
    // De browser kan de aanvraag weigeren; de app werkt gewoon door.
  }
}
