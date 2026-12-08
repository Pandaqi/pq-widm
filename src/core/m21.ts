/** De zeven opdrachtvormen van M21. Elk pakket heeft er hooguit één van. */
export const M21_TOOL_IDS = [
  "speurtocht",
  "foto",
  "video",
  "knop",
  "biecht",
  "molboekje",
  "hints",
] as const;

export const M21_TOOLS = new Set<string>(M21_TOOL_IDS);
