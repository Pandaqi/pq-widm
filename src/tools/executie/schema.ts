import type { ToolSchema } from "../../core/types";
import { FORMAAT_SCHEMAS } from "../../core/widm/schemas";

/**
 * De executie gebruikt het formaatschema uit de catalogus. Zo zijn parser, UI,
 * documentatie en tool het altijd eens over de sleutels.
 */
export const executieSchema: ToolSchema = FORMAAT_SCHEMAS.executie;
