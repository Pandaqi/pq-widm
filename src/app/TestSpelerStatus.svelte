<script lang="ts">
  import { t } from "../core/i18n";
  import type { Kamer } from "../core/verbinding";
  import type {
    TestProjectie,
    TestSpelerStand,
    TestUitslagProjectie,
    TestUitslagRegel,
  } from "../core/test";
  import { maakOfflineResultaat } from "../core/test";
  import { serialiseerResultaatBestand } from "../core/formaten/resultaat";
  import { normaliseer } from "../core/widm/normaliseer";
  import { downloadTekst } from "./pakket-import";
  import Icoon from "./Icoon.svelte";
  import { klok, type TestSpelerFase, type TestSpelerFeedbackRegel } from "./test-speler-hulp";

  interface Props {
    test: TestProjectie;
    naam: string;
    zichtbaarOnthuld: boolean;
    eigenUitslag: Omit<TestUitslagRegel, "mol"> | undefined;
    uitslag: TestUitslagProjectie | undefined;
    feedbackRegels: TestSpelerFeedbackRegel[];
    gesloten: boolean;
    fase: TestSpelerFase;
    nietVerstuurd: boolean;
    wachtOpAck: boolean;
    melding: string;
    kamer: Kamer | null;
    aantal: number;
    /** Of er een vraag is om te tonen. */
    heeftVraag: boolean;
    maakStand: () => TestSpelerStand;
    sessieId: string;
    pakketNaam: string;
    zetMelding: (tekst: string) => void;
    begin: () => void;
    opnieuw: () => void;
    gedeeld: boolean;
    onWissel?: () => void;
    onAfsluiten?: () => void;
  }

  let {
    test,
    naam,
    zichtbaarOnthuld,
    eigenUitslag,
    uitslag,
    feedbackRegels,
    gesloten,
    fase,
    nietVerstuurd,
    wachtOpAck,
    melding,
    kamer,
    aantal,
    heeftVraag,
    maakStand,
    sessieId,
    pakketNaam,
    zetMelding,
    begin,
    opnieuw,
    gedeeld,
    onWissel,
    onAfsluiten,
  }: Props = $props();

  function download(): void {
    const bestand = maakOfflineResultaat(
      test,
      sessieId,
      pakketNaam,
      naam,
      maakStand(),
    );
    downloadTekst(serialiseerResultaatBestand(bestand), naam, "resultaat");
    zetMelding(t("test.speler.download.klaar"));
  }
</script>

  {#if zichtbaarOnthuld}
    <div class="paneel uitkomst">
      <p class="boven">Test · resultaat</p>
      <h2>{t("test.speler.resultaat.titel")}</h2>
      {#if eigenUitslag}
        <div class="score-grid">
          <div>
            <strong>{eigenUitslag.score}</strong>
            <span>{t("test.uitslag.score")}</span>
          </div>
          <div>
            <strong>{eigenUitslag.rang}</strong>
            <span>{t("test.uitslag.rang")}</span>
          </div>
          {#if test.onthul !== "nooit"}
          <div>
            <strong>{eigenUitslag.goed}</strong>
            <span>{t("test.uitslag.goed")}</span>
          </div>
          <div>
            <strong>{eigenUitslag.fout}</strong>
            <span>{t("test.uitslag.fout")}</span>
          </div>
          {/if}
        </div>
      {:else}
        <p class="zacht">{t("test.speler.resultaat.wacht")}</p>
      {/if}
      {#if uitslag?.regels.length}
        <section class="resultaatblok ranglijst-speler" aria-labelledby="speler-ranglijst">
          <div class="resultaat-kop">
            <span class="resultaat-icoon"><Icoon naam="trofee" maat={20} /></span>
            <h3 id="speler-ranglijst">{t("test.uitslag.ranglijst")}</h3>
          </div>
          <ol>
            {#each uitslag.regels as regel (regel.speler)}
              <li class:ik={normaliseer(regel.speler) === normaliseer(naam)}>
                <span class="rang">{regel.rang}</span>
                <span class="naam">{regel.speler}</span>
                <span class="score">{regel.score}</span>
              </li>
            {/each}
          </ol>
        </section>
      {/if}
      {#if feedbackRegels.length && test.onthul !== "nooit"}
        <section class="resultaatblok feedback-lijst" aria-labelledby="speler-feedback">
          <div class="resultaat-kop">
            <span class="resultaat-icoon"><Icoon naam="vraag" maat={20} /></span>
            <h3 id="speler-feedback">{t("test.speler.resultaat.feedback")}</h3>
          </div>
          {#each feedbackRegels as regel (regel.vraagId)}
            <div class="feedback-rij" class:goed={regel.goed}>
              <div class="feedback-kop">
                <span class="feedback-icoon">
                  <Icoon naam={regel.goed ? "check" : "kruis"} maat={16} />
                </span>
                <strong>{regel.goed ? t("test.speler.correct") : t("test.speler.onjuist")}</strong>
                <span>{regel.vraag}</span>
              </div>
              {#if !regel.goed}
                <p class="feedback-detail">
                  {t("test.speler.resultaat.jouwAntwoord", { antwoord: regel.jouw || "-" })}
                </p>
                {#if regel.correct}
                  <p class="feedback-detail">
                    {t("test.speler.resultaat.goedAntwoord")}: {regel.correct}
                  </p>
                {/if}
              {/if}
              {#if regel.uitleg}
                <p class="feedback-detail">{regel.uitleg}</p>
              {/if}
            </div>
          {/each}
        </section>
      {/if}
      <div class="klaar-acties">
        <button class="knop knop--rustig" onclick={download}>
          <Icoon naam="download" maat={18} />
          {t("test.speler.download")}
        </button>
        {#if gedeeld && onWissel}
          <button class="knop" onclick={onWissel}>{t("test.speler.wissel")}</button>
        {/if}
        {#if onAfsluiten}
          <button class="knop" onclick={onAfsluiten}>
            <Icoon naam="link" maat={17} />
            {t("test.speler.terug")}
          </button>
        {/if}
      </div>
    </div>
  {:else if gesloten || test.status === "gesloten"}
    <div class="paneel klaar">
      <p class="boven">Test · {naam}</p>
      <h2>{t("test.gesloten.titel")}</h2>
      <p class="zacht">{t("test.speler.gesloten")}</p>
      <button class="knop knop--rustig" onclick={download}>
        <Icoon naam="download" maat={18} />
        {t("test.speler.download")}
      </button>
      {#if gedeeld && onWissel}
        <button class="knop" onclick={onWissel}>{t("test.speler.wissel")}</button>
      {/if}
      {#if onAfsluiten}
        <button class="knop" onclick={onAfsluiten}>
          <Icoon naam="link" maat={17} />
          {t("test.speler.terug")}
        </button>
      {/if}
    </div>
  {:else if fase === "klaar"}
    <div class="paneel klaar">
      <p class="boven">Test · {naam}</p>
      <div class="vink" aria-hidden="true">✓</div>
      <h2>{t("test.speler.klaar.titel")}</h2>
      <p class="zacht">{t("test.speler.klaar.tekst")}</p>
      {#if nietVerstuurd}
        {#if kamer}
          <p class="waarschuwing">{t("test.speler.klaar.nietVerstuurd")}</p>
          <button class="knop knop--primair" onclick={opnieuw}>{t("test.speler.opnieuw")}</button>
        {:else}
          <p class="zacht">{t("test.speler.losKlaar")}</p>
        {/if}
      {:else if wachtOpAck}
        <p class="zacht">{t("test.speler.wachtBevestiging")}</p>
      {:else}
        <p class="ok">{t("test.speler.verstuurd")}</p>
      {/if}
      <button class="knop knop--rustig" onclick={download}>
        <Icoon naam="download" maat={18} />
        {t("test.speler.download")}
      </button>
      {#if gedeeld && onWissel}
        <button class="knop" onclick={onWissel}>{t("test.speler.wissel")}</button>
        <p class="zacht klein">{t("test.speler.gedeeld")}</p>
      {/if}
      {#if melding}<p class="zacht klein">{melding}</p>{/if}
    </div>
  {:else if fase === "intro"}
    <div class="paneel intro">
      <p class="boven">Test · {naam}</p>
      <h2>{test.naam}</h2>
      <p>{t("test.speler.intro")}</p>
      <div class="kenmerken">
        <span>
          {aantal === 1
            ? t("test.config.vragen.een")
            : t("test.config.vragen", { aantal })}
        </span>
        {#if test.maxTijd}
          <span>{t("test.config.tijd", { tijd: klok(test.maxTijd) })}</span>
        {/if}
        {#if test.troeven.length && test.troefPerSpeler > 0}
          <span>
            {test.troefPerSpeler === 1
              ? t("test.config.troeven.een")
              : t("test.config.troeven", { aantal: test.troefPerSpeler })}
          </span>
        {/if}
      </div>
      {#if test.status === "actief"}
        <button class="knop knop--primair knop--groot" onclick={begin}>{t("test.speler.start")}</button>
      {:else}
        <p class="zacht">{t("test.speler.geenTest")}</p>
      {/if}
    </div>
  {:else if !heeftVraag}
    <div class="paneel">
      <p>{t("test.geenTest.tekst")}</p>
    </div>

{/if}
