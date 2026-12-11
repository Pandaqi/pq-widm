<script lang="ts">
  import { onMount } from "svelte";
  import { t } from "../core/i18n";
  import { M21_TOOLS } from "../core/m21";
  import type { WidmSessieBestand } from "../core/formaten/sessie";
  import type { TestUitslag } from "../core/test";
  import {
    POT_STAPPEN,
    PREFLIGHT_IDS,
    SPELLEIDER_CUES,
    filterLog,
    formatteerBedrag,
    formatteerDuur,
    formatteerKlok,
    opdrachtTijd,
    planning,
    preflightSamenvatting,
    type DraaiboekItem,
    type SpelleiderCue,
    type SpelleiderDefinitie,
    type SpelleiderLogSoort,
    type SpelleiderSessie,
    type SpelleiderUitslag,
  } from "../core/spelleider";
  import { linkVoor } from "./router";
  import {
    spelleiderLogTekst,
    standVanUitslag,
    type SpelleiderActie,
  } from "./spelleider-sessie";
  import {
    geluidKlaar,
    ontgrendelGeluid,
    speelSpelleiderCue,
    stopGeluid,
  } from "./geluid";
  import "./teksten/spelleider";
  import "./teksten/spelleider-en-lader";
  import SpelleiderPaneelWeergave from "./SpelleiderPaneelWeergave.svelte";
  import "./styles/spelleider-paneel.css";
  import "./styles/spelleider-paneel-vervolg.css";
  import {
    cueTeksten,
    logSoorten,
    logTeksten,
    preflightTeksten,
    statusTeksten,
    uitslagTeksten,
  } from "./spelleider-paneel-teksten";

  interface Props {
    sessie: WidmSessieBestand;
    definities: SpelleiderDefinitie[];
    spelleider: SpelleiderSessie | null;
    uitslag: TestUitslag | null;
    afvallers: string[];
    mol: string | null;
    verbonden: boolean;
    volume: number;
    onActie: (actie: SpelleiderActie) => {
      uitslag: SpelleiderUitslag;
      bericht?: string;
    };
    onNoodstop: () => void;
    onHerstel: () => void;
    onProjectieOpen: () => void;
    onLogExport: (tekst: string) => void;
  }

  let {
    sessie,
    definities,
    spelleider,
    uitslag,
    afvallers,
    mol,
    verbonden,
    volume,
    onActie,
    onNoodstop,
    onHerstel,
    onProjectieOpen,
    onLogExport,
  }: Props = $props();

  let nu = $state(Date.now());
  let notitie = $state("");
  let notitieVoor = "";
  let overslaanVoor = $state("");
  let overslaanReden = $state("");
  let overslaanFout = $state("");
  let corrigeerBedrag = $state(0);
  let corrigeerReden = $state("");
  let corrigeerFout = $state("");
  let doelInvoer = $state(5000);
  let doelVoor = "";
  let molZichtbaar = $state(false);
  let noodBevestig = $state(false);
  let stopBevestig = $state(false);
  let logFilter = $state<SpelleiderLogSoort | null>(null);
  let melding = $state("");
  let meldingGoed = $state(false);
  let geluidMelding = $state("");
  let geluidWerkt = $state(false);
  let meldingTimer: ReturnType<typeof setTimeout> | undefined;

  const definitie = $derived(
    spelleider
      ? definities.find((item) => item.toolId === spelleider.toolId)
      : definities[0],
  );
  const toestand = $derived(spelleider?.state ?? null);
  const plan = $derived(
    definitie && toestand ? planning(definitie, toestand) : [],
  );
  const percent = $derived(
    toestand && toestand.potDoel > 0
      ? Math.min(100, Math.max(0, Math.round((toestand.pot / toestand.potDoel) * 100)))
      : 0,
  );
  const actiefItem = $derived(
    definitie && toestand?.actief
      ? definitie.draaiboek.find((item) => item.id === toestand?.actief)
      : undefined,
  );
  const actiefStand = $derived(
    toestand && toestand.actief ? toestand.draaiboek[toestand.actief] : undefined,
  );
  const actiefTijd = $derived(
    actiefItem && actiefStand
      ? opdrachtTijd(actiefItem, actiefStand, nu)
      : null,
  );
  const stand = $derived(uitslag ? standVanUitslag(uitslag, afvallers) : null);
  const sessietijd = $derived(
    toestand
      ? Math.max(0, nu - (toestand.avondGestartOp ?? toestand.gestartOp))
      : 0,
  );
  const preflight = $derived(
    toestand ? preflightSamenvatting(toestand) : { klaar: 0, totaal: PREFLIGHT_IDS.length },
  );
  const log = $derived(toestand ? filterLog(toestand, logFilter) : []);
  const recenteLog = $derived([...log].reverse().slice(0, 60));

  $effect(() => {
    const id = toestand?.actief ?? "";
    if (id === notitieVoor) return;
    notitieVoor = id;
    notitie = id ? (toestand?.draaiboek[id]?.notitie ?? "") : "";
  });

  $effect(() => {
    if (!toestand) return;
    const sleutel = `${toestand.toolId}:${toestand.potDoel}`;
    if (sleutel === doelVoor) return;
    doelVoor = sleutel;
    doelInvoer = toestand.potDoel;
  });

  onMount(() => {
    geluidWerkt = geluidKlaar();
    const tikker = setInterval(() => {
      nu = Date.now();
    }, 1000);
    const opToets = (event: KeyboardEvent): void => {
      if ((event.ctrlKey || event.metaKey) && event.key === ".") {
        event.preventDefault();
        vraagNoodstop();
        return;
      }
      const doel = event.target as HTMLElement | null;
      const inVeld =
        doel !== null &&
        (doel.tagName === "INPUT" ||
          doel.tagName === "TEXTAREA" ||
          doel.tagName === "SELECT" ||
          doel.isContentEditable);
      if (inVeld || !toestand) return;
      const nummer = Number(event.key);
      if (Number.isInteger(nummer) && nummer >= 1 && nummer <= SPELLEIDER_CUES.length) {
        event.preventDefault();
        void speelCue(SPELLEIDER_CUES[nummer - 1]!);
      }
    };
    window.addEventListener("keydown", opToets);
    return () => {
      clearInterval(tikker);
      window.removeEventListener("keydown", opToets);
    };
  });

  function toonMelding(tekst: string, goed = false): void {
    melding = tekst;
    meldingGoed = goed;
    if (meldingTimer) clearTimeout(meldingTimer);
    meldingTimer = setTimeout(() => {
      melding = "";
    }, 6000);
  }

  function meldUitslag(uitkomst: {
    uitslag: SpelleiderUitslag;
    bericht?: string;
  }): boolean {
    if (uitkomst.uitslag === "ok") return true;
    toonMelding(
      uitkomst.bericht ?? t(uitslagTeksten[uitkomst.uitslag]),
    );
    return false;
  }

  function startSessie(): void {
    if (!definitie) return;
    if (definitie.draaiboek.length === 0) {
      toonMelding(t("spelleider.paneel.start.geenOpdrachten"));
      return;
    }
    onActie({ soort: "start", toolId: definitie.toolId });
  }

  function stopSessie(): void {
    onActie({ soort: "stop" });
    stopBevestig = false;
  }

  function startItem(id: string): void {
    meldUitslag(onActie({ soort: "startopdracht", id }));
  }

  function stopItem(id: string): void {
    meldUitslag(onActie({ soort: "stopopdracht", id }));
  }

  function volgende(): void {
    const uitkomst = onActie({ soort: "volgende" });
    if (uitkomst.uitslag === "ok") {
      toonMelding("", true);
    } else {
      meldUitslag(uitkomst);
    }
  }

  function openOverslaan(id: string): void {
    overslaanVoor = overslaanVoor === id ? "" : id;
    overslaanReden = "";
    overslaanFout = "";
  }

  function bevestigOverslaan(id: string): void {
    if (!overslaanReden.trim()) {
      overslaanFout = t("spelleider.draaiboek.reden.nodig");
      return;
    }
    if (meldUitslag(onActie({ soort: "overslaan", id, reden: overslaanReden }))) {
      overslaanVoor = "";
      overslaanReden = "";
      overslaanFout = "";
    }
  }

  function bewaarNotitie(): void {
    if (!toestand?.actief) return;
    meldUitslag(
      onActie({ soort: "notitie", id: toestand.actief, tekst: notitie }),
    );
    toonMelding(t("spelleider.draaiboek.notitie.bewaard"), true);
  }

  function wijzigPot(richting: 1 | -1): void {
    if (!toestand) return;
    meldUitslag(
      onActie({
        soort: "pot",
        bedrag: richting * toestand.potStap,
        reden: actiefItem?.naam || t("spelleider.pot.corrigeer"),
      }),
    );
  }

  function corrigeer(): void {
    if (!toestand) return;
    if (!corrigeerReden.trim()) {
      corrigeerFout = t("spelleider.pot.reden.nodig");
      return;
    }
    if (corrigeerBedrag === 0) {
      corrigeerFout = t("spelleider.uitslag.leeg");
      return;
    }
    if (
      meldUitslag(
        onActie({
          soort: "corrigeer",
          bedrag: corrigeerBedrag,
          reden: corrigeerReden,
        }),
      )
    ) {
      corrigeerBedrag = 0;
      corrigeerReden = "";
      corrigeerFout = "";
    }
  }

  function bewaarDoel(): void {
    if (!toestand) return;
    onActie({ soort: "potdoel", doel: doelInvoer });
  }

  function toonPot(): void {
    if (!toestand) return;
    onActie({
      soort: "projectie",
      projectie: toestand.projectie === "pot" ? null : "pot",
    });
  }

  function toonStand(): void {
    if (!toestand) return;
    onActie({
      soort: "projectie",
      projectie: toestand.projectie === "stand" ? null : "stand",
    });
  }

  function vraagNoodstop(): void {
    if (!toestand || toestand.noodstop?.actief) return;
    if (definitie?.noodknop === "direct") {
      activeerNoodstop();
      return;
    }
    noodBevestig = true;
  }

  function activeerNoodstop(): void {
    noodBevestig = false;
    onNoodstop();
    toonMelding(t("spelleider.nood.gedaan"), true);
  }

  function herstel(): void {
    onHerstel();
    toonMelding("", true);
  }

  function wisselGeluid(): void {
    if (!toestand) return;
    const aan = !toestand.geluidAan;
    onActie({ soort: "geluid", aan });
    if (!aan) stopGeluid();
  }

  async function testGeluid(): Promise<void> {
    const gelukt = await ontgrendelGeluid();
    geluidWerkt = gelukt;
    if (!gelukt) {
      geluidMelding = t("spelleider.geluid.geblokkeerd");
      return;
    }
    geluidMelding = t("spelleider.geluid.klaar");
    speelSpelleiderCue("spanning", volume);
  }

  async function speelCue(cue: SpelleiderCue): Promise<void> {
    if (!toestand?.geluidAan) return;
    if (!geluidKlaar()) {
      const gelukt = await ontgrendelGeluid();
      geluidWerkt = gelukt;
      if (!gelukt) {
        geluidMelding = t("spelleider.geluid.geblokkeerd");
        return;
      }
    }
    geluidWerkt = true;
    geluidMelding = t("spelleider.geluid.gespeeld", {
      cue: t(cueTeksten[cue]),
    });
    speelSpelleiderCue(cue, volume);
  }

  function stopAlles(): void {
    stopGeluid();
    geluidMelding = "";
  }

  function exporteerLog(): void {
    onLogExport(spelleiderLogTekst(sessie, logFilter));
  }

  function klokVoor(item: DraaiboekItem): string {
    const rij = plan.find((regel) => regel.id === item.id);
    return rij?.start ? formatteerKlok(rij.start) : "--:--";
  }

  function duurVoor(item: DraaiboekItem): string {
    return item.duurMs === null
      ? t("spelleider.draaiboek.leegTijd")
      : formatteerDuur(item.duurMs);
  }
</script>

<SpelleiderPaneelWeergave
  {sessie}
  {definities}
  {spelleider}
  {definitie}
  {toestand}
  {sessietijd}
  {verbonden}
  {preflight}
  {plan}
  {actiefItem}
  {actiefStand}
  {actiefTijd}
  {percent}
  {stand}
  {mol}
  {melding}
  {meldingGoed}
  bind:noodBevestig
  bind:notitie
  {overslaanVoor}
  bind:overslaanReden
  {overslaanFout}
  bind:corrigeerBedrag
  bind:corrigeerReden
  {corrigeerFout}
  bind:doelInvoer
  {geluidWerkt}
  {geluidMelding}
  bind:logFilter
  {log}
  {recenteLog}
  bind:stopBevestig
  {onProjectieOpen}
  {startSessie}
  {stopSessie}
  {startItem}
  {stopItem}
  {volgende}
  {openOverslaan}
  {bevestigOverslaan}
  {bewaarNotitie}
  {wijzigPot}
  {corrigeer}
  {bewaarDoel}
  {toonPot}
  {toonStand}
  {meldUitslag}
  {vraagNoodstop}
  {activeerNoodstop}
  {herstel}
  {wisselGeluid}
  {testGeluid}
  {speelCue}
  {stopAlles}
  {exporteerLog}
  {klokVoor}
  {duurVoor}
  {onActie}
/>
