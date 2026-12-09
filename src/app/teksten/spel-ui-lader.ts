import "./spel-ui";

declare const __PQ_HEEFT_EN__: boolean | undefined;

if (typeof __PQ_HEEFT_EN__ === "undefined" || __PQ_HEEFT_EN__) {
  await import("./spel-ui.en");
}
