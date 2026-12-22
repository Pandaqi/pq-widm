<script lang="ts">
  import { t } from "../core/i18n";
  import { M21_TOOLS } from "../core/m21";
  import {
    POT_STAPPEN,
    SPELLEIDER_CUES,
    formatteerBedrag,
    formatteerDuur,
    formatteerKlok,
    type DraaiboekItem,
    type OpdrachtTijd,
    type SpelleiderLogSoort,
    type SpelleiderStand,
    type SpelleiderState,
  } from "../core/spelleider";
  import type { SpelleiderUitslag } from "../core/spelleider";
  import { linkVoor } from "./router";
  import { cueTeksten, logSoorten, logTeksten } from "./spelleider-paneel-teksten";
  import type { SpelleiderActie } from "./spelleider-sessie";

  interface Props {
    definitie: import("../core/spelleider").SpelleiderDefinitie;
    toestand: SpelleiderState;
    actiefItem: DraaiboekItem | undefined;
    actiefStand: import("../core/spelleider").DraaiboekStand | undefined;
    actiefTijd: OpdrachtTijd | null;
    percent: number;
    notitie: string;
    corrigeerBedrag: number;
    corrigeerReden: string;
    corrigeerFout: string;
    doelInvoer: number;
    stand: SpelleiderStand | null;
    mol: string | null;
    geluidWerkt: boolean;
    geluidMelding: string;
    logFilter: SpelleiderLogSoort | null;
    log: SpelleiderState["log"];
    recenteLog: SpelleiderState["log"];
    stopBevestig: boolean;
    onActie: (actie: SpelleiderActie) => {
      uitslag: SpelleiderUitslag;
      bericht?: string;
    };
    stopItem: (id: string) => void;
    volgende: () => void;
    bewaarNotitie: () => void;
    wijzigPot: (richting: 1 | -1) => void;
    corrigeer: () => void;
    bewaarDoel: () => void;
    toonPot: () => void;
    toonStand: () => void;
    meldUitslag: (uitkomst: {
      uitslag: SpelleiderUitslag;
      bericht?: string;
    }) => boolean;
    wisselGeluid: () => void;
    testGeluid: () => void;
    speelCue: (cue: import("../core/spelleider").SpelleiderCue) => void;
    stopAlles: () => void;
    exporteerLog: () => void;
    stopSessie: () => void;
  }

  let {
    definitie,
    toestand,
    actiefItem,
    actiefStand,
    actiefTijd,
    percent,
    notitie = $bindable(),
    corrigeerBedrag = $bindable(),
    corrigeerReden = $bindable(),
    corrigeerFout,
    doelInvoer = $bindable(),
    stand,
    mol,
    geluidWerkt,
    geluidMelding,
    logFilter = $bindable(),
    log,
    recenteLog,
    stopBevestig = $bindable(),
    onActie,
    stopItem,
    volgende,
    bewaarNotitie,
    wijzigPot,
    corrigeer,
    bewaarDoel,
    toonPot,
    toonStand,
    meldUitslag,
    wisselGeluid,
    testGeluid,
    speelCue,
    stopAlles,
    exporteerLog,
    stopSessie,
  }: Props = $props();

  let molZichtbaar = $state(false);
</script>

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
              <button class="knop knop--primair knop--groot" type="button" onclick={() => stopItem(actiefItem.id)}>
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
