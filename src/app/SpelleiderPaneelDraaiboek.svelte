<script lang="ts">
  import { t } from "../core/i18n";
  import {
    PREFLIGHT_IDS,
    formatteerDuur,
    formatteerKlok,
    type DraaiboekItem,
    type DraaiboekStatus,
    type Planningsregel,
    type SpelleiderDefinitie,
    type SpelleiderState,
  } from "../core/spelleider";
  import { preflightTeksten, statusTeksten } from "./spelleider-paneel-teksten";

  interface Props {
    definitie: SpelleiderDefinitie;
    toestand: SpelleiderState;
    preflight: { klaar: number; totaal: number };
    plan: Planningsregel[];
    overslaanVoor: string;
    overslaanReden: string;
    overslaanFout: string;
    onActie: (actie: import("./spelleider-sessie").SpelleiderActie) => unknown;
    startItem: (id: string) => void;
    stopItem: (id: string) => void;
    openOverslaan: (id: string) => void;
    bevestigOverslaan: (id: string) => void;
    klokVoor: (item: DraaiboekItem) => string;
    duurVoor: (item: DraaiboekItem) => string;
  }

  let {
    definitie,
    toestand,
    preflight,
    plan,
    overslaanVoor,
    overslaanReden = $bindable(),
    overslaanFout,
    onActie,
    startItem,
    stopItem,
    openOverslaan,
    bevestigOverslaan,
    klokVoor,
    duurVoor,
  }: Props = $props();
</script>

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
