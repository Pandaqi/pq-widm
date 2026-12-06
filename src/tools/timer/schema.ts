import type { ToolSchema } from "../../core/types";
import { FORMAAT_SCHEMAS } from "../../core/widm/schemas";

/**
 * De timer gebruikt het formaatschema uit de catalogus. Zo zijn parser, UI,
 * documentatie en tool het altijd eens over de sleutels.
 */
export const timerSchema: ToolSchema = FORMAAT_SCHEMAS.timer;
