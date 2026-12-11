<script lang="ts">
  import { t } from "../core/i18n";
  import type { VeldDef } from "../core/types";
  import type { WidmSpeler } from "../core/widm";
  import { SPELER_VELDEN } from "../core/widm";
  import VeldInvoer from "./VeldInvoer.svelte";
  import Paneel from "./Paneel.svelte";

  interface Props {
    spelers: WidmSpeler[];
    mol: string | undefined;
    docs: string;
    naamVeld: VeldDef;
    onVoeg: () => void;
    onHernoem: (speler: WidmSpeler, naam: string) => void;
    onVerwijder: (index: number) => void;
    onKleur: (speler: WidmSpeler, waarde: string | undefined) => void;
    onTeam: (speler: WidmSpeler, waarde: string | undefined) => void;
    onCode: (speler: WidmSpeler, waarde: string | undefined) => void;
    onMol: (naam: string | undefined) => void;
  }

  function veld(definities: Record<string, VeldDef>, sleutel: string): VeldDef {
    const gevonden = definities[sleutel];
    if (!gevonden) throw new Error(`Onbekend veld: ${sleutel}`);
    return gevonden;
  }

  let {
    spelers,
    mol,
    docs,
    naamVeld,
    onVoeg,
    onHernoem,
    onVerwijder,
    onKleur,
    onTeam,
    onCode,
    onMol,
  }: Props = $props();
</script>

  {#snippet vormSpelersActies()}
    <button class="knop vorm-paneel-actie" type="button" onclick={onVoeg}>
      {t("vorm.spelerToevoegen")}
    </button>
  {/snippet}

  <Paneel
    klasse="vorm-blok"
    id="vorm-spelers-kop"
    titel={t("vorm.spelers")}
    standaardDicht
    acties={vormSpelersActies}
  >
    {#if spelers.length === 0}
      <p class="vorm-leeg">{t("vorm.geenSpelers")}</p>
    {/if}

    <div class="vorm-lijst">
      {#each spelers as speler, index (index)}
        <fieldset class="vorm-kaart">
          <legend>{t("vorm.speler", { nummer: index + 1 })}</legend>
          <div class="veldrij veldrij--twee">
            <VeldInvoer
              id={`vorm-speler-${index}-naam`}
              veld={naamVeld}
              waarde={speler.naam}
              docs={docs}
              onwijzig={(waarde) => onHernoem(speler, String(waarde ?? ""))}
            />
            <VeldInvoer
              id={`vorm-speler-${index}-kleur`}
              veld={veld(SPELER_VELDEN, "kleur")}
              waarde={speler.kleur}
              docs={docs}
              onwijzig={(waarde) => {
                onKleur(speler, waarde as string | undefined);
              }}
            />
            <VeldInvoer
              id={`vorm-speler-${index}-team`}
              veld={veld(SPELER_VELDEN, "team")}
              waarde={speler.team}
              docs={docs}
              onwijzig={(waarde) => {
                onTeam(speler, waarde as string | undefined);
              }}
            />
            <VeldInvoer
              id={`vorm-speler-${index}-code`}
              veld={veld(SPELER_VELDEN, "code")}
              waarde={speler.code}
              docs={docs}
              onwijzig={(waarde) => {
                onCode(speler, waarde as string | undefined);
              }}
            />
          </div>
          <button
            class="knop knop--gevaar"
            type="button"
            onclick={() => onVerwijder(index)}
          >
            {t("vorm.verwijderen")}
          </button>
        </fieldset>
      {/each}
    </div>

    <div class="vorm-mol">
      <label class="veld-label" for="vorm-mol">{t("vorm.mol")}</label>
      <select
        id="vorm-mol"
        value={mol ?? ""}
        onchange={(event) => {
          onMol(event.currentTarget.value || undefined);
        }}
      >
        <option value="">{t("vorm.geenMol")}</option>
        {#each spelers as speler (speler.naam)}
          <option value={speler.naam}>{speler.naam}</option>
        {/each}
      </select>
    </div>
  </Paneel>

