/**
 * Laadt de Engelse teksten van dit onderdeel alleen als de build Engels heeft.
 * De build zet de vlag op false, waardoor de import uit de bundel valt.
 */
declare const __PQ_HEEFT_EN__: boolean | undefined;

if (typeof __PQ_HEEFT_EN__ === "undefined" || __PQ_HEEFT_EN__) {
  await import("./herinneringen.en");
}

export {};
