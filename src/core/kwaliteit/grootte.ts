/**
 * De prestatiebudgetten uit M17. Deze module is puur, zodat de buildgate en
 * de unit-tests dezelfde regels gebruiken.
 *
 * `BUDGETTEN` zijn de streefdoelen uit de roadmap. `PLAFONDS` zijn de harde
 * grenzen van de gate. Ze liggen hoger omdat de app sinds M01 is gegroeid.
 * De docs noemen dat verschil eerlijk. Een build boven het plafond haalt de
 * gate niet, een build boven het streefdoel krijgt een waarschuwing.
 */

export const BUDGETTEN = {
  /** De shell is app.js plus app.css, samen en gzip. */
  shellGzip: 100 * 1024,
  /** Elke losse toolchunk, gzip. */
  toolChunkGzip: 30 * 1024,
  /** Het losse bestand dist/pq-widm.html, zonder gzip. */
  single: 2.5 * 1024 * 1024,
} as const;

export const PLAFONDS = {
  /** Gemeten rond M17: 182 kB. Ruimte voor kleine groei, geen grote sprong. */
  shellGzip: 200 * 1024,
  toolChunkGzip: 30 * 1024,
  /**
   * Het losse bestand draagt alle schermen en alle teksten inline. Een volledige
   * tweede taal kost ongeveer 150 kB, want elke tekst staat er dan twee keer in.
   * De shell zelf werd juist kleiner. Een build met alleen Nederlands blijft
   * onder het oude plafond van 2,6 MB.
   */
  single: 2.8 * 1024 * 1024,
} as const;

/**
 * Chunks die bij de shell of een vaste pagina horen. Alles daarbuiten is een
 * toolchunk. Zo wordt een nieuwe `FooView` automatisch gemeten in plaats van
 * stilletjes overgeslagen.
 */
export const GEDEELDE_CHUNK_PREFIXEN = [
  "main",
  "index",
  "browser",
  "importer",
  "resultaat",
  "Editor",
  "Help",
  "PakketView",
  "Thema",
  "Wizard",
] as const;

export function isToolChunk(naam: string): boolean {
  return !GEDEELDE_CHUNK_PREFIXEN.some(
    (prefix) => naam === prefix || naam.startsWith(`${prefix}-`),
  );
}

export interface ToolChunkMeting {
  naam: string;
  gzipBytes: number;
}

export interface GrootteMeting {
  shellGzipBytes: number;
  toolChunks: readonly ToolChunkMeting[];
  singleBytes: number;
}

export interface Artefacten {
  shell: boolean;
  chunks: boolean;
  toolChunks: number;
  single: boolean;
}

/**
 * Een groottegate op een half gebouwde map is geen gate. Deze controle eist
 * alle artefacten en minstens één herkenbare toolchunk.
 */
export function ontbrekendeArtefacten(artefacten: Artefacten): string[] {
  const fouten: string[] = [];
  if (!artefacten.shell) {
    fouten.push(
      "dist/app.js of dist/app.css ontbreekt. Draai eerst bun run build:site.",
    );
  }
  if (!artefacten.chunks) {
    fouten.push(
      "dist/chunks ontbreekt. Draai eerst bun run build:site.",
    );
  } else if (artefacten.toolChunks === 0) {
    fouten.push(
      "geen toolchunks gevonden in dist/chunks. De chunknamen zijn veranderd of de build is onvolledig.",
    );
  }
  if (!artefacten.single) {
    fouten.push(
      "dist/pq-widm.html ontbreekt. Draai eerst bun run build:single.",
    );
  }
  return fouten;
}

/** Formatteert bytes met een komma als decimaalteken. */
export function formatteerGrootte(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0,0 kB";
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1).replace(".", ",")} kB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

export function beoordeelGrootte(
  meting: GrootteMeting,
  grenzen: { shellGzip: number; toolChunkGzip: number; single: number } = BUDGETTEN,
): string[] {
  const fouten: string[] = [];
  if (meting.shellGzipBytes > grenzen.shellGzip) {
    fouten.push(
      `shell: ${formatteerGrootte(meting.shellGzipBytes)} gzip is meer dan het maximum van ${formatteerGrootte(grenzen.shellGzip)}.`,
    );
  }
  for (const chunk of meting.toolChunks) {
    if (chunk.gzipBytes > grenzen.toolChunkGzip) {
      fouten.push(
        `toolchunk ${chunk.naam}: ${formatteerGrootte(chunk.gzipBytes)} gzip is meer dan het maximum van ${formatteerGrootte(grenzen.toolChunkGzip)}.`,
      );
    }
  }
  if (meting.singleBytes > grenzen.single) {
    fouten.push(
      `los bestand: ${formatteerGrootte(meting.singleBytes)} is meer dan de bovengrens van ${formatteerGrootte(grenzen.single)}.`,
    );
  }
  return fouten;
}
