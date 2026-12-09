/**
 * Laadt de teksten van de mol alleen als deze tool in de build zit.
 */
declare const __PQ_MOL__: boolean | undefined;
declare const __PQ_HEEFT_EN__: boolean | undefined;

if (typeof __PQ_MOL__ === "undefined" || __PQ_MOL__) {
  await import("./teksten");
  if (typeof __PQ_HEEFT_EN__ === "undefined" || __PQ_HEEFT_EN__) {
    await import("./teksten.en");
  }
}

export {};
