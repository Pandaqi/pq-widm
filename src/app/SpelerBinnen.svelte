<script lang="ts">
  import { t } from "../core/i18n";
  import { klokTekst, type TimerProjectie } from "../core/timer";
  import type { Kamer, KamerSnapshot, Verbindingsstatus } from "../core/verbinding";
  import TestSpeler from "./TestSpeler.svelte";
  import CodeSpeler from "./CodeSpeler.svelte";
  import PortofoonSpeler from "./PortofoonSpeler.svelte";
  import MolSpeler from "./MolSpeler.svelte";
  import HoofdkwartierSpeler from "./HoofdkwartierSpeler.svelte";

  interface Props {
    sessie: KamerSnapshot | null;
    sessieStatus: string;
    status: Verbindingsstatus;
    statusLabel: string;
    gekozen: string;
    verbinding: Kamer | null;
    eigenApparaat: string;
    hostPeer: string;
    executieUitslag: "wacht" | "blijft" | "eruit" | "";
    molMelding: string;
    portofoonMelding: string;
    timerBeeld: TimerProjectie | null;
    timerRest: number | null;
    timerKanDrukken: boolean;
    timerKanBieden: boolean;
    timerMagStoppen: boolean;
    testGesloten: boolean;
    gedeeldActief: boolean;
    onWissel: () => void;
    onStopTimer: () => void;
    onDrukTimer: () => void;
    onBiedTimer: () => void;
    onStuurMolVraag: (tekst: string) => void;
    onNeemMolHint: (id: string) => void;
    onMeldMolGeheim: (id: string) => void;
    onStuurPortofoon: (tekst: string) => void;
    onVerwijderPortofoon: (id: string) => void;
    onMeldPortofoonGezien: (id: string) => void;
    onTestSluiten: () => void;
    onProef: () => void;
    proefKlaar: boolean;
    proefVerstuurd: boolean;
    onOpnieuw: () => void;
  }

  let {
    sessie,
    sessieStatus,
    status,
    statusLabel,
    gekozen,
    verbinding,
    eigenApparaat,
    hostPeer,
    executieUitslag,
    molMelding,
    portofoonMelding,
    timerBeeld,
    timerRest,
    timerKanDrukken,
    timerKanBieden,
    timerMagStoppen,
    testGesloten,
    gedeeldActief,
    onWissel,
    onStopTimer,
    onDrukTimer,
    onBiedTimer,
    onStuurMolVraag,
    onNeemMolHint,
    onMeldMolGeheim,
    onStuurPortofoon,
    onVerwijderPortofoon,
    onMeldPortofoonGezien,
    onTestSluiten,
    onProef,
    proefKlaar,
    proefVerstuurd,
    onOpnieuw,
  }: Props = $props();
</script>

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
        onVraag={onStuurMolVraag}
        onHint={onNeemMolHint}
        onGeheim={onMeldMolGeheim}
      />
    {/if}
    {#if sessie?.portofoon}
      <PortofoonSpeler
        projectie={sessie.portofoon}
        {status}
        melding={portofoonMelding}
        onStuur={onStuurPortofoon}
        onVerwijder={onVerwijderPortofoon}
        onGezien={onMeldPortofoonGezien}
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
            class="knop knop--primair knop--groot"
            type="button"
            onclick={onDrukTimer}
          >
            {t("timerbeeld.druk")}
          </button>
        {/if}
        {#if timerKanBieden}
          <button
            class="knop knop--primair knop--groot"
            type="button"
            onclick={onBiedTimer}
          >
            {t("timerbeeld.bied", { aantal: timerBeeld.bodStap })}
          </button>
        {/if}
        {#if timerMagStoppen}
          <button class="knop" type="button" onclick={onStopTimer}>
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
        onWissel={onWissel}
        onAfsluiten={gedeeldActief ? undefined : onTestSluiten}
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
        <button class="knop" type="button" onclick={onProef}>
          {t("verbinding.speler.proef")}
        </button>
        <button class="knop" type="button" onclick={onWissel}>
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
        <button class="knop" type="button" onclick={onOpnieuw}>
          {t("verbinding.speler.opnieuwVerbinden")}
        </button>
      {/if}
    </section>
    {/if}

