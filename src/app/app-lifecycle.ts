import { onMount } from "svelte";
import { t } from "../core/i18n";
import { themaStartMelding } from "../core/thema";
import { molAutomatischSessie } from "./mol-sessie";
import { focusKop } from "./focus-kop";
import { pasPaginaMetaToe } from "./pagina";
import { huidigeRoute } from "./router";
import { routePad } from "./routes";
import { startPanelen } from "./panelen";
import { koppelVerlatenWaarschuwing, moetWaarschuwen } from "./verlaten";
import { zetWakker } from "./wakker";
import { leesPakketten } from "./pakket-opslag";
import { leesSessieOpslag } from "./sessie-opslag";
import type { PakketRecord } from "./types";
import { app } from "./app-context";
import { registry } from "./app-registry";
import { maakConcept, plak, voegCssToe } from "./app-pakket-acties";
import { schermLinkBijwerken } from "./app-sessie-acties";

export function laadRouteComponent(): void {
  if (__PQ_EDITOR__ && app.route.naam === "editor" && !app.Editor) {
    void import("./Editor.svelte")
      .then((module) => {
        app.Editor = module.default;
        focusKop();
      })
      .catch(() => (app.laadFout = t("app.laden.fout")));
  }
  if (app.route.naam === "pakket" && !app.PakketView) {
    void import("./PakketView.svelte")
      .then((module) => {
        app.PakketView = module.default;
        focusKop();
      })
      .catch(() => (app.laadFout = t("app.laden.fout")));
  }
  if (app.route.naam === "tool" && !app.ToolRoute) {
    void import("./ToolRoute.svelte")
      .then((module) => {
        app.ToolRoute = module.default;
        focusKop();
      })
      .catch(() => (app.laadFout = t("app.laden.fout")));
  }
  if (__PQ_WIZARD__ && app.route.naam === "nieuw" && !app.Wizard) {
    void import("./Wizard.svelte")
      .then((module) => {
        app.Wizard = module.default;
        focusKop();
      })
      .catch(() => (app.laadFout = t("app.laden.fout")));
  }
  if (__PQ_THEMA__ && app.route.naam === "thema" && !app.Thema) {
    void import("./Thema.svelte")
      .then((module) => {
        app.Thema = module.default;
        focusKop();
      })
      .catch(() => (app.laadFout = t("app.laden.fout")));
  }
  if (__PQ_HELP__ && app.route.naam === "help" && !app.Help) {
    void import("./Help.svelte")
      .then((module) => {
        app.Help = module.default;
        focusKop();
      })
      .catch(() => (app.laadFout = t("app.laden.fout")));
  }
}

export function wakkerEffect(): void {
  void zetWakker(
    app.instellingen.wakeLock && app.actieveSessie?.status === "actief",
  );
}

export function paginaMetaEffect(): void {
  pasPaginaMetaToe(app.route);
}

export function routePakketEffect(): void {
  if (app.route.naam !== "pakket") return;
  if (app.actiefPakketId === app.route.id) return;
  app.zetActiefPakket(app.route.id);
}

export function conceptEffect(): void {
  if (!app.pakkettenGeladen) return;
  if (app.route.naam !== "tool") return;
  maakConcept(app.route.id);
}

export function verlatenEffect(): () => void {
  return koppelVerlatenWaarschuwing(() =>
    Boolean(
      app.actieveSessie &&
        moetWaarschuwen({
          sessieStatus: app.actieveSessie.status,
          conceptOpen: false,
        }),
    ),
  );
}

export function schermLinkEffect(): void {
  void app.hostSessie;
  schermLinkBijwerken();
}

let vorigeRoute = "";
export function focusRouteEffect(): void {
  const huidig = routePad(app.route);
  if (vorigeRoute && vorigeRoute !== huidig) focusKop();
  vorigeRoute = huidig;
}

export function startAppMount(): void {
  onMount(() => {
    const stopPanelen = startPanelen();
    const sync = () => {
      app.route = huidigeRoute();
    };
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    window.addEventListener("pq:navigatie", sync);

    app.initialiseer();

    const herlaad = () => {
      const opnieuw = leesSessieOpslag();
      app.sessies = opnieuw.sessies;
      app.actieveSessieId = opnieuw.actief;
    };
    window.addEventListener("pq:sessies-bijgewerkt", herlaad);

    void leesPakketten()
      .then((bewaard) => {
        if (bewaard.length === 0) {
          app.pakkettenGeladen = true;
          return;
        }
        const bekend = new Set(app.pakketten.map((pakket) => pakket.id));
        const nieuw: PakketRecord[] = [];
        for (const pakket of bewaard) {
          if (bekend.has(pakket.id)) continue;
          if (!pakket.geladen) {
            nieuw.push(pakket);
            continue;
          }
          try {
            registry.addPackage(pakket.geladen);
            voegCssToe(pakket.geladen);
            nieuw.push(pakket);
          } catch {
            const { geladen: _geladen, ...zonderCode } = pakket;
            nieuw.push(zonderCode);
          }
        }
        app.pakketten = [...nieuw, ...app.pakketten];
        app.pakkettenGeladen = true;
      })
      .catch(() => {
        app.pakkettenGeladen = true;
      });

    try {
      app.toonOfflineTip =
        window.location.protocol === "file:" &&
        sessionStorage.getItem("pqwidm:v1:offline-tip") !== "1";
    } catch {
      app.toonOfflineTip = window.location.protocol === "file:";
    }

    const themaMelding = themaStartMelding();
    if (themaMelding) app.toonMelding(themaMelding);

    const stopDrag = (event: DragEvent) => event.preventDefault();
    window.addEventListener("paste", plak);
    window.addEventListener("dragover", stopDrag);
    window.addEventListener("drop", stopDrag);

    const opOnline = () => (app.online = true);
    const opOffline = () => (app.online = false);
    window.addEventListener("online", opOnline);
    window.addEventListener("offline", opOffline);

    const molKlok = setInterval(() => {
      const huidig = app.hostSessie;
      if (!huidig) return;
      const volgende = molAutomatischSessie(huidig, Date.now());
      if (volgende === huidig) return;
      app.bewaarSessies(
        app.sessies.map((sessie) =>
          sessie.id === huidig.id ? volgende : sessie,
        ),
        app.actieveSessieId,
      );
    }, 3000);

    const appScript = document.querySelector<HTMLScriptElement>(
      'script[type="module"][src$="app.js"]',
    );
    const lokaleTest =
      (window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1") &&
      Boolean(appScript);
    if (
      "serviceWorker" in navigator &&
      (window.location.protocol === "https:" || lokaleTest)
    ) {
      navigator.serviceWorker
        .register(
          new URL("sw.js", appScript?.src ?? document.baseURI).href,
        )
        .then((nieuw) => {
          if (nieuw.waiting) app.wachtOpUpdate = true;
          nieuw.addEventListener("updatefound", () => {
            const werker = nieuw.installing;
            werker?.addEventListener("statechange", () => {
              if (
                werker.state === "installed" &&
                navigator.serviceWorker.controller
              ) {
                app.wachtOpUpdate = true;
              }
            });
          });
        })
        .catch(() => {
          // Zonder service worker werkt de site nog steeds online.
        });
    }

    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
      window.removeEventListener("pq:navigatie", sync);
      window.removeEventListener("pq:sessies-bijgewerkt", herlaad);
      window.removeEventListener("paste", plak);
      window.removeEventListener("dragover", stopDrag);
      window.removeEventListener("drop", stopDrag);
      window.removeEventListener("online", opOnline);
      window.removeEventListener("offline", opOffline);
      clearInterval(molKlok);
      stopPanelen();
      void zetWakker(false);
    };
  });
}
