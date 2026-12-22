<script lang="ts">
  import "./styles/speler.css";
  import { onMount } from "svelte";
  import { t } from "../core/i18n";
  import {
    isKamerId,
    isKamerSnapshot,
    maakKamer,
    normaliseerKamerId,
    type Bericht,
    type Kamer,
    type KamerSnapshot,
    type Verbindingsstatus,
  } from "../core/verbinding";
  import {
    apparaatId,
    bewaarDeelname,
    kamerUitUrl,
    leesDeelname,
    wisDeelname,
  } from "./kamer-opslag";
  import {
    berichtData,
    sessieStatusLabel,
    verbindingsStatusLabel,
  } from "./verbinding-weergave";
  import SpelerBinnen from "./SpelerBinnen.svelte";
  import SpelerStart from "./SpelerStart.svelte";
  import { maakHalloHerhaling } from "./speler-hallo";
  import {
    molUitslagTekst,
    portofoonMeldingTekst,
    redenTekst,
  } from "./speler-berichten";
  import "./teksten/sessie";
  import "./teksten/sessie-en-lader";
  import type { TimerProjectie } from "../core/timer";
  import type { PortofoonBijlage } from "../core/portofoon";
  import "./teksten/timer";
  import "./teksten/timer-en-lader";
  import "./teksten/verbinding";
  import "./teksten/verbinding-en-lader";
  import "./teksten/executie";
  import "./teksten/executie-en-lader";

  interface Props {
    alleenLokaal: boolean;
  }

  let { alleenLokaal }: Props = $props();

  type Fase = "code" | "verbinden" | "naam" | "wacht" | "binnen" | "fout";

  let fase = $state<Fase>("code");
  let code = $state("");
  let codeInvoer = $state("");
  let codeFout = $state("");
  let namen = $state<string[]>([]);
  let gekozen = $state("");
  let sessie = $state<KamerSnapshot | null>(null);
  let fout = $state("");
  let status = $state<Verbindingsstatus>("offline");
  let verbinding = $state<Kamer | null>(null);
  let opschonen: Array<() => void> = [];
  let timer: ReturnType<typeof setTimeout> | null = null;
  let proefVerstuurd = $state(false);
  let proefKlaar = $state(false);
  let proefTimer: ReturnType<typeof setTimeout> | null = null;
  let gedeeld = $state(false);
  let testGesloten = $state(false);
  let vorigeTestId = "";
  /** Het eigen beeld van de executie. Alleen dit apparaat ziet het. */
  let executieUitslag = $state<"wacht" | "blijft" | "eruit" | "">("");
  let portofoonMelding = $state("");
  let molMelding = $state("");
  let portofoonTimer: ReturnType<typeof setTimeout> | null = null;
  let klokNu = $state(Date.now());
  const eigenApparaat = apparaatId();
  const hallo = maakHalloHerhaling(() => ({ verbinding, fase }));
  let hostPeer = $state("");

  const timerBeeld = $derived<TimerProjectie | null>(sessie?.timer ?? null);
  const timerRest = $derived.by(() => {
    const beeld = timerBeeld;
    if (!beeld || beeld.restMs === null) return null;
    if (!beeld.loopt) return beeld.restMs;
    return Math.max(0, beeld.restMs - (klokNu - beeld.klokOp));
  });
  const timerMagStoppen = $derived(
    Boolean(
      timerBeeld &&
        timerBeeld.modus !== "knop" &&
        timerBeeld.modus !== "veiling" &&
        !timerBeeld.vergrendeld &&
        (timerBeeld.interactief === "stop" || timerBeeld.interactief === "ja"),
    ),
  );
  const timerKanDrukken = $derived(
    Boolean(
      timerBeeld?.modus === "knop" &&
        !timerBeeld.vergrendeld &&
        timerBeeld.status === "loopt" &&
        !timerBeeld.winnaar,
    ),
  );
  const timerKanBieden = $derived(
    Boolean(
      timerBeeld?.modus === "veiling" &&
        !timerBeeld.vergrendeld &&
        timerBeeld.status === "loopt",
    ),
  );

  $effect(() => {
    if (!timerBeeld) return;
    const id = window.setInterval(() => {
      klokNu = Date.now();
    }, 250);
    return () => window.clearInterval(id);
  });

  let statusLabel = $derived(verbindingsStatusLabel(status));
  let sessieStatus = $derived(sessie ? sessieStatusLabel(sessie.status) : "");
  let gedeeldActief = $derived(gedeeld || sessie?.test?.gedeeld === true);

  $effect(() => {
    const testId = sessie?.test?.id ?? "";
    if (testId !== vorigeTestId) {
      vorigeTestId = testId;
      testGesloten = false;
    }
  });

  onMount(() => {
    gedeeld = new URLSearchParams(window.location.search).get("gedeeld") === "1";
    const uitUrl = kamerUitUrl();
    const bewaard = leesDeelname();
    const ruw = new URLSearchParams(window.location.search).get("kamer");
    if (ruw && !uitUrl) codeFout = t("verbinding.speler.codeFout");
    const start = uitUrl ?? bewaard?.kamer ?? "";
    if (start) {
      code = start;
      if (bewaard?.speler) gekozen = bewaard.speler;
      verbind(start, bewaard?.speler);
    }
    return stop;
  });

  function stop(): void {
    hallo.stop();
    if (timer) clearTimeout(timer);
    timer = null;
    if (proefTimer) clearTimeout(proefTimer);
    proefTimer = null;
    if (portofoonTimer) clearTimeout(portofoonTimer);
    portofoonTimer = null;
    for (const fn of opschonen) fn();
    opschonen = [];
    verbinding?.sluit();
    verbinding = null;
    status = "offline";
  }

  function verbind(kamerCode: string, naam?: string): void {
    stop();
    const schoon = normaliseerKamerId(kamerCode);
    if (!isKamerId(schoon)) {
      fase = "code";
      codeFout = t("verbinding.speler.codeFout");
      return;
    }
    code = schoon;
    codeFout = "";
    fout = "";
    namen = [];
    fase = "verbinden";
    const kamer = maakKamer({
      id: schoon,
      rol: "speler",
      apparaat: apparaatId(),
      alleenLokaal,
    });
    verbinding = kamer;
    status = kamer.status();
    let halloKlaar = false;
    opschonen.push(
      kamer.opStatus((nieuw) => {
        status = nieuw;
        // Pas sturen als een transport echt luistert. Een hallo die te vroeg
        // vertrekt, komt nooit aan en dan blijft de speler in het naamscherm.
        if (!halloKlaar && nieuw !== "offline") {
          halloKlaar = true;
          kamer.stuur("hallo", naam ? { naam } : {});
        }
      }),
    );
    opschonen.push(kamer.opBericht(verwerk));
    hallo.start(naam);
    timer = setTimeout(() => {
      if (fase === "verbinden") {
        fase = "fout";
        fout = t("verbinding.speler.geenHost");
      }
    }, 8000);
  }

  function verwerk(bericht: Bericht): void {
    const data = berichtData(bericht);
    if (
      (bericht.soort === "welkom" || bericht.soort === "stand") &&
      typeof bericht.van === "string"
    ) {
      hostPeer = bericht.van;
    }

    if (bericht.soort === "welkom") {
      if (data.vraag === "naam") {
        const lijst = Array.isArray(data.namen)
          ? data.namen.filter((naam): naam is string => typeof naam === "string")
          : [];
        hallo.stop();
        if (timer) clearTimeout(timer);
        timer = null;
        namen = lijst;
        if (isKamerSnapshot(data.sessie)) sessie = data.sessie;
        if (lijst.length === 0) {
          fase = "fout";
          fout = t("verbinding.speler.geenNaam");
        } else {
          fase = "naam";
        }
        return;
      }

      if (data.ok === false) {
        hallo.stop();
        if (timer) clearTimeout(timer);
        timer = null;
        fase = "fout";
        fout = redenTekst(data.reden);
        return;
      }

      if (data.wacht === true) {
        if (timer) clearTimeout(timer);
        timer = null;
        fase = "wacht";
        if (isKamerSnapshot(data.sessie)) sessie = data.sessie;
        return;
      }

      if (data.ok === true) {
        hallo.stop();
        if (isKamerSnapshot(data.sessie)) sessie = data.sessie;
        if (typeof data.speler === "string" && data.speler) {
          gekozen = data.speler;
        }
        if (timer) clearTimeout(timer);
        timer = null;
        fase = "binnen";
        proefVerstuurd = false;
        proefKlaar = false;
        if (sessie && gekozen) {
          bewaarDeelname({
            kamer: code,
            speler: gekozen,
            sessieId: sessie.sessieId,
          });
        }
        return;
      }
    }

    if (bericht.soort === "stand" && isKamerSnapshot(bericht.data)) {
      sessie = bericht.data;
      // Een stand komt alleen bij toegelaten deelnemers. Viel het welkom weg,
      // dan is dit alsnog het bewijs dat de spelleider je heeft toegelaten.
      if (fase === "wacht") {
        hallo.stop();
        if (timer) clearTimeout(timer);
        timer = null;
        fase = "binnen";
        if (gekozen) {
          bewaarDeelname({
            kamer: code,
            speler: gekozen,
            sessieId: bericht.data.sessieId,
          });
        }
      }
      return;
    }

    if (bericht.soort === "gebeurtenis" && data.actie === "executie:uitslag") {
      const uitslag = data.uitslag;
      executieUitslag =
        uitslag === "blijft" || uitslag === "eruit" ? uitslag : "wacht";
      return;
    }

    if (bericht.soort === "gebeurtenis" && data.actie === "portofoon:uitslag") {
      toonPortofoonMelding(data.uitslag, data.wachtMs);
      return;
    }

    if (bericht.soort === "gebeurtenis" && data.actie === "mol:uitslag") {
      molMelding = molUitslagTekst(data.uitslag);
      return;
    }

    if (bericht.soort === "gebeurtenis" && data.actie === "proef") {
      proefKlaar = true;
      proefVerstuurd = false;
      if (proefTimer) clearTimeout(proefTimer);
      proefTimer = null;
    }
  }

  function toonPortofoonMelding(uitslag: unknown, wachtMs: unknown): void {
    portofoonMelding = portofoonMeldingTekst(uitslag, wachtMs);
    if (portofoonTimer) clearTimeout(portofoonTimer);
    portofoonTimer = setTimeout(() => {
      portofoonMelding = "";
      portofoonTimer = null;
    }, 6000);
  }

  function stuurPortofoon(tekst: string, bijlage?: PortofoonBijlage): void {
    verbinding?.stuur("intentie", {
      actie: "portofoon:bericht",
      tekst,
      ...(bijlage ? { bijlage } : {}),
    });
  }

  function stuurMolVraag(tekst: string): void {
    molMelding = "";
    verbinding?.stuur("intentie", { actie: "mol:vraag", tekst });
  }

  function neemMolHint(id: string): void {
    molMelding = "";
    verbinding?.stuur("intentie", { actie: "mol:hint", hintId: id });
  }

  function meldMolGeheim(id: string): void {
    molMelding = "";
    verbinding?.stuur("intentie", { actie: "mol:geheim", geheimId: id });
  }

  function meldPortofoonGezien(id: string): void {
    verbinding?.stuur("intentie", { actie: "portofoon:gezien", berichtId: id });
  }

  function verwijderPortofoonBericht(id: string): void {
    verbinding?.stuur("intentie", {
      actie: "portofoon:verwijder",
      berichtId: id,
    });
  }

  function kiesNaam(naam: string): void {
    gekozen = naam;
    fout = "";
    fase = "wacht";
    proefKlaar = false;
    verbinding?.stuur("hallo", { naam });
    hallo.start(naam);
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      if (fase === "wacht") {
        fase = "fout";
        fout = t("verbinding.speler.geenHost");
      }
    }, 10000);
  }

  function stopTimer(): void {
    verbinding?.stuur("gebeurtenis", { actie: "timer:bedien", bedien: "stop" });
  }

  function drukTimer(): void {
    verbinding?.stuur("gebeurtenis", { actie: "timer:bedien", bedien: "druk" });
  }

  function biedTimer(): void {
    verbinding?.stuur("gebeurtenis", { actie: "timer:bedien", bedien: "bied" });
  }

  function wissel(): void {
    hallo.stop();
    wisDeelname();
    if (proefTimer) clearTimeout(proefTimer);
    proefTimer = null;
    gekozen = "";
    sessie = null;
    proefKlaar = false;
    proefVerstuurd = false;
    testGesloten = false;
    executieUitslag = "";
    portofoonMelding = "";
    fout = "";
    if (verbinding) {
      verbinding.stuur("hallo", {});
      fase = "naam";
    } else {
      fase = "code";
    }
  }
  function opnieuw(): void {
    if (code) verbind(code, gekozen || undefined);
    else fase = "code";
  }
  function stuurProef(): void {
    if (!verbinding) return;
    proefKlaar = false;
    proefVerstuurd = true;
    if (proefTimer) clearTimeout(proefTimer);
    const stuur = (): void => {
      if (verbinding && proefVerstuurd) {
        verbinding.stuur("intentie", { actie: "proef" });
      }
    };
    stuur();
    // Een tweede poging kost niets en vangt een verloren broadcast op.
    setTimeout(stuur, 800);
    proefTimer = setTimeout(() => {
      proefVerstuurd = false;
      proefTimer = null;
    }, 6000);
  }
  function kiesCode(event: SubmitEvent): void {
    event.preventDefault();
    verbind(codeInvoer);
  }
</script>

<section class="speler-pagina" aria-labelledby="speler-kop">
  {#if fase !== "binnen"}
    <span class="meta">{t("verbinding.speler.meta")}</span>
    <h1 id="speler-kop">{t("verbinding.speler.titel")}</h1>
    {#if fase === "code"}
      <p class="tool-intro">{t("verbinding.speler.intro")}</p>
    {/if}
  {/if}

{#if fase === "binnen"}
  <SpelerBinnen
    {sessie}
    {sessieStatus}
    {status}
    {statusLabel}
    {gekozen}
    {verbinding}
    {eigenApparaat}
    {hostPeer}
    {executieUitslag}
    {molMelding}
    {portofoonMelding}
    {timerBeeld}
    {timerRest}
    {timerKanDrukken}
    {timerKanBieden}
    {timerMagStoppen}
    {testGesloten}
    {gedeeldActief}
    onWissel={wissel}
    onStopTimer={stopTimer}
    onDrukTimer={drukTimer}
    onBiedTimer={biedTimer}
    onStuurMolVraag={stuurMolVraag}
    onNeemMolHint={neemMolHint}
    onMeldMolGeheim={meldMolGeheim}
    onStuurPortofoon={stuurPortofoon}
    onVerwijderPortofoon={verwijderPortofoonBericht}
    onMeldPortofoonGezien={meldPortofoonGezien}
    onTestSluiten={() => (testGesloten = true)}
    onProef={stuurProef}
    {proefKlaar}
    {proefVerstuurd}
    onOpnieuw={opnieuw}
  />
{:else}
  <SpelerStart
    {fase}
    bind:codeInvoer
    {codeFout}
    {statusLabel}
    {namen}
    sessieNaam={sessie?.naam ?? null}
    {fout}
    onKiesCode={kiesCode}
    onKiesNaam={kiesNaam}
    onWissel={wissel}
    onOpnieuw={opnieuw}
    onNaarCode={() => (fase = "code")}
  />
{/if}

  {#if fase === "fout"}
    <p class="privacy">{t("verbinding.fallback.speler")}</p>
  {/if}
</section>
