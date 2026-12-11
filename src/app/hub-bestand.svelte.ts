export function maakHubBestand(
  onImport: (bestand: File) => void,
  zetSleepActief: (aan: boolean) => void,
) {
  let sleepActief = false;

  function zetSleep(aan: boolean): void {
    sleepActief = aan;
    zetSleepActief(aan);
  }

  function kiesBestand(event: Event): void {
    const invoer = event.currentTarget as HTMLInputElement;
    const bestand = invoer.files?.[0];
    if (bestand) onImport(bestand);
    invoer.value = "";
  }

  function opDragOver(event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
    zetSleep(true);
  }

  function opDragLeave(event: DragEvent): void {
    if (event.relatedTarget === null) zetSleep(false);
  }

  function opDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    zetSleep(false);
    const bestand = event.dataTransfer?.files?.[0];
    if (bestand) onImport(bestand);
  }

  return {
    get sleepActief() {
      return sleepActief;
    },
    kiesBestand,
    opDragOver,
    opDragLeave,
    opDrop,
  };
}
