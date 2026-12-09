<script lang="ts">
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
  import TestSpeler from "./TestSpeler.svelte";
  import CodeSpeler from "./CodeSpeler.svelte";
  import PortofoonSpeler from "./PortofoonSpeler.svelte";
  import MolSpeler from "./MolSpeler.svelte";
  import HoofdkwartierSpeler from "./HoofdkwartierSpeler.svelte";
  import "./teksten/sessie";
  import "./teksten/sessie-en-lader";
  import { klokTekst, type TimerProjectie } from "../core/timer";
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

  const REDEN_SLEUTEL = {
    naam: "verbinding.speler.geweigerd.naam",
    bezet: "verbinding.speler.geweigerd.bezet",
    afgelopen: "verbinding.speler.geweigerd.afgelopen",
    host: "verbinding.speler.geweigerd.host",
    scherm: "verbinding.speler.geweigerd.scherm",
    geweigerd: "verbinding.speler.geweigerd.geweigerd",
    onbekend: "verbinding.speler.geweigerd.onbekend",
  } as const;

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
  let halloTimer: ReturnType<typeof setInterval> | null = null;
  const eigenApparaat = apparaatId();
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
    stopHalloHerhaling();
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
    startHalloHerhaling(naam);
    timer = setTimeout(() => {
      if (fase === "verbinden") {
        fase = "fout";
        fout = t("verbinding.speler.geenHost");
      }
    }, 8000);
  }

  function stopHalloHerhaling(): void {
    if (halloTimer) clearInterval(halloTimer);
    halloTimer = null;
  }

  /**
   * Een join is geen eenmalig schot. Zolang de speler wacht, herhaalt hij zijn
   * hallo. Zo overleeft hij een verloren bericht en een host die net herlaadt.
   */
  function startHalloHerhaling(naam?: string): void {
    stopHalloHerhaling();
    halloTimer = setInterval(() => {
      if (!verbinding) {
        stopHalloHerhaling();
        return;
      }
      if (fase !== "verbinden" && fase !== "wacht") {
        stopHalloHerhaling();
        return;
      }
      verbinding.stuur("hallo", naam ? { naam } : {});
    }, 1500);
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
        stopHalloHerhaling();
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
        stopHalloHerhaling();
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
        stopHalloHerhaling();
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
        stopHalloHerhaling();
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

  function molUitslagTekst(uitslag: unknown): string {
    switch (uitslag) {
      case "maximum":
        return t("mol.uitslag.maximum");
      case "kosten":
        return t("mol.uitslag.kosten");
      case "leeg":
        return t("mol.uitslag.leeg");
      case "teLang":
        return t("mol.uitslag.teLang");
      case "uit":
        return t("mol.uitslag.uit");
      case "nietJouw":
        return t("mol.uitslag.nietJouw");
      case "alVrij":
        return t("mol.uitslag.alVrij");
      case "overgeslagen":
        return t("mol.uitslag.overgeslagen");
      case "alBeantwoord":
        return t("mol.uitslag.alBeantwoord");
      default:
        return t("mol.uitslag.onbekend");
    }
  }

  function toonPortofoonMelding(uitslag: unknown, wachtMs: unknown): void {
    const seconden =
      typeof wachtMs === "number"
        ? Math.max(1, Math.ceil(wachtMs / 1000))
        : 5;
    switch (uitslag) {
      case "maximum":
        portofoonMelding = t("portofoon.speler.op");
        break;
      case "snelheid":
        portofoonMelding = t("portofoon.speler.snelheid", { seconden });
        break;
      case "gedempt":
        portofoonMelding = t("portofoon.speler.gedempt");
        break;
      case "gesloten":
        portofoonMelding = t("portofoon.speler.gesloten");
        break;
      case "onbekend":
        portofoonMelding = t("portofoon.speler.gestopt");
        break;
      case "leeg":
        portofoonMelding = t("portofoon.speler.leeg");
        break;
      case "teLang":
        portofoonMelding = t("portofoon.speler.teLang");
        break;
      default:
        portofoonMelding = t("portofoon.speler.verwijderFout");
    }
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

  function redenTekst(reden: unknown): string {
    const sleutel =
      typeof reden === "string" && reden in REDEN_SLEUTEL
        ? REDEN_SLEUTEL[reden as keyof typeof REDEN_SLEUTEL]
        : "verbinding.speler.geweigerd.onbekend";
    return t(sleutel);
  }

  function kiesNaam(naam: string): void {
    gekozen = naam;
    fout = "";
    fase = "wacht";
    proefKlaar = false;
    verbinding?.stuur("hallo", { naam });
    startHalloHerhaling(naam);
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
    stopHalloHerhaling();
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
  {#if !(fase === "binnen" && sessie?.test && !testGesloten)}
    <span class="meta">{t("verbinding.speler.meta")}</span>
    <h1 id="speler-kop">{t("verbinding.speler.titel")}</h1>
    <p class="tool-intro">{t("verbinding.speler.intro")}</p>
  {/if}

  {#if fase === "code"}
    <form class="kaart speler-form" onsubmit={kiesCode}>
      <label for="kamer-code">{t("verbinding.speler.code")}</label>
      <input
        id="kamer-code"
        type="text"
        inputmode="text"
        autocomplete="off"
        autocapitalize="characters"
        maxlength="6"
        bind:value={codeInvoer}
        placeholder="4F7K2M"
      />
      <button class="knop knop--primair" type="submit">
        {t("verbinding.speler.codeKnop")}
      </button>
      {#if codeFout}
        <p class="waarschuwing" role="status">{codeFout}</p>
      {/if}
    </form>
  {:else if fase === "verbinden"}
    <section class="kaart speler-status" aria-live="polite">
      <h2>{t("verbinding.speler.verbinden")}</h2>
      <p class="meta">{statusLabel}</p>
    </section>
  {:else if fase === "naam"}
    <section class="kaart" aria-labelledby="naam-kop">
      <h2 id="naam-kop">{t("verbinding.speler.kiesNaam")}</h2>
      <p>{t("verbinding.speler.kiesNaamUitleg")}</p>
      {#if sessie}
        <p class="meta">{t("verbinding.speler.sessie", { naam: sessie.naam })}</p>
      {/if}
      <ul class="naam-lijst">
        {#each namen as naam (naam)}
          <li>
            <button class="knop" type="button" onclick={() => kiesNaam(naam)}>
              {naam}
            </button>
          </li>
        {/each}
      </ul>
    </section>
  {:else if fase === "wacht"}
    <section class="kaart speler-status" aria-live="polite">
      <h2>{t("verbinding.speler.wacht")}</h2>
      {#if sessie}
        <p>{t("verbinding.speler.sessie", { naam: sessie.naam })}</p>
      {/if}
      <p class="meta">{statusLabel}</p>
      <div class="acties">
        <button class="knop" type="button" onclick={wissel}>
          {t("verbinding.speler.wissel")}
        </button>
      </div>
    </section>
  {:else if fase === "binnen"}
    {#if executieUitslag}
      <section
        class="kaart speler-uitslag is-{executieUitslag}"
        aria-live="polite"
        aria-labelledby="executie-uitslag-kop"
      >
        <span class="meta">{t("executie.speler.titel")}</span>
        {#if executieUitslag === "wacht"}
          <h2 id="executie-uitslag-kop">{t("executie.speler.wacht")}</h2>
        {:else if executieUitslag === "blijft"}
          <h2 id="executie-uitslag-kop">
            <span aria-hidden="true">✓</span>
            {t("executie.speler.blijft")}
          </h2>
        {:else}
          <h2 id="executie-uitslag-kop">
            <span aria-hidden="true">✕</span>
            {t("executie.speler.eruit")}
          </h2>
        {/if}
        <p class="privacy">{t("executie.speler.uitleg")}</p>
      </section>
    {/if}
    {#if sessie?.hoofdkwartier && sessie.hoofdkwartier.length > 0}
      <HoofdkwartierSpeler
        projecties={sessie.hoofdkwartier}
        kamer={verbinding}
        naam={gekozen}
        apparaatId={eigenApparaat}
        {hostPeer}
      />
    {/if}
    {#if sessie?.mol}
      <MolSpeler
        projectie={sessie.mol}
        melding={molMelding}
        onVraag={stuurMolVraag}
        onHint={neemMolHint}
        onGeheim={meldMolGeheim}
      />
    {/if}
    {#if sessie?.portofoon}
      <PortofoonSpeler
        projectie={sessie.portofoon}
        {status}
        melding={portofoonMelding}
        onStuur={stuurPortofoon}
        onVerwijder={verwijderPortofoonBericht}
        onGezien={meldPortofoonGezien}
      />
    {/if}
    {#if sessie?.code}
      <CodeSpeler projectie={sessie.code} kamer={verbinding} />
    {/if}
    {#if timerBeeld && timerBeeld.status !== "klaar"}
      <section
        class="kaart speler-timer"
        aria-live="polite"
        aria-labelledby="timer-speler-kop"
      >
        <span class="meta">{t("timerpaneel.meta")}</span>
        <h2 id="timer-speler-kop">{timerBeeld.naam}</h2>
        {#if timerBeeld.tijd}
          <p class="klok">{t("timerbeeld.tijd")}</p>
        {:else if timerRest !== null}
          <p class="klok">{klokTekst(timerRest)}</p>
        {:else}
          <p class="klok">•</p>
          <p>{t("timerbeeld.verborgen")}</p>
        {/if}
        {#if timerBeeld.speler}
          <p>{t("timerbeeld.aanDeBeurt")}: {timerBeeld.speler}</p>
        {/if}
        {#if timerBeeld.status === "gepauzeerd"}
          <p class="meta">{t("timerbeeld.pauze")}</p>
        {/if}
        {#if timerBeeld.winnaar}
          <p class="goed">{t("timerbeeld.winnaar", { naam: timerBeeld.winnaar })}</p>
        {/if}
        {#if timerBeeld.modus === "veiling" && timerBeeld.bod !== null}
          <p class="bod">{t("timerbeeld.bod", { aantal: timerBeeld.bod })}</p>
        {/if}
        {#if timerKanDrukken}
          <button
            class="knop knop--primair groot"
            type="button"
            onclick={drukTimer}
          >
            {t("timerbeeld.druk")}
          </button>
        {/if}
        {#if timerKanBieden}
          <button
            class="knop knop--primair groot"
            type="button"
            onclick={biedTimer}
          >
            {t("timerbeeld.bied", { aantal: timerBeeld.bodStap })}
          </button>
        {/if}
        {#if timerMagStoppen}
          <button class="knop" type="button" onclick={stopTimer}>
            {t("timerpaneel.knop.stop")}
          </button>
        {/if}
      </section>
    {/if}
    {#if sessie?.test && !testGesloten}
      <TestSpeler
        test={sessie.test}
        sessie={{ id: sessie.sessieId, pakket: { naam: sessie.pakketNaam } }}
        {status}
        kamer={verbinding}
        speler={gekozen}
        gedeeld={gedeeldActief}
        uitslag={sessie.uitslag}
        jokers={sessie.mol?.hulpmiddelen ? sessie.mol.jokers : undefined}
        onWissel={wissel}
        onAfsluiten={gedeeldActief ? undefined : () => (testGesloten = true)}
      />
    {:else}
    <section class="kaart speler-binnen" aria-labelledby="binnen-kop">
      <span class="meta">{statusLabel}</span>
      <h2 id="binnen-kop">{t("verbinding.speler.binnen")}</h2>
      <p class="deelname">
        {t("verbinding.speler.deelname", { naam: gekozen })}
      </p>
      {#if sessie}
        <dl class="sessie-gegevens">
          <div>
            <dt>{t("verbinding.speler.sessie", { naam: sessie.naam })}</dt>
            <dd>{sessieStatus}</dd>
          </div>
          <div>
            <dt>{t("verbinding.scherm.spelers", { aantal: sessie.spelers.length })}</dt>
            <dd>{t("verbinding.scherm.resultaten", { aantal: sessie.resultaten })}</dd>
          </div>
        </dl>
      {/if}
      <div class="acties">
        <button class="knop" type="button" onclick={stuurProef}>
          {t("verbinding.speler.proef")}
        </button>
        <button class="knop" type="button" onclick={wissel}>
          {t("verbinding.speler.wissel")}
        </button>
      </div>
      {#if proefKlaar}
        <p class="goed" role="status">{t("verbinding.speler.proefKlaar")}</p>
      {:else if proefVerstuurd}
        <p class="meta" role="status">{t("verbinding.speler.proefVerstuurd")}</p>
      {/if}
      {#if status === "verbroken" || status === "verzwakt"}
        <p class="waarschuwing" role="status">{statusLabel}</p>
        <button class="knop" type="button" onclick={opnieuw}>
          {t("verbinding.speler.opnieuwVerbinden")}
        </button>
      {/if}
    </section>
    {/if}
  {:else if fase === "fout"}
    <section class="kaart speler-status" aria-live="assertive">
      <h2>{t("verbinding.speler.opnieuw")}</h2>
      <p class="waarschuwing">{fout}</p>
      <div class="acties">
        <button class="knop knop--primair" type="button" onclick={opnieuw}>
          {t("verbinding.speler.opnieuw")}
        </button>
        <button class="knop" type="button" onclick={() => (fase = "code")}>
          {t("verbinding.speler.code")}
        </button>
      </div>
    </section>
  {/if}

  <p class="privacy">{t("verbinding.fallback.speler")}</p>
</section>

<style>
  .speler-pagina {
    display: grid;
    gap: 1rem;
    max-inline-size: 48rem;
    min-width: 0;
    margin-inline: auto;
  }

  .speler-pagina h1 {
    margin: 0;
    font-size: clamp(1.8rem, 5vw, 2.8rem);
  }

  .speler-pagina h2 {
    margin: 0;
    font-size: clamp(1.35rem, 4vw, 1.9rem);
  }

  .speler-form {
    display: grid;
    gap: 0.6rem;
    max-inline-size: 24rem;
  }

  .speler-form label {
    font-weight: 700;
  }

  .speler-form input {
    padding: 0.65rem 0.75rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.45rem;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font-family: var(--thema-font-cijfers);
    font-size: 1.5rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
  }

  .speler-status {
    display: grid;
    gap: 0.6rem;
  }

  .naam-lijst {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .deelname {
    margin: 0;
    font-size: 1.15rem;
  }

  .sessie-gegevens {
    display: grid;
    gap: 0.5rem;
    margin: 0;
  }

  .sessie-gegevens div {
    padding: 0.65rem 0.75rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.45rem;
    background: var(--thema-paneel-2);
  }

  .sessie-gegevens dt {
    font-weight: 700;
  }

  .sessie-gegevens dd {
    margin: 0.2rem 0 0;
    color: var(--thema-tekst-zwak);
  }

  .privacy {
    margin: 0;
    color: var(--thema-tekst-zwak);
    font-size: 0.82rem;
    line-height: 1.55;
  }

  .speler-uitslag {
    display: grid;
    gap: 0.75rem;
  }

  .speler-uitslag.is-blijft {
    border-left: 4px solid var(--thema-succes);
    background: color-mix(in srgb, var(--thema-succes) 12%, var(--thema-paneel));
  }

  .speler-uitslag.is-eruit {
    border-left: 4px solid var(--thema-gevaar);
    background: color-mix(in srgb, var(--thema-gevaar) 12%, var(--thema-paneel));
  }

  .speler-uitslag h2 {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .speler-timer {
    display: grid;
    gap: 0.75rem;
    border-left: 4px solid var(--thema-accent);
  }

  .speler-timer .klok {
    margin: 0;
    font-family: var(--thema-font-cijfers);
    font-size: clamp(2.4rem, 12vw, 4rem);
    font-weight: 750;
    font-variant-numeric: tabular-nums;
    line-height: 1;
  }

  .speler-timer .bod {
    margin: 0;
    font-size: 1.3rem;
    font-weight: 700;
  }

  .goed {
    margin: 0;
    color: var(--thema-succes);
  }

  .waarschuwing {
    margin: 0;
    color: var(--thema-waarschuwing);
  }
</style>
