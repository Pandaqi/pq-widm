<script lang="ts">
  import { t } from "../core/i18n";
  import {
    draaiTerug,
    type SpellenDefinitie,
    type SpellenState,
    type SpellenUitkomst,
    type VrijstellingSoort,
  } from "../core/spellen";
  import SpelersLijst from "./SpelersLijst.svelte";

  interface Props {
    tab: string;
    stand: SpellenState;
    spelers: string[];
    teams: string[];
    definitie: SpellenDefinitie;
    systeemNamen: [string, boolean][];
    geld: (waarde: number) => string;
    speler: string;
    vraagId: string;
    antwoord: string;
    vrijstellingSoort: VrijstellingSoort;
    vrijDoel: string;
    doel: string;
    ruilVan: string;
    ruilNaar: string;
    ruilAantal: number;
    ruilPrijs: number;
    uitbetaalBedrag: number;
    pas: (uitkomst: SpellenUitkomst) => void;
    zet: (nieuw: SpellenState) => void;
    toggleAfgevallen: (naam: string) => void;
    joker: (speler: string, aantal: number) => void;
    pasvraag: (speler: string, aantal: number) => void;
    verdubbelaar: (speler: string, aantal: number) => void;
    vrijstelling: (speler: string, soort: VrijstellingSoort) => void;
    zetJoker: () => void;
    gebruikPasvraagNu: () => void;
    zetVerdubbelaar: () => void;
    gebruikVrij: () => void;
    molboekje: () => void;
    ruilJokerNu: () => void;
    betaalJokerUit: () => void;
  }

  let {
    tab,
    stand,
    spelers,
    teams,
    definitie,
    systeemNamen,
    geld,
    speler = $bindable(),
    vraagId = $bindable(),
    antwoord = $bindable(),
    vrijstellingSoort = $bindable(),
    vrijDoel = $bindable(),
    doel = $bindable(),
    ruilVan = $bindable(),
    ruilNaar = $bindable(),
    ruilAantal = $bindable(),
    ruilPrijs = $bindable(),
    uitbetaalBedrag = $bindable(),
    pas,
    zet,
    toggleAfgevallen,
    joker,
    pasvraag,
    verdubbelaar,
    vrijstelling,
    zetJoker,
    gebruikPasvraagNu,
    zetVerdubbelaar,
    gebruikVrij,
    molboekje,
    ruilJokerNu,
    betaalJokerUit,
  }: Props = $props();
</script>

{#if tab === "spel"}
  <section class="vlak" aria-labelledby="spel-kop">
    <h2 id="spel-kop">{t("spel.spellen.nu")}</h2>
    <div class="cijfers">
      <div><span>{t("spel.spellen.pot")}</span><strong>{geld(stand.pot)}</strong></div>
      <div><span>{t("spel.spellen.log")}</span><strong>{stand.log.length}</strong></div>
    </div>
    <p class="muted">
      {t("spel.spellen.actief", {
        namen: systeemNamen.length
          ? systeemNamen.map(([naam]) => naam).join(", ")
          : t("spel.spellen.geen.systeem"),
      })}
    </p>
    {#if stand.afgevallen.length}
      <p class="muted">{t("spel.spellen.afgevallen", { namen: stand.afgevallen.join(", ") })}</p>
    {/if}
    <div class="rij">
      <button
        class="knop knop--rustig"
        type="button"
        onclick={() => pas(draaiTerug(stand))}
      >
        {t("spel.spellen.laatste.terug")}
      </button>
    </div>
  </section>

  <section class="vlak" aria-labelledby="afgevallen-kop">
    <h2 id="afgevallen-kop">{t("spel.spellen.afgevallen.titel")}</h2>
    <p class="muted">{t("spel.spellen.afgevallen.uitleg")}</p>
    <SpelersLijst
      variant="compact"
      label={t("spel.spellen.afgevallen.titel")}
      spelers={spelers.map((naam) => {
        const af = stand.afgevallen.includes(naam);
        return {
          naam,
          afgevallen: af,
          gekozen: af,
          aria: `${naam}, ${t("spel.spellen.afgevallen.titel")}`,
          badges: af
            ? [{ tekst: t("spel.spellen.afgevallen.titel"), toon: "fout" as const }]
            : [],
        };
      })}
      onKies={toggleAfgevallen}
    />
  </section>

  <section class="vlak" aria-labelledby="log-kop">
    <h2 id="log-kop">{t("spel.spellen.log.titel")}</h2>
    <ol class="log">
      {#each stand.log.slice(-8).reverse() as regel}
        <li>{regel.tekst}</li>
      {/each}
    </ol>
  </section>
{:else if tab === "afvallers"}
  <section class="vlak" aria-labelledby="afvallers-los-kop">
    <h2 id="afvallers-los-kop">{t("spel.spellen.afgevallen.titel")}</h2>
    <p class="muted">{t("spel.spellen.afvallers.uitleg")}</p>
    <div class="cijfers">
      <div>
        <span>{t("spel.spellen.afvallers.nog")}</span>
        <strong>{Math.max(0, spelers.length - stand.afgevallen.length)}</strong>
      </div>
      <div>
        <span>{t("spel.spellen.afvallers.uit")}</span>
        <strong>{stand.afgevallen.length}</strong>
      </div>
    </div>
    <SpelersLijst
      variant="compact"
      label={t("spel.spellen.afgevallen.titel")}
      spelers={spelers.map((naam) => {
        const af = stand.afgevallen.includes(naam);
        return {
          naam,
          afgevallen: af,
          gekozen: af,
          aria: `${naam}, ${t("spel.spellen.afgevallen.titel")}`,
          badges: af
            ? [{ tekst: t("spel.spellen.afgevallen.titel"), toon: "fout" as const }]
            : [],
        };
      })}
      onKies={toggleAfgevallen}
    />
    {#if stand.afgevallen.length}
      <p class="muted">
        {t("spel.spellen.afvallers.lijst", {
          namen: stand.afgevallen.join(", "),
        })}
      </p>
    {/if}
  </section>
{:else if tab === "bezit"}
  <section class="vlak" aria-labelledby="bezit-kop">
    <h2 id="bezit-kop">{t("spel.spellen.bezit.titel")}</h2>
    <div class="spelers">
      {#each spelers as naam}
        {@const bezit = stand.bezit[naam]}
        {#if bezit}
          <article class="speler-kaart">
            <SpelersLijst
              variant="compact"
              spelers={[
                {
                  naam,
                  detail: t("spel.spellen.schuld", {
                    geld: geld(bezit.geld),
                    schuld: geld(bezit.schuld),
                  }),
                },
              ]}
            />
            {#if definitie.jokers}
              <div class="teller">
                <span>{t("spel.spellen.jokers", { aantal: bezit.jokers })}</span>
                <button type="button" onclick={() => joker(naam, 1)}>+1</button>
                <button type="button" onclick={() => joker(naam, -1)}>-1</button>
              </div>
            {/if}
            {#if definitie.pasvragen}
              <div class="teller">
                <span>{t("spel.spellen.pasvragen", { aantal: bezit.pasvragen })}</span>
                <button type="button" onclick={() => pasvraag(naam, 1)}>+1</button>
                <button type="button" onclick={() => pasvraag(naam, -1)}>-1</button>
              </div>
            {/if}
            {#if definitie.verdubbelaars}
              <div class="teller">
                <span>{t("spel.spellen.verdubbelaars", { aantal: bezit.verdubbelaars })}</span>
                <button type="button" onclick={() => verdubbelaar(naam, 1)}>+1</button>
                <button type="button" onclick={() => verdubbelaar(naam, -1)}>-1</button>
              </div>
            {/if}
            {#if definitie.vrijstellingen.length}
              <div class="teller">
                <span>
                  {t("spel.spellen.vrijstellingen", {
                    groen: bezit.vrijstellingen.groen,
                    zwart: bezit.vrijstellingen.zwart,
                    groep: bezit.vrijstellingen.groep,
                  })}
                </span>
              </div>
              <div class="chips">
                <button type="button" onclick={() => vrijstelling(naam, "groen")}>
                  {t("spel.spellen.groen")}
                </button>
                <button type="button" onclick={() => vrijstelling(naam, "zwart")}>
                  {t("spel.spellen.zwart")}
                </button>
                <button type="button" onclick={() => vrijstelling(naam, "groep")}>
                  {t("spel.spellen.groep")}
                </button>
              </div>
            {/if}
            {#if bezit.molboekje.length}
              <p class="muted">
                {t("spel.spellen.molboekje", {
                  namen: bezit.molboekje.map((regel) => regel.verdachte).join(", "),
                })}
              </p>
            {/if}
          </article>
        {/if}
      {/each}
    </div>
  </section>

  <section class="vlak" aria-labelledby="inzet-kop">
    <h2 id="inzet-kop">{t("spel.spellen.inzet.titel")}</h2>
    <div class="velden">
      <label>{t("spel.spellen.speler")}
        <select bind:value={speler}>
          {#each spelers as naam}<option>{naam}</option>{/each}
        </select>
      </label>
      <label>{t("spel.spellen.vraag")}
        <input bind:value={vraagId} />
      </label>
      <label>{t("spel.spellen.antwoord")}
        <input bind:value={antwoord} placeholder={t("spel.spellen.antwoord.placeholder")} />
      </label>
    </div>
    <div class="chips">
      {#if definitie.jokers}
        <button class="knop knop--primair" type="button" onclick={zetJoker}>{t("spel.spellen.joker.inzetten")}</button>
      {/if}
      {#if definitie.pasvragen}
        <button type="button" onclick={gebruikPasvraagNu}>{t("spel.spellen.pasvraag.gebruiken")}</button>
      {/if}
      {#if definitie.verdubbelaars}
        <button type="button" onclick={zetVerdubbelaar}>{t("spel.spellen.verdubbelaar.inzetten")}</button>
      {/if}
      {#if definitie.vrijstellingen.length}
        <label>{t("spel.spellen.vrijstelling")}
          <select bind:value={vrijstellingSoort}>
            {#each definitie.vrijstellingen as soort}
              <option value={soort}>{soort}</option>
            {/each}
          </select>
        </label>
        {#if vrijstellingSoort === "zwart"}
          <label>{t("spel.spellen.doelwit")}
            <select bind:value={vrijDoel}>
              {#each spelers.filter((naam) => naam !== speler) as naam}
                <option>{naam}</option>
              {/each}
            </select>
          </label>
        {:else if vrijstellingSoort === "groep"}
          <p class="muted">{t("spel.spellen.team.beschermd")}</p>
        {/if}
        <button type="button" onclick={gebruikVrij}>{t("spel.spellen.vrijstelling.gebruiken")}</button>
      {/if}
      <button type="button" onclick={molboekje}>{t("spel.spellen.verdachte.noteren")}</button>
    </div>
    <label>{t("spel.spellen.doelwit.team")}
      <select bind:value={doel}>
        {#each [...spelers, ...teams] as naam}<option>{naam}</option>{/each}
      </select>
    </label>
  </section>

  {#if definitie.jokers}
    <section class="vlak" aria-labelledby="jokerruil-kop">
      <h2 id="jokerruil-kop">{t("spel.spellen.jokerruil.titel")}</h2>
      <div class="velden">
        <label>{t("spel.spellen.van")}
          <select bind:value={ruilVan}>
            {#each spelers as naam}<option>{naam}</option>{/each}
          </select>
        </label>
        <label>{t("spel.spellen.naar")}
          <select bind:value={ruilNaar}>
            {#each spelers as naam}<option>{naam}</option>{/each}
          </select>
        </label>
        <label>{t("spel.spellen.aantal")}
          <input type="number" min="1" step="1" bind:value={ruilAantal} />
        </label>
        <label>{t("spel.spellen.prijs")}
          <input type="number" min="0" step="50" bind:value={ruilPrijs} />
        </label>
      </div>
      <div class="chips">
        <button class="knop knop--primair" type="button" onclick={ruilJokerNu}>{t("spel.spellen.ruil.joker")}</button>
      </div>
      <div class="velden">
        <label>{t("spel.spellen.speler")}
          <select bind:value={speler}>
            {#each spelers as naam}<option>{naam}</option>{/each}
          </select>
        </label>
        <label>{t("spel.spellen.bedrag")}
          <input type="number" min="1" step="50" bind:value={uitbetaalBedrag} />
        </label>
      </div>
      <div class="chips">
        <button type="button" onclick={betaalJokerUit}>{t("spel.spellen.betaal.joker")}</button>
      </div>
    </section>
  {/if}
{/if}
