import type { ToolSchema } from "../../core/types";
import { FORMAAT_SCHEMAS } from "../../core/widm/schemas";

/**
 * Het codeformaat staat in de catalogus. Parser, editor en tool gebruiken
 * daardoor dezelfde sleutels en dezelfde standaardwaarden.
 */
export const codeSchema: ToolSchema = FORMAAT_SCHEMAS.code;
