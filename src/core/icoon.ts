/** Een icoon is een korte lijst svg-vormen, geen groot svg-bestand. */
export type IcoonVorm =
  | { soort: "pad"; d: string }
  | { soort: "cirkel"; cx: number; cy: number; r: number }
  | {
      soort: "rechthoek";
      x: number;
      y: number;
      breedte: number;
      hoogte: number;
      rx?: number;
    };
