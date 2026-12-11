<script lang="ts">
  import { onMount } from "svelte";
  import { t, type BerichtSleutel } from "../core/i18n";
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
    type DraaiboekStatus,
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

  const uitslagTeksten: Record<SpelleiderUitslag, BerichtSleutel> = {
    ok: "spelleider.uitslag.onbekend",
    onbekend: "spelleider.uitslag.onbekend",
    leeg: "spelleider.uitslag.leeg",
    bovenDoel: "spelleider.uitslag.bovenDoel",
    alBezig: "spelleider.uitslag.alBezig",
    alOngedaan: "spelleider.uitslag.alOngedaan",
    alActief: "spelleider.uitslag.alActief",
    nietActief: "spelleider.uitslag.nietActief",
  };

  const statusTeksten: Record<DraaiboekStatus, BerichtSleutel> = {
    teDoen: "spelleider.draaiboek.status.teDoen",
    bezig: "spelleider.draaiboek.status.bezig",
    klaar: "spelleider.draaiboek.status.klaar",
    overgeslagen: "spelleider.draaiboek.status.overgeslagen",
  };

  const preflightTeksten: Record<string, BerichtSleutel> = {
    thema: "spelleider.preflight.thema",
    projectie: "spelleider.preflight.projectie",
    geluid: "spelleider.preflight.geluid",
    lobby: "spelleider.preflight.lobby",
    mol: "spelleider.preflight.mol",
    timers: "spelleider.preflight.timers",
    backup: "spelleider.preflight.backup",
    stroom: "spelleider.preflight.stroom",
    netwerk: "spelleider.preflight.netwerk",
    noodknop: "spelleider.preflight.noodknop",
  };

  const cueTeksten: Record<SpelleiderCue, BerichtSleutel> = {
    spanning: "spelleider.geluid.spanning",
    goed: "spelleider.geluid.goed",
    fout: "spelleider.geluid.fout",
    alarm: "spelleider.geluid.alarm",
    gong: "spelleider.geluid.gong",
    applaus: "spelleider.geluid.applaus",
    tik: "spelleider.geluid.tik",
  };

  const logTeksten: Record<SpelleiderLogSoort, BerichtSleutel> = {
    opdracht: "spelleider.log.opdracht",
    pot: "spelleider.log.pot",
    preflight: "spelleider.log.preflight",
    geluid: "spelleider.log.geluid",
    projectie: "spelleider.log.projectie",
    nood: "spelleider.log.nood",
    sessie: "spelleider.log.sessie",
  };

  const logSoorten: SpelleiderLogSoort[] = [
    "opdracht",
    "pot",
    "preflight",
    "geluid",
    "projectie",
    "nood",
    "sessie",
  ];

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

<section class="spelleider-paneel" aria-labelledby="spelleider-paneel-kop">
  <div class="paneel-kop">
    <div>
      <span class="meta">{t("spelleider.meta")}</span>
      <h2 id="spelleider-paneel-kop">{t("spelleider.paneel.titel")}</h2>
      <p class="tool-intro">{t("spelleider.paneel.legUit")}</p>
    </div>
    {#if toestand}
      <div class="kop-status">
        <span class="chip">{t("spelleider.paneel.sessietijd")}: {formatteerDuur(sessietijd)}</span>
        <span class="chip" class:is-warn={!verbonden}>
          {verbonden
            ? t("spelleider.paneel.verbonden")
            : t("spelleider.paneel.geenVerbinding")}
        </span>
        <button class="knop" type="button" onclick={onProjectieOpen}>
          {t("spelleider.paneel.projectie.open")}
        </button>
      </div>
    {/if}
  </div>

  {#if definities.length === 0}
    <section class="kaart" aria-labelledby="spelleider-leeg-kop">
      <h3 id="spelleider-leeg-kop">{t("spelleider.paneel.geenBlok.titel")}</h3>
      <p>{t("spelleider.paneel.geenBlok.tekst")}</p>
    </section>
  {:else if !spelleider || !definitie || !toestand}
    <div class="startlijst">
      {#each definities as item (item.toolId)}
        <section class="kaart" aria-labelledby={`spelleider-start-${item.toolId}`}>
          <span class="meta">{t("spelleider.meta")}</span>
          <h3 id={`spelleider-start-${item.toolId}`}>{item.naam}</h3>
          <p>
            {t("spelleider.paneel.start.uitleg", {
              aantal: item.draaiboek.length,
            })}
          </p>
          {#if item.problemen.length > 0}
            <ul class="problemen">
              {#each item.problemen as probleem}
                <li>{probleem}</li>
              {/each}
            </ul>
          {/if}
          <div class="acties">
            <button
              class="knop knop--primair"
              type="button"
              onclick={startSessie}
            >
              {t("spelleider.paneel.start")}
            </button>
          </div>
        </section>
      {/each}
    </div>
  {:else}
    {#if melding}
      <p class="melding" class:is-goed={meldingGoed} role="status">{melding}</p>
    {/if}

    {#if toestand.noodstop?.actief}
      <section class="kaart nood-banner" aria-labelledby="nood-banner-kop">
        <span class="meta">{t("spelleider.nood.titel")}</span>
        <h3 id="nood-banner-kop">{t("spelleider.nood.actief")}</h3>
        <div class="acties">
          <button class="knop knop--primair" type="button" onclick={herstel}>
            {t("spelleider.nood.herstel")}
          </button>
        </div>
      </section>
    {/if}

    <section class="nood-blok" aria-label={t("spelleider.nood.titel")}>
      <div class="nood-tekst">
        <span class="meta">{t("spelleider.nood.titel")}</span>
        <p>{t("spelleider.nood.uitleg")}</p>
        <p class="meta">{t("spelleider.nood.sneltoets")}</p>
      </div>
      {#if noodBevestig}
        <div class="nood-vraag">
          <p>{t("spelleider.nood.vraag")}</p>
          <div class="acties">
            <button class="knop knop--gevaar" type="button" onclick={activeerNoodstop}>
              {t("spelleider.nood.bevestig")}
            </button>
            <button class="knop" type="button" onclick={() => (noodBevestig = false)}>
              {t("spelleider.paneel.annuleer")}
            </button>
          </div>
        </div>
      {:else}
        <button class="knop knop--gevaar" type="button" onclick={vraagNoodstop}>
          {t("spelleider.nood.knop")}
        </button>
      {/if}
    </section>

    <div class="regie-grid">
      <div class="regie-kolom">
        <section class="kaart" aria-labelledby="draaiboek-kop">
          <span class="meta">{t("spelleider.meta")}</span>
          <h3 id="draaiboek-kop">{t("spelleider.draaiboek.titel")}</h3>

          <details class="preflight" open={preflight.klaar < preflight.totaal}>
            <summary>
              {t("spelleider.preflight.titel")} · {t("spelleider.preflight.uitleg", {
                klaar: preflight.klaar,
                totaal: preflight.totaal,
              })}
            </summary>
            <ul>
              {#each PREFLIGHT_IDS as id (id)}
                <li>
                  <label>
                    <input
                      type="checkbox"
                      checked={toestand.preflight.includes(id)}
                      onchange={(event) =>
                        onActie({
                          soort: "preflight",
                          id,
                          aan: event.currentTarget.checked,
                        })}
                    />
                    <span>{t(preflightTeksten[id] ?? "spelleider.preflight.titel")}</span>
                  </label>
                </li>
              {/each}
            </ul>
            <div class="acties">
              <button
                class="knop knop--primair"
                type="button"
                onclick={() => onActie({ soort: "avondstart" })}
              >
                {t("spelleider.preflight.start")}
              </button>
            </div>
            {#if toestand.avondGestartOp}
              <p class="meta">
                {t("spelleider.preflight.gestart", {
                  tijd: formatteerKlok(toestand.avondGestartOp),
                })}
              </p>
            {/if}
          </details>

          {#if definitie.draaiboek.length === 0}
            <p>{t("spelleider.draaiboek.leeg")}</p>
          {:else}
            <ol class="draaiboek">
              {#each definitie.draaiboek as item (item.id)}
                {@const rij = plan.find((regel) => regel.id === item.id)}
                {@const itemStand = toestand.draaiboek[item.id]}
                <li
                  id={`draaiboek-${item.id}`}
                  tabindex="-1"
                  class:is-actief={toestand.actief === item.id}
                  class:is-klaar={itemStand?.status === "klaar"}
                  class:is-over={itemStand?.status === "overgeslagen"}
                >
                  <div class="rij-kop">
                    <span class="klok">{klokVoor(item)}</span>
                    <span class="naam">{item.naam}</span>
                    <span class="status">{t(
                        statusTeksten[(itemStand?.status ?? "teDoen") as DraaiboekStatus]
                      )}</span>
                    <span class="duur">{rij?.duurMs === null ? "" : duurVoor(item)}</span>
                  </div>
                  {#if item.intro}
                    <p class="intro">{item.intro}</p>
                  {/if}
                  <div class="rij-acties">
                    {#if toestand.actief === item.id}
                      <button class="knop knop--primair" type="button" onclick={() => stopItem(item.id)}>
                        {t("spelleider.draaiboek.stop")}
                      </button>
                    {:else}
                      <button class="knop" type="button" onclick={() => startItem(item.id)}>
                        {t("spelleider.draaiboek.start")}
                      </button>
                    {/if}
                    {#if itemStand?.status !== "klaar" && itemStand?.status !== "overgeslagen"}
                      <button class="knop" type="button" onclick={() => openOverslaan(item.id)}>
                        {t("spelleider.draaiboek.overslaan")}
                      </button>
                    {/if}
                  </div>
                  {#if overslaanVoor === item.id}
                    <div class="overslaan">
                      <label for={`overslaan-${item.id}`}>{t("spelleider.draaiboek.reden")}</label>
                      <input
                        id={`overslaan-${item.id}`}
                        type="text"
                        bind:value={overslaanReden}
                      />
                      {#if overslaanFout}
                        <p class="fout" role="status">{overslaanFout}</p>
                      {/if}
                      <div class="acties">
                        <button class="knop knop--gevaar" type="button" onclick={() => bevestigOverslaan(item.id)}>
                          {t("spelleider.draaiboek.overslaan.ja")}
                        </button>
                        <button class="knop" type="button" onclick={() => openOverslaan(item.id)}>
                          {t("spelleider.paneel.annuleer")}
                        </button>
                      </div>
                    </div>
                  {/if}
                  {#if itemStand?.status === "overgeslagen" && itemStand.reden}
                    <p class="meta">{itemStand.reden}</p>
                  {/if}
                </li>
              {/each}
            </ol>
          {/if}
        </section>
      </div>

      <div class="regie-kolom">
        {#if actiefItem && actiefStand && actiefTijd}
          <section class="kaart actieve-kaart" aria-labelledby="actief-kop">
            <span class="meta">{t("spelleider.draaiboek.nu")}</span>
            <h3 id="actief-kop">{actiefItem.naam}</h3>
            <p class="actief-tijd" class:is-laat={actiefTijd.overschreden}>
              {t("spelleider.draaiboek.verstreken", {
                tijd: formatteerDuur(actiefTijd.verstrekenMs),
              })}
              {#if actiefTijd.geplandMs !== null}
                · {t("spelleider.draaiboek.gepland", {
                  tijd: formatteerDuur(actiefTijd.geplandMs),
                })}
              {/if}
            </p>
            {#if actiefTijd.overschreden}
              <p class="is-laat" role="status">{t("spelleider.draaiboek.teLang")}</p>
            {/if}
            {#if actiefItem.pot !== null}
              <p class="meta">
                {t("spelleider.draaiboek.pot", {
                  bedrag: formatteerBedrag(actiefItem.pot),
                })}
              </p>
            {/if}
            {#if actiefItem.tools.length > 0}
              <p class="meta">
                {t("spelleider.draaiboek.tools")}:
                {actiefItem.tools.map((tool) => tool.naam).join(", ")}
              </p>
              {#if actiefItem.tools.some((tool) => M21_TOOLS.has(tool.type))}
                <ul class="tool-links">
                  {#each actiefItem.tools.filter((tool) => M21_TOOLS.has(tool.type)) as tool (tool.id)}
                    <li>
                      <a
                        class="knop"
                        href={linkVoor({ naam: "tool", id: tool.id })}
                        target="_blank"
                        rel="noopener"
                      >{t("kernui.open")} {tool.naam}</a>
                    </li>
                  {/each}
                </ul>
              {/if}
            {/if}
            <div class="acties">
              <button class="knop knop--primair groot" type="button" onclick={() => stopItem(actiefItem.id)}>
                {t("spelleider.draaiboek.stop")}
              </button>
              <button class="knop" type="button" onclick={volgende}>
                {t("spelleider.draaiboek.volgende")}
              </button>
            </div>
            <div class="notitie">
              <label for="spelleider-notitie">{t("spelleider.draaiboek.notitie")}</label>
              <p class="meta">{t("spelleider.draaiboek.notitie.uitleg")}</p>
              <textarea id="spelleider-notitie" rows="4" bind:value={notitie}></textarea>
              <div class="acties">
                <button class="knop" type="button" onclick={bewaarNotitie}>
                  {t("spelleider.draaiboek.notitie.bewaar")}
                </button>
              </div>
            </div>
          </section>
        {:else}
          <section class="kaart" aria-labelledby="geen-actief-kop">
            <h3 id="geen-actief-kop">{t("spelleider.draaiboek.kies")}</h3>
            <p>{t("spelleider.paneel.start.uitleg", { aantal: definitie.draaiboek.length })}</p>
            <div class="acties">
              <button
                class="knop knop--primair"
                type="button"
                onclick={() => volgende()}
              >
                {t("spelleider.draaiboek.volgende")}
              </button>
            </div>
          </section>
        {/if}

        <section class="kaart pot-kaart" aria-labelledby="pot-kop">
          <span class="meta">{t("spelleider.meta")}</span>
          <h3 id="pot-kop">{t("spelleider.pot.titel")}</h3>
          <p class="pot-groot">{formatteerBedrag(toestand.pot)}</p>
          <p class="meta">
            {t("spelleider.pot.van", { doel: formatteerBedrag(toestand.potDoel) })}
          </p>
          <div
            class="pot-balk"
            role="progressbar"
            aria-valuemin="0"
            aria-valuemax={toestand.potDoel}
            aria-valuenow={toestand.pot}
            aria-valuetext={`${formatteerBedrag(toestand.pot)} ${t("spelleider.pot.van", {
              doel: formatteerBedrag(toestand.potDoel),
            })}`}
          >
            <span style:width={`${percent}%`}></span>
          </div>
          <div class="pot-knoppen">
            <button
              class="knop pot-knop"
              type="button"
              aria-label={t("spelleider.pot.aftrekken", {
                bedrag: formatteerBedrag(toestand.potStap),
              })}
              onclick={() => wijzigPot(-1)}
            >
              − {formatteerBedrag(toestand.potStap)}
            </button>
            <button
              class="knop knop--primair pot-knop"
              type="button"
              aria-label={t("spelleider.pot.toevoegen", {
                bedrag: formatteerBedrag(toestand.potStap),
              })}
              onclick={() => wijzigPot(1)}
            >
              + {formatteerBedrag(toestand.potStap)}
            </button>
          </div>
          <div class="pot-rij">
            <label for="pot-stap">{t("spelleider.pot.stap")}</label>
            <select
              id="pot-stap"
              onchange={(event) =>
                onActie({ soort: "potstap", stap: Number(event.currentTarget.value) })}
            >
              {#each POT_STAPPEN as stap (stap)}
                <option value={stap} selected={toestand.potStap === stap}>
                  {formatteerBedrag(stap)}
                </option>
              {/each}
            </select>
            <label for="pot-doel">{t("spelleider.pot.doel")}</label>
            <input
              id="pot-doel"
              type="number"
              min="1"
              step="50"
              bind:value={doelInvoer}
            />
            <button class="knop" type="button" onclick={bewaarDoel}>
              {t("spelleider.pot.doel.wijzig")}
            </button>
          </div>
          <div class="pot-correctie">
            <label for="pot-correctie-bedrag">{t("spelleider.pot.bedrag")}</label>
            <input
              id="pot-correctie-bedrag"
              type="number"
              step="50"
              bind:value={corrigeerBedrag}
            />
            <label for="pot-correctie-reden">{t("spelleider.pot.reden")}</label>
            <input
              id="pot-correctie-reden"
              type="text"
              bind:value={corrigeerReden}
            />
            {#if corrigeerFout}
              <p class="fout" role="status">{corrigeerFout}</p>
            {/if}
            <button class="knop" type="button" onclick={corrigeer}>
              {t("spelleider.pot.corrigeer")}
            </button>
          </div>
          <label class="check">
            <input
              type="checkbox"
              checked={toestand.overDeTop}
              onchange={(event) =>
                onActie({ soort: "overdetop", aan: event.currentTarget.checked })}
            />
            <span>{t("spelleider.pot.overdetop")}</span>
          </label>
          <div class="acties">
            <button class="knop" type="button" onclick={toonPot}>
              {toestand.projectie === "pot"
                ? t("spelleider.pot.verberg")
                : t("spelleider.pot.toon")}
            </button>
          </div>
          <h4>{t("spelleider.pot.historie")}</h4>
          {#if toestand.potRegels.length === 0}
            <p class="meta">{t("spelleider.pot.geenHistorie")}</p>
          {:else}
            <ol class="pot-historie">
              {#each [...toestand.potRegels].reverse() as regel (regel.id)}
                <li>
                  <span class="klok">{formatteerKlok(regel.tijd)}</span>
                  <span class="reden">{regel.reden}</span>
                  <span class="bedrag">{formatteerBedrag(regel.stand)}</span>
                  {#if (regel.soort === "verdienen" || regel.soort === "corrigeren") && !regel.ongedaan}
                    <button
                      class="knop knop--klein"
                      type="button"
                      onclick={() => meldUitslag(onActie({ soort: "potterug", regelId: regel.id }))}
                    >
                      {t("spelleider.pot.ongedaan.kort")}
                    </button>
                  {/if}
                </li>
              {/each}
            </ol>
          {/if}
        </section>

        <section class="kaart" aria-labelledby="stand-kop">
          <span class="meta">{t("spelleider.meta")}</span>
          <h3 id="stand-kop">{t("spelleider.stand.titel")}</h3>
          {#if stand && stand.regels.length > 0}
            <ol class="stand-lijst">
              {#each stand.regels as regel (regel.speler)}
                <li>
                  <span class="rang">{regel.rang}</span>
                  <span class="naam">{regel.speler}</span>
                  <span class="score">{regel.score}</span>
                  <span class="fouten">
                    {t("spelleider.stand.fouten")}: {regel.fout}
                  </span>
                  <span class="tijd">{formatteerDuur(regel.tijd)}</span>
                </li>
              {/each}
            </ol>
          {:else}
            <p>{t("spelleider.stand.leeg")}</p>
          {/if}
          <h4>{t("spelleider.stand.afvallers")}</h4>
          {#if stand && stand.afvallers.length > 0}
            <ul class="afvallers">
              {#each stand.afvallers as naam (naam)}
                <li>{naam}</li>
              {/each}
            </ul>
          {:else}
            <p class="meta">{t("spelleider.stand.geenAfvallers")}</p>
          {/if}
          {#if mol}
            <div class="mol-rij">
              <span class="meta">{t("spelleider.stand.mol")}</span>
              {#if molZichtbaar}
                <strong class="mol-naam">{mol}</strong>
              {:else}
                <strong class="mol-naam verborgen" aria-label={t("spelleider.stand.mol")}>•••</strong>
              {/if}
              <button
                class="knop knop--klein"
                type="button"
                aria-pressed={molZichtbaar}
                onclick={() => (molZichtbaar = !molZichtbaar)}
              >
                {molZichtbaar
                  ? t("spelleider.stand.mol.verberg")
                  : t("spelleider.stand.mol.toon")}
              </button>
            </div>
            <p class="meta">{t("spelleider.stand.mol.uitleg")}</p>
          {/if}
          <div class="acties">
            <button class="knop" type="button" onclick={toonStand}>
              {toestand.projectie === "stand"
                ? t("spelleider.stand.verberg")
                : t("spelleider.stand.toon")}
            </button>
          </div>
          {#if toestand.projectie}
            <p class="meta">{t("spelleider.paneel.projectie.geen")}</p>
          {/if}
        </section>

        <section class="kaart geluid-kaart" aria-labelledby="geluid-kop">
          <span class="meta">{t("spelleider.meta")}</span>
          <h3 id="geluid-kop">{t("spelleider.geluid.titel")}</h3>
          <p class="meta">{t("spelleider.geluid.sneltoets")}</p>
          <div class="geluid-rooster">
            {#each SPELLEIDER_CUES as cue, index (cue)}
              <button
                class="knop geluid-knop"
                type="button"
                disabled={!toestand.geluidAan}
                onclick={() => void speelCue(cue)}
              >
                <span class="cijfer">{index + 1}</span>
                <span>{t(cueTeksten[cue])}</span>
              </button>
            {/each}
          </div>
          <div class="acties">
            <button class="knop" type="button" onclick={wisselGeluid}>
              {toestand.geluidAan
                ? t("spelleider.geluid.uit")
                : t("spelleider.geluid.aan")}
            </button>
            <button class="knop" type="button" onclick={testGeluid}>
              {t("spelleider.geluid.test")}
            </button>
            <button class="knop" type="button" onclick={stopAlles}>
              {t("spelleider.geluid.stop")}
            </button>
          </div>
          {#if geluidMelding}
            <p class="meta" class:is-goed={geluidWerkt} role="status">{geluidMelding}</p>
          {/if}
        </section>
      </div>

      <div class="regie-kolom">
        <section class="kaart log-kaart" aria-labelledby="log-kop">
          <span class="meta">{t("spelleider.meta")}</span>
          <h3 id="log-kop">{t("spelleider.log.titel")}</h3>
          <p class="meta">{t("spelleider.log.uitleg")}</p>
          <div class="log-filters">
            <button
              class="knop knop--klein"
              type="button"
              aria-pressed={logFilter === null}
              onclick={() => (logFilter = null)}
            >
              {t("spelleider.log.alles")}
            </button>
            {#each logSoorten as soort (soort)}
              <button
                class="knop knop--klein"
                type="button"
                aria-pressed={logFilter === soort}
                onclick={() => (logFilter = soort)}
              >
                {t(logTeksten[soort])}
              </button>
            {/each}
          </div>
          {#if recenteLog.length === 0}
            <p class="meta">{t("spelleider.log.leeg")}</p>
          {:else}
            <ol class="log-lijst">
              {#each recenteLog as regel (regel.id)}
                <li>
                  <span class="klok">{formatteerKlok(regel.tijd)}</span>
                  <span class="soort">{t(logTeksten[regel.soort])}</span>
                  <span class="tekst">{regel.tekst}</span>
                </li>
              {/each}
            </ol>
          {/if}
          <div class="acties">
            <button class="knop" type="button" onclick={exporteerLog}>
              {t("spelleider.log.export")}
            </button>
          </div>
        </section>

        <section class="kaart stop-kaart" aria-labelledby="stop-kop">
          <h3 id="stop-kop">{t("spelleider.paneel.stoppen")}</h3>
          {#if stopBevestig}
            <p>{t("spelleider.paneel.stoppen.vraag")}</p>
            <div class="acties">
              <button class="knop knop--gevaar" type="button" onclick={stopSessie}>
                {t("spelleider.paneel.stoppen.ja")}
              </button>
              <button class="knop" type="button" onclick={() => (stopBevestig = false)}>
                {t("spelleider.paneel.annuleer")}
              </button>
            </div>
          {:else}
            <div class="acties">
              <button class="knop" type="button" onclick={() => (stopBevestig = true)}>
                {t("spelleider.paneel.stoppen")}
              </button>
            </div>
          {/if}
        </section>
      </div>
    </div>
  {/if}
</section>

<style>
  .spelleider-paneel {
    display: grid;
    gap: 1.75rem;
    min-width: 0;
    margin-top: 2.5rem;
  }

  .paneel-kop {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1.25rem;
    min-width: 0;
  }

  .paneel-kop h2 {
    margin: 0.35rem 0 0.4rem;
    font-size: clamp(2rem, 5vw, 2.6rem);
    line-height: 1.05;
  }

  .paneel-kop .tool-intro {
    max-width: 44rem;
    margin: 0;
  }

  .kop-status {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    min-width: 0;
  }

  .chip {
    padding: 0.3rem 0.7rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 999px;
    background: var(--thema-paneel);
    color: var(--thema-tekst-zwak);
    font-size: 0.82rem;
  }

  .chip.is-warn {
    border-color: var(--thema-waarschuwing);
    color: var(--thema-waarschuwing);
  }

  .startlijst {
    display: grid;
    gap: 1.75rem;
  }

  .problemen {
    margin: 0;
    padding-left: 1.2rem;
    color: var(--thema-waarschuwing);
  }

  .melding {
    margin: 0;
    padding: 0.8rem 1rem;
    border-left: 3px solid var(--thema-gevaar);
    background: var(--thema-paneel);
    color: var(--thema-tekst);
  }

  .melding.is-goed {
    border-left-color: var(--thema-accent);
    background: var(--thema-accent-zacht);
  }

  .nood-banner {
    border-color: var(--thema-gevaar);
    border-left-width: 4px;
  }

  .nood-blok {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1.25rem;
    padding: 1.25rem 1.5rem;
    border: 1px solid var(--thema-gevaar);
    border-left-width: 4px;
    border-radius: 0.85rem;
    background: var(--thema-paneel);
    min-width: 0;
  }

  .nood-tekst {
    flex: 1 1 18rem;
    min-width: 0;
  }

  .nood-tekst p {
    margin: 0.35rem 0 0;
    color: var(--thema-tekst-zwak);
  }

  .nood-tekst .meta {
    color: var(--thema-tekst-zwak);
  }

  .nood-vraag {
    flex: 1 1 16rem;
    min-width: 0;
  }

  .nood-vraag p {
    margin: 0 0 0.5rem;
    font-weight: 700;
  }

  .regie-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1.75rem;
    min-width: 0;
  }

  .regie-kolom {
    display: grid;
    align-content: start;
    gap: 1.75rem;
    min-width: 0;
  }

  .regie-kolom > .kaart {
    min-width: 0;
    padding: 1.5rem;
    gap: 0.85rem;
  }

  .regie-kolom h3 {
    margin: 0;
    font-size: 1.4rem;
    line-height: 1.15;
  }

  .regie-kolom h4 {
    margin: 0.5rem 0 0;
    font-size: 1.15rem;
  }

  .preflight {
    padding: 0.9rem 1rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.7rem;
    background: var(--thema-paneel-2);
  }

  .preflight summary {
    cursor: pointer;
    font-weight: 700;
    line-height: 1.4;
  }

  .preflight ul {
    display: grid;
    gap: 0.45rem;
    margin: 0.9rem 0;
    padding: 0;
    list-style: none;
  }

  .preflight label {
    display: flex;
    align-items: flex-start;
    gap: 0.6rem;
    line-height: 1.4;
  }

  .preflight input {
    inline-size: 1.15rem;
    block-size: 1.15rem;
    margin-top: 0.15rem;
    flex: none;
  }

  .draaiboek {
    display: grid;
    gap: 0.9rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .draaiboek li {
    display: grid;
    gap: 0.5rem;
    padding: 0.9rem 1rem;
    border-left: 3px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-paneel-2);
    min-width: 0;
  }

  .draaiboek li.is-actief {
    border-left-color: var(--thema-accent);
    background: var(--thema-accent-zacht);
  }

  .draaiboek li.is-klaar {
    opacity: 0.72;
  }

  .draaiboek li.is-over {
    border-left-color: var(--thema-waarschuwing);
  }

  .rij-kop {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.35rem 0.75rem;
    min-width: 0;
  }

  .rij-kop .klok {
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.85rem;
  }

  .rij-kop .naam {
    flex: 1 1 9rem;
    min-width: 0;
    font-weight: 700;
    overflow-wrap: anywhere;
  }

  .rij-kop .status,
  .rij-kop .duur {
    color: var(--thema-tekst-zwak);
    font-size: 0.82rem;
  }

  .intro {
    margin: 0;
    color: var(--thema-tekst-zwak);
    font-size: 0.92rem;
    line-height: 1.45;
  }

  .rij-acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .overslaan {
    display: grid;
    gap: 0.45rem;
    padding: 0.8rem;
    border: 1px dashed var(--thema-lijn);
    border-radius: 0.6rem;
  }

  .overslaan label {
    font-weight: 700;
    font-size: 0.9rem;
  }

  .overslaan input,
  .pot-rij input,
  .pot-correctie input,
  .notitie textarea {
    inline-size: 100%;
    min-width: 0;
    padding: 0.55rem 0.7rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.45rem;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
  }

  .notitie textarea {
    resize: vertical;
    min-block-size: 5.5rem;
    font: inherit;
  }

  .fout {
    margin: 0;
    color: var(--thema-gevaar);
    font-size: 0.9rem;
  }

  .actief-tijd {
    margin: 0;
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 1.05rem;
  }

  .actief-tijd.is-laat,
  p.is-laat {
    color: var(--thema-waarschuwing);
    font-weight: 700;
  }

  .groot {
    min-height: 3.2rem;
    padding-inline: 1.4rem;
    font-size: 1.05rem;
  }

  .notitie {
    display: grid;
    gap: 0.45rem;
    margin-top: 0.6rem;
    padding-top: 0.9rem;
    border-top: 1px solid var(--thema-lijn);
  }

  .notitie label {
    font-weight: 700;
  }

  .notitie .meta {
    color: var(--thema-tekst-zwak);
    line-height: 1.4;
  }

  .pot-groot {
    margin: 0;
    font-family: var(--thema-font-cijfers);
    font-size: clamp(2rem, 6vw, 3rem);
    font-weight: 800;
    line-height: 1;
    overflow-wrap: anywhere;
  }

  .pot-balk {
    inline-size: 100%;
    block-size: 1rem;
    overflow: hidden;
    border: 1px solid var(--thema-lijn);
    border-radius: 999px;
    background: var(--thema-paneel-2);
  }

  .pot-balk span {
    display: block;
    block-size: 100%;
    background: var(--thema-accent);
    transition: width 320ms ease;
  }

  .pot-knoppen {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
  }

  .pot-knop {
    flex: 1 1 8rem;
    min-height: 3rem;
    font-family: var(--thema-font-cijfers);
    font-size: 1.1rem;
  }

  .pot-rij,
  .pot-correctie {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.45rem;
    min-width: 0;
  }

  .pot-rij label,
  .pot-correctie label,
  .check span {
    font-weight: 700;
    font-size: 0.9rem;
  }

  .pot-rij select {
    padding: 0.5rem 0.6rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.45rem;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font: inherit;
  }

  .check {
    display: flex;
    align-items: flex-start;
    gap: 0.55rem;
    line-height: 1.4;
  }

  .check input {
    inline-size: 1.15rem;
    block-size: 1.15rem;
    margin-top: 0.1rem;
    flex: none;
  }

  .pot-historie,
  .stand-lijst,
  .log-lijst {
    display: grid;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
    min-width: 0;
  }

  .pot-historie li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.35rem 0.65rem;
    padding: 0.5rem 0.6rem;
    border-bottom: 1px solid var(--thema-lijn);
    font-size: 0.9rem;
    min-width: 0;
  }

  .pot-historie .reden {
    flex: 1 1 8rem;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .pot-historie .bedrag {
    font-family: var(--thema-font-cijfers);
    font-weight: 700;
  }

  .stand-lijst li {
    display: grid;
    grid-template-columns: 1.6rem minmax(0, 1fr) auto;
    align-items: baseline;
    gap: 0.35rem 0.6rem;
    padding: 0.55rem 0.65rem;
    border-radius: 0.5rem;
    background: var(--thema-paneel-2);
    font-size: 0.92rem;
  }

  .stand-lijst .rang {
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-weight: 700;
  }

  .stand-lijst .naam {
    min-width: 0;
    font-weight: 700;
    overflow-wrap: anywhere;
  }

  .stand-lijst .score {
    font-family: var(--thema-font-cijfers);
    font-weight: 700;
  }

  .stand-lijst .fouten,
  .stand-lijst .tijd {
    grid-column: 2 / -1;
    color: var(--thema-tekst-zwak);
    font-size: 0.8rem;
  }

  .afvallers {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .afvallers li {
    padding: 0.25rem 0.6rem;
    border: 1px solid var(--thema-gevaar);
    border-radius: 999px;
    color: var(--thema-gevaar);
    font-size: 0.85rem;
  }

  .mol-rij {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    padding: 0.7rem 0.8rem;
    border-left: 3px solid var(--thema-focus);
    background: var(--thema-paneel-2);
    min-width: 0;
  }

  .mol-naam {
    font-family: var(--thema-font-cijfers);
    font-size: 1.05rem;
    overflow-wrap: anywhere;
  }

  .mol-naam.verborgen {
    color: var(--thema-tekst-zwak);
    letter-spacing: 0.2em;
  }

  .geluid-rooster {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 7.5rem), 1fr));
    gap: 0.6rem;
    min-width: 0;
  }

  .geluid-knop {
    min-height: 3.4rem;
    flex-direction: column;
    gap: 0.15rem;
    font-weight: 700;
  }

  .geluid-knop .cijfer {
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.8rem;
  }

  .geluid-kaart .meta.is-goed {
    color: var(--thema-accent);
  }

  .log-filters {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .log-filters .knop[aria-pressed="true"] {
    border-color: var(--thema-accent);
    background: var(--thema-accent-zacht);
    font-weight: 700;
  }

  .log-lijst {
    max-block-size: 24rem;
    overflow-y: auto;
    padding-right: 0.2rem;
  }

  .log-lijst li {
    display: grid;
    gap: 0.1rem;
    padding: 0.4rem 0;
    border-bottom: 1px solid var(--thema-lijn);
    font-size: 0.88rem;
    min-width: 0;
  }

  .log-lijst .klok {
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.8rem;
  }

  .log-lijst .soort {
    color: var(--thema-tekst-zwak);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .log-lijst .tekst {
    overflow-wrap: anywhere;
  }

  .knop--gevaar {
    border-color: var(--thema-gevaar);
    background: var(--thema-gevaar);
    color: var(--thema-accent-tekst);
    font-weight: 700;
  }

  .knop--gevaar:hover {
    border-color: var(--thema-gevaar);
    color: var(--thema-accent-tekst);
    filter: brightness(1.08);
  }

  .knop--klein {
    min-height: 2.75rem;
    padding: 0.35rem 0.65rem;
    font-size: 0.82rem;
  }

  .stop-kaart {
    padding: 1.5rem;
    gap: 0.75rem;
  }

  .stop-kaart h3 {
    margin: 0;
    font-size: 1.15rem;
  }

  .stop-kaart p {
    margin: 0;
    color: var(--thema-tekst-zwak);
  }

  .tool-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin: 0.5rem 0 0;
    padding: 0;
    list-style: none;
  }

  .tool-links a {
    text-decoration: none;
  }

  @media (min-width: 960px) {
    .regie-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .pot-rij {
      grid-template-columns: auto minmax(4.5rem, 8rem) auto minmax(4.5rem, 1fr) auto;
      align-items: center;
    }

    .pot-correctie {
      grid-template-columns: auto minmax(4.5rem, 8rem) auto minmax(0, 1fr) auto;
      align-items: center;
    }

    .pot-correctie .fout {
      grid-column: 1 / -1;
    }
  }

  @media (min-width: 1280px) {
    .regie-grid {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr) minmax(0, 0.9fr);
    }
  }

  @media (max-width: 480px) {
    .regie-kolom > .kaart {
      padding: 1.25rem;
    }

    .nood-blok {
      padding: 1.25rem;
    }

    .pot-knop {
      flex: 1 1 100%;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .pot-balk span {
      transition: none;
    }
  }
</style>
