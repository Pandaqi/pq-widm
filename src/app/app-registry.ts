import { ToolRegistry } from "../core/tool-registry";
import { ingebouwdeTools } from "../tools";

export const registry = new ToolRegistry();
for (const module of ingebouwdeTools()) registry.registerBuiltin(module);
export const builtins = registry.listBuiltins();
