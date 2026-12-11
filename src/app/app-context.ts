import type { AppState } from "./app-state";
import type { AppDerived } from "./app-derived";
import { maakMethodes, type AppMethodes } from "./app-methods";

export type AppContext = AppState & AppDerived & AppMethodes;

/**
 * De app-state leeft in App.svelte, zodat Svelte de runes kan compileren.
 * Dit proxy geeft alle modules en schermen één reactieve ingang.
 */
export let app = undefined as unknown as AppContext;

export function koppelApp(
  state: AppState,
  leesAfgeleid: () => AppDerived,
): AppContext {
  const methodes = maakMethodes(state);
  const doel = { methodes };
  app = new Proxy(doel, {
    get(target, prop: string | symbol) {
      if (prop === "methodes") return target.methodes;
      if (prop in methodes) {
        return methodes[prop as keyof AppMethodes];
      }
      if (prop in state) {
        return (state as unknown as Record<string | symbol, unknown>)[prop];
      }
      const derived = leesAfgeleid();
      if (prop in derived) {
        return (derived as unknown as Record<string | symbol, unknown>)[prop];
      }
      return undefined;
    },
    set(_target, prop, waarde: unknown) {
      if (prop in state) {
        (state as unknown as Record<string | symbol, unknown>)[prop] = waarde;
        return true;
      }
      return false;
    },
  }) as unknown as AppContext;
  return app;
}
