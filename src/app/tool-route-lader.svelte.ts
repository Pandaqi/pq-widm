import type { Component } from "svelte";
import { t } from "../core/i18n";
import type { GeladenPakket } from "../core/package-runtime";
import type { ToolRegistry } from "../core/tool-registry";
import type { ToolMeta } from "../core/types";
import type { WidmRecord } from "../core/widm";
import { focusKop } from "./focus-kop";

export interface CodeOverrideProps {
  pakket: GeladenPakket;
  tool: ToolMeta;
  waarden: Record<string, unknown>;
  records: readonly WidmRecord[];
  registry: ToolRegistry;
}

type WaardenProps = {
  waarden: Record<string, unknown>;
  records: readonly WidmRecord[];
};

/**
 * Laadt de zware toolweergaven pas wanneer de route ze nodig heeft. De
 * componenten blijven zo uit de eerste bundel.
 */
export function maakToolRouteLader(
  builtin: () => ToolMeta | undefined,
  codeOverridePakket: () => GeladenPakket | null,
) {
  let TimerView = $state<Component<{ waarden: Record<string, unknown> }> | null>(
    null,
  );
  let CodeView = $state<Component<
    {
      waarden: Record<string, unknown>;
      records: readonly WidmRecord[];
      magReset?: boolean;
    }
  > | null>(null);
  let PortofoonView = $state<Component<{
    waarden: Record<string, unknown>;
  }> | null>(null);
  let HoofdkwartierView = $state<Component<{
    waarden: Record<string, unknown>;
  }> | null>(null);
  let MolView = $state<Component<WaardenProps> | null>(null);
  let SpellenView = $state<Component<
    WaardenProps & { deel?: string }
  > | null>(null);
  let SpeurtochtView = $state<Component<WaardenProps> | null>(null);
  let InzendingView = $state<Component<
    WaardenProps & { soort: "foto" | "video" | "audio" | "alles" }
  > | null>(null);
  let KnopView = $state<Component<WaardenProps> | null>(null);
  let BiechtView = $state<Component<WaardenProps> | null>(null);
  let BiechtOpnameView = $state<Component<WaardenProps> | null>(null);
  let MolboekjeView = $state<Component<WaardenProps> | null>(null);
  let HintsView = $state<Component<WaardenProps> | null>(null);
  let MediaView = $state<Component<WaardenProps> | null>(null);
  let OpdrachtenView = $state<Component | null>(null);
  let ProductieView = $state<Component<
    WaardenProps & { pakketTekst: string }
  > | null>(null);
  let CodeOverrideView = $state<Component<CodeOverrideProps> | null>(null);
  let laadFout = $state("");

  function laad<T>(
    lader: () => Promise<{ default: T }>,
    zet: (component: T) => void,
  ): void {
    void lader()
      .then((module) => {
        zet(module.default);
        focusKop();
      })
      .catch(() => {
        laadFout = t("app.laden.fout");
      });
  }

  $effect(() => {
    laadFout = "";
    const tool = builtin();
    const override = codeOverridePakket();
    if (__PQ_TIMER__ && tool?.id === "timer" && !TimerView) {
      laad(() => import("./TimerView.svelte"), (component) => {
        TimerView = component;
      });
    }
    if (__PQ_CODE__ && tool?.id === "code" && !override && !CodeView) {
      laad(() => import("./CodeView.svelte"), (component) => {
        CodeView = component;
      });
    }
    if (__PQ_PORTOFOON__ && tool?.id === "portofoon" && !PortofoonView) {
      laad(() => import("./PortofoonView.svelte"), (component) => {
        PortofoonView = component;
      });
    }
    if (
      __PQ_HOOFDKWARTIER__ &&
      tool?.id === "hoofdkwartier" &&
      !HoofdkwartierView
    ) {
      laad(() => import("./HoofdkwartierView.svelte"), (component) => {
        HoofdkwartierView = component;
      });
    }
    if (__PQ_MOL__ && tool?.id === "mol" && !MolView) {
      laad(() => import("./MolView.svelte"), (component) => {
        MolView = component;
      });
    }
    if (
      __PQ_SPELLEN__ &&
      tool &&
      [
        "pot",
        "troeven",
        "afvallers",
        "veiling",
        "koffers",
        "bommen",
        "dilemma",
        "jury",
        "spellen",
      ].includes(tool.id) &&
      !SpellenView
    ) {
      laad(() => import("./SpellenView.svelte"), (component) => {
        SpellenView = component;
      });
    }
    if (__PQ_SPEURTOCHT__ && tool?.id === "speurtocht" && !SpeurtochtView) {
      laad(() => import("./SpeurtochtView.svelte"), (component) => {
        SpeurtochtView = component;
      });
    }
    if (
      (__PQ_FOTO__ || __PQ_VIDEO__) &&
      tool &&
      ["inzending", "foto", "video"].includes(tool.id)
    ) {
      if (!InzendingView) {
        laad(() => import("./InzendingView.svelte"), (component) => {
          InzendingView = component;
        });
      }
    }
    if (__PQ_KNOP__ && tool?.id === "knop" && !KnopView) {
      laad(() => import("./KnopView.svelte"), (component) => {
        KnopView = component;
      });
    }
    if (__PQ_BIECHT__ && tool?.id === "verhoor" && !BiechtView) {
      laad(() => import("./BiechtView.svelte"), (component) => {
        BiechtView = component;
      });
    }
    if (__PQ_BIECHT__ && tool?.id === "biecht" && !BiechtOpnameView) {
      laad(() => import("./BiechtOpnameView.svelte"), (component) => {
        BiechtOpnameView = component;
      });
    }
    if (__PQ_MOLBOEKJE__ && tool?.id === "molboekje" && !MolboekjeView) {
      laad(() => import("./MolboekjeView.svelte"), (component) => {
        MolboekjeView = component;
      });
    }
    if (__PQ_HINTS__ && tool?.id === "hints" && !HintsView) {
      laad(() => import("./HintsView.svelte"), (component) => {
        HintsView = component;
      });
    }
    if (__PQ_MEDIA__ && tool?.id === "media" && !MediaView) {
      laad(() => import("./MediaView.svelte"), (component) => {
        MediaView = component;
      });
    }
    if (__PQ_OPDRACHTEN__ && tool?.id === "opdrachten" && !OpdrachtenView) {
      laad(() => import("./OpdrachtenView.svelte"), (component) => {
        OpdrachtenView = component;
      });
    }
    if (__PQ_PRODUCTIE__ && tool?.id === "productie" && !ProductieView) {
      laad(() => import("./ProductieView.svelte"), (component) => {
        ProductieView = component;
      });
    }
    if (__PQ_CODE__ && tool?.id === "code" && override && !CodeOverrideView) {
      laad(() => import("./CodeOverrideView.svelte"), (component) => {
        CodeOverrideView = component;
      });
    }
  });

  return {
    get TimerView() {
      return TimerView;
    },
    get CodeView() {
      return CodeView;
    },
    get PortofoonView() {
      return PortofoonView;
    },
    get HoofdkwartierView() {
      return HoofdkwartierView;
    },
    get MolView() {
      return MolView;
    },
    get SpellenView() {
      return SpellenView;
    },
    get SpeurtochtView() {
      return SpeurtochtView;
    },
    get InzendingView() {
      return InzendingView;
    },
    get KnopView() {
      return KnopView;
    },
    get BiechtView() {
      return BiechtView;
    },
    get BiechtOpnameView() {
      return BiechtOpnameView;
    },
    get MolboekjeView() {
      return MolboekjeView;
    },
    get HintsView() {
      return HintsView;
    },
    get MediaView() {
      return MediaView;
    },
    get OpdrachtenView() {
      return OpdrachtenView;
    },
    get ProductieView() {
      return ProductieView;
    },
    get CodeOverrideView() {
      return CodeOverrideView;
    },
    get laadFout() {
      return laadFout;
    },
  };
}
