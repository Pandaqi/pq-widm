<script lang="ts">
  import { t } from "../core/i18n";
  import { SCHADUW, TEKSTUUR_MODUS, gebruiktVervangendFont } from "../core/thema";
  import type { WidmThemaBestand } from "../core/formaten";
  import {
    SYSTEEMKEUZE,
    SPEELSE_LETTER,
    fontTokens,
    fontWaarde,
    kleurTokens,
    kleurWaarde,
    lengteTokens,
    lengteWaarde,
    logoWaarde,
    tekstuurWaarde,
    zetFontWaarde,
    zetLengteWaarde,
  } from "./thema-hulp";

  interface Props {
    concept: WidmThemaBestand;
    naamInvoer: string;
    bezig: boolean;
    fontKeuzes: string[];
    beeldKeuzes: string[];
    onZet: (sleutel: string, waarde: string | number) => void;
    onBewaar: () => void;
  }

  let {
    concept,
    naamInvoer = $bindable(),
    bezig,
    fontKeuzes,
    beeldKeuzes,
    onZet,
    onBewaar,
  }: Props = $props();
</script>

      <section class="editor" aria-labelledby="aanpassen-kop">
        <h2 id="aanpassen-kop">{t("thema.editor.titel")}</h2>
        <p class="uitleg">{t("thema.editor.uitleg")}</p>

        {#if concept.css}
          <p class="waarschuwing">{t("thema.editor.css")}</p>
        {/if}
        {#if gebruiktVervangendFont(concept)}
          <p class="waarschuwing">{t("thema.editor.vervangendFont")}</p>
        {/if}

        <label class="veld">
          <span>{t("thema.editor.naam")}</span>
          <input type="text" bind:value={naamInvoer} />
        </label>

        <h3>{t("thema.editor.kleuren")}</h3>
        <div class="kleuren">
          {#each kleurTokens as token (token.sleutel)}
            <label class="kleurveld" for={`kleur-${token.sleutel}`}>
              <input
                id={`kleur-${token.sleutel}`}
                type="color"
                value={kleurWaarde(concept.waarden, token.sleutel)}
                oninput={(event) =>
                  onZet(token.sleutel, (event.currentTarget as HTMLInputElement).value)}
              />
              <span>{token.sleutel}</span>
            </label>
          {/each}
        </div>

        <h3>{t("thema.editor.fonts")}</h3>
        {#each fontTokens as token (token.sleutel)}
          <label class="veld">
            <span>{token.sleutel}</span>
            <select
              value={fontWaarde(concept.waarden, token.sleutel)}
              onchange={(event) =>
                onZet(token.sleutel, zetFontWaarde((event.currentTarget as HTMLSelectElement).value))}
            >
              <option value={SYSTEEMKEUZE}>{t("thema.editor.fontSysteem")}</option>
              <option value={SPEELSE_LETTER}>{t("thema.editor.fontSpeels")}</option>
              {#each fontKeuzes as familie (familie)}
                <option value={familie}>{familie}</option>
              {/each}
            </select>
          </label>
        {/each}

        <h3>{t("thema.editor.vorm")}</h3>
        {#each lengteTokens as token (token.sleutel)}
          <label class="veld">
            <span>{token.sleutel}</span>
            <input
              type="number"
              min="0"
              step="0.05"
              value={lengteWaarde(concept.waarden, token.sleutel)}
              oninput={(event) =>
                onZet(
                  token.sleutel,
                  zetLengteWaarde(
                    Number.parseFloat(
                      (event.currentTarget as HTMLInputElement).value,
                    ),
                  ),
                )}
            />
          </label>
        {/each}

        <label class="veld">
          <span>{t("thema.editor.schaduw")}</span>
          <select
            value={String(concept.waarden.schaduw ?? "klein")}
            onchange={(event) =>
              onZet("schaduw", (event.currentTarget as HTMLSelectElement).value)}
          >
            {#each Object.keys(SCHADUW) as keuze (keuze)}
              <option value={keuze}>{keuze}</option>
            {/each}
          </select>
        </label>

        <label class="veld">
          <span>{t("thema.editor.tekstuur")}</span>
          <select
            value={tekstuurWaarde(concept.waarden)}
            onchange={(event) =>
              onZet("tekstuur", (event.currentTarget as HTMLSelectElement).value)}
          >
            <option value="geen">{t("thema.editor.tekstuurGeen")}</option>
            {#each beeldKeuzes as pad (pad)}
              <option value={pad}>{pad}</option>
            {/each}
          </select>
        </label>

        <label class="veld">
          <span>{t("thema.editor.dekking")}</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={String(concept.waarden["tekstuur-dekking"] ?? 0)}
            oninput={(event) =>
              onZet(
                "tekstuur-dekking",
                Number.parseFloat(
                  (event.currentTarget as HTMLInputElement).value,
                ),
              )}
          />
        </label>

        <label class="veld">
          <span>{t("thema.editor.modus")}</span>
          <select
            value={String(concept.waarden["tekstuur-modus"] ?? "bedekken")}
            onchange={(event) =>
              onZet(
                "tekstuur-modus",
                (event.currentTarget as HTMLSelectElement).value,
              )}
          >
            {#each Object.keys(TEKSTUUR_MODUS) as keuze (keuze)}
              <option value={keuze}>{keuze}</option>
            {/each}
          </select>
        </label>

        <label class="veld">
          <span>{t("thema.editor.logo")}</span>
          <select
            value={logoWaarde(concept.waarden)}
            onchange={(event) =>
              onZet("logo", (event.currentTarget as HTMLSelectElement).value)}
          >
            <option value="geen">{t("thema.editor.tekstuurGeen")}</option>
            {#each beeldKeuzes as pad (pad)}
              <option value={pad}>{pad}</option>
            {/each}
          </select>
        </label>

        <button
          class="knop knop--primair"
          type="button"
          disabled={bezig}
          onclick={onBewaar}
        >
          {t("thema.editor.bewaar")}
        </button>
      </section>
