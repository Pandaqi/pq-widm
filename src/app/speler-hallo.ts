import type { Kamer } from "../core/verbinding";

/**
 * Een join is geen eenmalig schot. Zolang de speler wacht, herhaalt hij zijn
 * hallo. Zo overleeft hij een verloren bericht en een host die net herlaadt.
 */
export function maakHalloHerhaling(lees: () => {
  verbinding: Kamer | null;
  fase: string;
}) {
  let timer: ReturnType<typeof setInterval> | null = null;

  function stop(): void {
    if (timer) clearInterval(timer);
    timer = null;
  }

  function start(naam?: string): void {
    stop();
    timer = setInterval(() => {
      const { verbinding, fase } = lees();
      if (!verbinding) {
        stop();
        return;
      }
      if (fase !== "verbinden" && fase !== "wacht") {
        stop();
        return;
      }
      verbinding.stuur("hallo", naam ? { naam } : {});
    }, 1500);
  }

  return { start, stop };
}
