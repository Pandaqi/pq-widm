/**
 * `subset-font` levert geen eigen typen mee. Alleen de opties die het
 * themascript gebruikt, staan hier; de rest volgt de README van het pakket.
 */
declare module "subset-font" {
  interface SubsetFontOpties {
    targetFormat?: "sfnt" | "truetype" | "woff" | "woff2";
    preserveNameIds?: number[];
    keepFeatures?: string[];
    keepAllGlyphs?: boolean;
    noLayoutClosure?: boolean;
    glyphNames?: boolean;
    noHinting?: boolean;
    notdefOutline?: boolean;
    dropTables?: string[];
    variationAxes?: Record<
      string,
      number | { min?: number; max?: number; default?: number }
    >;
  }

  export default function subsetFont(
    buffer: Buffer | Uint8Array,
    text?: string,
    opties?: SubsetFontOpties,
  ): Promise<Buffer>;
}
