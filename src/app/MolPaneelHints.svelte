<script lang="ts">
  import { t } from "../core/i18n";
  import {
    hintBetaling,
    type MolDefinitie,
    type MolHint,
    type MolSessie,
  } from "../core/mol";

  interface Props {
    definitie: MolDefinitie;
    mol: MolSessie;
    spelers: string[];
    onHintVrij: (hintId: string, betaler?: string) => void;
    onHintOverslaan: (hintId: string) => void;
  }

  let { definitie, mol, spelers, onHintVrij, onHintOverslaan }: Props =
    $props();

  let betalers = $state<Record<string, string>>({});

  function hintStatus(hint: MolHint): string {
    const stand = mol.state.hintStanden[hint.id];
    if (!stand) return "";
    if (stand.vrijgegevenOp !== null) return t("mol.paneel.hints.vrij");
    if (stand.overgeslagen) return t("mol.paneel.hints.overgeslagen");
    return hint.onthul === "automatisch"
      ? t("mol.paneel.hints.automatisch")
      : t("mol.paneel.hints.handmatig");
  }

  function hintMagVrij(hint: MolHint): boolean {
    const stand = mol.state.hintStanden[hint.id];
    return Boolean(stand && stand.vrijgegevenOp === null && !stand.overgeslagen);
  }

  function duurTekst(ms: number | null): string {
    if (ms === null) return "";
    if (ms < 60_000) return `${Math.round(ms / 1000)} s`;
    const minuten = Math.round(ms / 60_000);
    return `${minuten} min`;
  }

  function betalerVoor(hint: MolHint): string {
    return betalers[hint.id] ?? spelers[0] ?? "";
  }

  function isIedereen(voor: string): boolean {
    return !voor.trim() || voor.toLowerCase() === "iedereen";
  }
</script>

<section class="kaart" aria-labelledby="mol-hints-kop">
  <span class="meta">{t("mol.meta")}</span>
  <h3 id="mol-hints-kop">{t("mol.paneel.hints.titel")}</h3>
  <p>{t("mol.paneel.hints.uitleg")}</p>
  {#if definitie.hintLijst.length === 0}
    <p class="meta">{t("mol.paneel.hints.leeg")}</p>
  {:else}
    <ul class="hintlijst">
      {#each definitie.hintLijst as hint (hint.id)}
        {@const betaling = hintBetaling(
          definitie,
          mol.state,
          hint.id,
          betalerVoor(hint),
        )}
        <li class="hint">
          <p class="vraagtekst">{hint.tekst}</p>
          <p class="meta">
            {t("mol.paneel.hints.voor", {
              naam: isIedereen(hint.voor) ? "Iedereen" : hint.voor,
            })}
            {#if hint.naMs !== null}
              · {duurTekst(hint.naMs)}
            {/if}
            {#if hint.kosten > 0}
              ·
              {hint.kosten === 1
                ? t("mol.paneel.hints.kosten", { aantal: hint.kosten })
                : t("mol.paneel.hints.kostenMeer", {
                    aantal: hint.kosten,
                  })}
            {/if}
          </p>
          <p class="hintstatus">{hintStatus(hint)}</p>
          {#if hintMagVrij(hint) && hint.kosten > 0 && !betaling.kan}
            <p class="waarschuwing">
              {#if !betaling.betaler}
                {t("mol.paneel.hints.kiesBetaler")}
              {:else if betaling.heeft === 1}
                {t("mol.paneel.hints.teWeinigEen", {
                  naam: betaling.betaler,
                  nodig: betaling.nodig,
                })}
              {:else}
                {t("mol.paneel.hints.teWeinig", {
                  naam: betaling.betaler,
                  heeft: betaling.heeft,
                  nodig: betaling.nodig,
                })}
              {/if}
            </p>
          {/if}
          {#if mol.state.hintStanden[hint.id]?.vrijgegevenOp !== null && mol.state.hintStanden[hint.id]?.betaler}
            <p class="meta">
              {t("mol.paneel.hints.betaald", {
                naam: String(mol.state.hintStanden[hint.id]?.betaler ?? ""),
              })}
            </p>
          {/if}
          {#if hintMagVrij(hint)}
            {#if hint.kosten > 0 && isIedereen(hint.voor)}
              <label for={`betaler-${hint.id}`}>
                {t("mol.paneel.hints.betaal")}
              </label>
              <select
                id={`betaler-${hint.id}`}
                value={betalerVoor(hint)}
                onchange={(event) =>
                  (betalers = {
                    ...betalers,
                    [hint.id]: event.currentTarget.value,
                  })}
              >
                {#each spelers as speler (speler)}
                  <option value={speler}>{speler}</option>
                {/each}
              </select>
            {/if}
            <div class="acties">
              <button
                class="knop knop--primair"
                type="button"
                disabled={!betaling.kan}
                onclick={() =>
                  onHintVrij(
                    hint.id,
                    hint.kosten > 0 && isIedereen(hint.voor)
                      ? betalerVoor(hint)
                      : undefined,
                  )}
              >
                {t("mol.paneel.hints.geef")}
              </button>
              <button
                class="knop"
                type="button"
                onclick={() => onHintOverslaan(hint.id)}
              >
                {t("mol.paneel.hints.overslaan")}
              </button>
            </div>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
</section>
