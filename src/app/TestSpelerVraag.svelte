<script lang="ts">
  import { t } from "../core/i18n";
  import type { Verbindingsstatus, Kamer } from "../core/verbinding";
  import type { TestProjectie, TestTroef } from "../core/test";
  import Icoon from "./Icoon.svelte";
  import {
    klok,
    labelVoorType,
    troefLabel,
    type TestSpelerAntwoorden,
  } from "./test-speler-hulp";

  type Vraag = TestProjectie["vragen"][number];

  interface Props {
    test: TestProjectie;
    naam: string;
    status: Verbindingsstatus;
    kamer: Kamer | null;
    huidige: Vraag;
    index: number;
    aantal: number;
    antwoord: { waarde: string; troef?: TestTroef };
    weg: Record<string, string[]>;
    hints: Record<string, string>;
    feedback: Record<string, boolean>;
    leegWaarschuwing: boolean;
    zichtbareTroeven: TestTroef[];
    spellenTroeven: TestTroef[];
    beschikbareTroeven: number;
    gebruiktTroeven: number;
    jokerAantal: number | undefined;
    troefTijd: number;
    resterend: number | null;
    tijd: number;
    voortgang: number;
    bevestigLeeg: boolean;
    kies: (waarde: string) => void;
    zetTekst: (waarde: string) => void;
    volgende: () => void;
    vorige: () => void;
    vraagInleveren: () => void;
    leverIn: () => void;
    gebruikTroef: (troef: TestTroef) => void;
    heeftTroef: (troef: TestTroef) => boolean;
    zetBevestigLeeg: (waarde: boolean) => void;
  }

  let {
    test,
    naam,
    status,
    kamer,
    huidige,
    index,
    aantal,
    antwoord,
    weg,
    hints,
    feedback,
    leegWaarschuwing,
    zichtbareTroeven,
    spellenTroeven,
    beschikbareTroeven,
    gebruiktTroeven,
    jokerAantal,
    troefTijd,
    resterend,
    tijd,
    voortgang,
    bevestigLeeg,
    kies,
    zetTekst,
    volgende,
    vorige,
    vraagInleveren,
    leverIn,
    gebruikTroef,
    heeftTroef,
    zetBevestigLeeg,
  }: Props = $props();

  const zichtbareOpties = $derived(
    huidige.opties.filter((optie) => !(weg[huidige.id] ?? []).includes(optie)),
  );
</script>

    <div class="vraag-inhoud">
      <header class="kop">
      <div>
        <p class="boven">{test.naam}</p>
        <p class="vraag-teller">
          {t("test.speler.vraag", { nummer: index + 1, aantal })}
        </p>
      </div>
      <div class="timer" class:bijna={resterend !== null && resterend < 60_000}>
        <span class="timer-label">{t("test.speler.timer")}</span>
        <strong>{klok(test.maxTijd ? resterend ?? 0 : tijd)}</strong>
      </div>
    </header>

    <div class="voortgang" aria-hidden="true">
      <span style={`width: ${voortgang}%`}></span>
    </div>

    <div class="paneel vraag">
      <p class="type">{labelVoorType(huidige.type)}</p>
      <h2>{huidige.tekst}</h2>
      {#if huidige.type === "meerkeuze"}
        <div class="opties" role="group" aria-label={t("test.speler.kiesAntwoord")}>
          {#each huidige.opties as optie (optie)}
            {#if !(weg[huidige.id] ?? []).includes(optie)}
              <button
                class="optie"
                class:gekozen={antwoord.waarde === optie}
                aria-pressed={antwoord.waarde === optie}
                onclick={() => kies(optie)}
              >
                <span class="letter">{optie.slice(0, 1)}</span>
                <span>{optie}</span>
              </button>
            {/if}
          {/each}
        </div>
      {:else if huidige.type === "waarne"}
        <div class="waarne" role="group" aria-label={t("test.speler.kiesAntwoord")}>
          <button
            class="optie"
            class:gekozen={antwoord.waarde === "waar"}
            aria-pressed={antwoord.waarde === "waar"}
            onclick={() => kies("waar")}
          >
            {t("test.speler.waar")}
          </button>
          <button
            class="optie"
            class:gekozen={antwoord.waarde === "niet waar"}
            aria-pressed={antwoord.waarde === "niet waar"}
            onclick={() => kies("niet waar")}
          >
            {t("test.speler.nietWaar")}
          </button>
        </div>
      {:else if huidige.type === "getal"}
        <input
          class="invoer getal"
          type="number"
          inputmode="decimal"
          step="any"
          aria-label={t("test.speler.getal")}
          placeholder={t("test.speler.getal")}
          value={antwoord.waarde}
          oninput={(event) => zetTekst(event.currentTarget.value)}
        />
      {:else}
        <textarea
          class="invoer tekst"
          rows="3"
          aria-label={t("test.speler.typAntwoord")}
          placeholder={t("test.speler.typAntwoord")}
          value={antwoord.waarde}
          oninput={(event) => zetTekst(event.currentTarget.value)}
        ></textarea>
      {/if}

      {#if hints[huidige.id]}
        <p class="hint">{hints[huidige.id]}</p>
      {/if}
      {#if feedback[huidige.id] !== undefined}
        <p class="feedback" class:goed={feedback[huidige.id]}>
          {feedback[huidige.id] ? t("test.speler.correct") : t("test.speler.onjuist")}
        </p>
      {/if}
      {#if leegWaarschuwing}
        <p class="waarschuwing">{t("test.speler.leeg")}</p>
        <button class="knop knop--rustig knop--klein" onclick={volgende}>
          {t("test.speler.tochVerder")}
        </button>
      {/if}
    </div>

    {#if zichtbareTroeven.length && (test.troefPerSpeler > 0 || spellenTroeven.length > 0)}
      <div class="troefblok" role="group" aria-label={t("test.speler.troevenTitel")}>
        <p class="troef-kop">
          <span>{t("test.speler.troevenTitel")}</span>
          <span>
            {#if test.troefPerSpeler <= 0}
              {t("test.speler.troevenTitel")}
            {:else if beschikbareTroeven > 0}
              {t("test.speler.troevenOver", {
                aantal: beschikbareTroeven,
                totaal: test.troefPerSpeler,
              })}
            {:else}
              {t("test.speler.troefOp", {
                aantal: gebruiktTroeven,
                totaal: test.troefPerSpeler,
              })}
            {/if}
          </span>
        </p>
        <div class="troeven">
          {#each zichtbareTroeven as troef (troef)}
            <button
              class="troef"
              class:actief={heeftTroef(troef)}
              aria-pressed={heeftTroef(troef)}
              disabled={beschikbareTroeven <= 0 ||
                heeftTroef(troef) ||
                Boolean(antwoord.troef) ||
                (troef === "tijd" && !test.maxTijd) ||
                (troef === "joker" &&
                  jokerAantal !== undefined &&
                  jokerAantal < 1) ||
                (troef === "pasvraag" && (test.spellen?.pasvragen ?? 0) < 1) ||
                (troef === "verdubbelaar" &&
                  (test.spellen?.verdubbelaars ?? 0) < 1) ||
                (troef === "inzet" &&
                  (!test.spellen ||
                    test.spellen.inzet <= 0 ||
                    test.spellen.geld < test.spellen.inzet)) ||
                (troef === "antwoordweg" && zichtbareOpties.length < 3)}
              onclick={() => gebruikTroef(troef)}
              title={troef === "joker"
                ? t("test.speler.joker.uitleg", { punten: test.jokerPunten })
                : troef === "antwoordweg"
                  ? t("test.speler.antwoordweg.uitleg")
                  : troef === "tijd"
                    ? t("test.speler.tijd.uitleg", { seconden: troefTijd / 1000 })
                    : troef === "pasvraag"
                      ? t("test.speler.pasvraag.uitleg")
                      : troef === "verdubbelaar"
                        ? t("test.speler.verdubbelaar.uitleg")
                        : troef === "inzet"
                          ? t("test.speler.inzet.uitleg", {
                              bedrag: test.spellen?.inzet ?? 0,
                            })
                          : t("test.speler.overslaan.uitleg")}
            >
              <Icoon
                naam={troef === "joker"
                  ? "joker"
                  : troef === "antwoordweg"
                    ? "oog"
                    : troef === "tijd"
                      ? "klok"
                      : troef === "pasvraag"
                        ? "overslaan"
                        : "joker"}
                maat={16}
              />
              <span>{troefLabel(troef)}</span>
              {#if heeftTroef(troef)}
                <span class="telling" aria-hidden="true">✓</span>
              {/if}
            </button>
          {/each}
        </div>
        {#if jokerAantal === 0}
          <p class="zacht">{t("test.speler.joker.op")}</p>
        {/if}
      </div>
    {/if}

    {#if kamer}
      <p class="status" class:niet={status !== "verbonden"}>
        {status === "verbonden" ? t("test.speler.opgeslagen") : t("test.speler.offline")}
      </p>
    {:else}
      <p class="status">{t("test.speler.losOpgeslagen")}</p>
      {/if}
    </div>

    <div class="navigatie">
      {#if test.terug && index > 0}
        <button class="knop knop--rustig" onclick={vorige}>{t("test.speler.vorige")}</button>
      {/if}
      {#if index < aantal - 1}
        <button class="knop knop--primair knop--groot" onclick={volgende}>{t("test.speler.volgende")}</button>
      {:else}
        <button class="knop inleveren" onclick={vraagInleveren}>
          {t("test.speler.inleveren")}
        </button>
      {/if}
    </div>

    {#if bevestigLeeg}
      <div class="bevestig">
        <p>{t("test.speler.leeg")}</p>
        <div class="bevestig-acties">
          <button class="knop knop--rustig" onclick={() => (bevestigLeeg = false)}>
            {t("test.speler.annuleer")}
          </button>
          <button class="knop knop--primair knop--groot" onclick={leverIn}>
            {t("test.speler.inleveren")}
          </button>
        </div>
      </div>
    {/if}
