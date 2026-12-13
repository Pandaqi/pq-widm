import { isRolhoudToets } from "./rolhoud";

/**
 * Houdt een rol zichtbaar zolang de knop ingedrukt blijft. Een vinger die
 * tijdens het tonen van de knop afglijdt, verbergt de rol alsnog. Dezelfde
 * logica geldt voor de rolcheck en voor de molspeler.
 */
export function maakRolhoud() {
  let zichtbaar = $state(false);

  $effect(() => {
    if (!zichtbaar) return;
    const verberg = () => {
      zichtbaar = false;
    };
    window.addEventListener("pointerup", verberg);
    window.addEventListener("pointercancel", verberg);
    return () => {
      window.removeEventListener("pointerup", verberg);
      window.removeEventListener("pointercancel", verberg);
    };
  });

  return {
    get zichtbaar() {
      return zichtbaar;
    },
    toon() {
      zichtbaar = true;
    },
    verberg() {
      zichtbaar = false;
    },
    toetsOmlaag(event: KeyboardEvent) {
      if (!isRolhoudToets(event)) return;
      event.preventDefault();
      zichtbaar = true;
    },
    toetsOmhoog(event: KeyboardEvent) {
      if (!isRolhoudToets(event)) return;
      event.preventDefault();
      zichtbaar = false;
    },
  };
}
