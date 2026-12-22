<script lang="ts">
  import { t } from "../core/i18n";
  import {
    molTeller,
    type MolDefinitie,
    type MolGeheimStatus,
    type MolSessie,
    type MolTeller,
    type MolTellerSoort,
  } from "../core/mol";
  import SpelersLijst from "./SpelersLijst.svelte";
  import MolPaneelStart from "./MolPaneelStart.svelte";
  import MolPaneelHints from "./MolPaneelHints.svelte";
  import Paneel from "./Paneel.svelte";
  import "../tools/mol/teksten-lader";

  interface Props {
    definities: MolDefinitie[];
    mol: MolSessie | null;
    spelers: string[];
    opdrachten: string[];
    verbonden: boolean;
    onStart: (toolId: string) => void;
    onStop: () => void;
    onCodes: () => void;
    onVraagAntwoord: (vraagId: string, tekst: string) => void;
    onVraagVerwijderen: (vraagId: string) => void;
    onHintVrij: (hintId: string, betaler?: string) => void;
    onHintOverslaan: (hintId: string) => void;
    onGeheimOnthul: (id: string) => void;
    onGeheimStatus: (id: string, status: MolGeheimStatus) => void;
    onJoker: (
      speler: string,
      soort: MolTellerSoort,
      aantal: number,
      reden: string,
    ) => void;
    onRolBestand: (speler: string) => void;
    onPrint: (soort: "rol" | "join" | "joker" | "vrijstelling") => void;
    onExportGeheimen: () => void;
    onOpdracht: (opdracht: string) => void;
  }

  let {
    definities,
    mol,
    spelers,
    opdrachten,
    verbonden,
    onStart,
    onStop,
    onCodes,
    onVraagAntwoord,
    onVraagVerwijderen,
    onHintVrij,
    onHintOverslaan,
    onGeheimOnthul,
    onGeheimStatus,
    onJoker,
    onRolBestand,
    onPrint,
    onExportGeheimen,
    onOpdracht,
  }: Props = $props();

  let codesZichtbaar = $state(false);
  let antwoorden = $state<Record<string, string>>({});
  let reden = $state("");
  let bevestigStop = $state(false);

  const definitie = $derived(
    mol ? definities.find((item) => item.toolId === mol.toolId) : undefined,
  );
  const vragen = $derived(
    mol ? [...mol.state.vragen].reverse() : [],
  );

  function bevestigAntwoord(vraagId: string): void {
    const tekst = antwoorden[vraagId] ?? "";
    if (!tekst.trim()) return;
    onVraagAntwoord(vraagId, tekst);
    antwoorden = { ...antwoorden, [vraagId]: "" };
  }

  function geheimStatusTekst(status: MolGeheimStatus): string {
    if (status === "geslaagd") return t("mol.paneel.geheimen.geslaagd");
    if (status === "mislukt") return t("mol.paneel.geheimen.mislukt");
    return t("mol.paneel.geheimen.open");
  }

  function voegToe(speler: string, soort: MolTellerSoort, aantal: number): void {
    onJoker(
      speler,
      soort,
      aantal,
      reden.trim() || t("mol.paneel.jokers.handmatig"),
    );
  }

  function tellerVoor(naam: string): MolTeller {
    return mol
      ? molTeller(mol.state, naam)
      : { jokers: 0, vrijstellingen: 0 };
  }
  import "./styles/mol-paneel.css";
</script>

{#snippet codeActie(speler: { naam: string })}
  <button class="knop knop--klein" type="button" onclick={() => onRolBestand(speler.naam)}>
    {t("mol.paneel.rolcheck.bestand")}
  </button>
{/snippet}

{#snippet jokerActie(speler: { naam: string })}
  {@const teller = tellerVoor(speler.naam)}
  <button
    class="knop knop--klein"
    type="button"
    aria-label={`${speler.naam}: ${t("mol.paneel.jokers.joker")} ${t("mol.paneel.jokers.plus")}`}
    onclick={() => voegToe(speler.naam, "joker", 1)}
  >
    + {t("mol.paneel.jokers.joker")}
  </button>
  <button
    class="knop knop--klein"
    type="button"
    disabled={teller.jokers === 0}
    aria-label={`${speler.naam}: ${t("mol.paneel.jokers.joker")} ${t("mol.paneel.jokers.min")}`}
    onclick={() => voegToe(speler.naam, "joker", -1)}
  >
    − {t("mol.paneel.jokers.joker")}
  </button>
  <button
    class="knop knop--klein"
    type="button"
    aria-label={`${speler.naam}: ${t("mol.paneel.jokers.vrijstelling")} ${t("mol.paneel.jokers.plus")}`}
    onclick={() => voegToe(speler.naam, "vrijstelling", 1)}
  >
    + {t("mol.paneel.jokers.vrijstelling")}
  </button>
  <button
    class="knop knop--klein"
    type="button"
    disabled={teller.vrijstellingen === 0}
    aria-label={`${speler.naam}: ${t("mol.paneel.jokers.vrijstelling")} ${t("mol.paneel.jokers.min")}`}
    onclick={() => voegToe(speler.naam, "vrijstelling", -1)}
  >
    − {t("mol.paneel.jokers.vrijstelling")}
  </button>
{/snippet}

<Paneel
  klasse="mol-paneel"
  id="mol-paneel-kop"
  titel={t("mol.paneel.titel")}
  boven={t("mol.meta")}
  icoon="oog"
  uitleg={t("mol.paneel.legUit", { naam: "de mol" })}
>
  {#if definities.length === 0}
    <section class="kaart" aria-labelledby="mol-leeg-kop">
      <h3 id="mol-leeg-kop">{t("mol.paneel.titel")}</h3>
      <p>{t("mol.paneel.leeg")}</p>
    </section>
  {:else if !mol || !definitie}
    <MolPaneelStart {definities} {onStart} />
  {:else}
    <div class="statusregel">
      <span class="chip">{definitie.naam}</span>
      <span class="chip" class:is-warn={!verbonden}>
        {verbonden
          ? t("mol.paneel.status")
          : t("mol.paneel.geenVerbinding")}
      </span>
    </div>

    {#if definitie.rolcheck}
      <section class="kaart" aria-labelledby="mol-rol-kop">
        <span class="meta">{t("mol.meta")}</span>
        <h3 id="mol-rol-kop">{t("mol.paneel.rolcheck.titel")}</h3>
        <p>{t("mol.paneel.rolcheck.uitleg")}</p>
        <div class="acties">
          <button
            class="knop"
            type="button"
            aria-pressed={codesZichtbaar}
            onclick={() => (codesZichtbaar = !codesZichtbaar)}
          >
            {codesZichtbaar
              ? t("mol.paneel.rolcheck.verbergen")
              : t("mol.paneel.rolcheck.tonen")}
          </button>
          <button
            class="knop"
            type="button"
            onclick={() => {
              if (window.confirm(t("mol.paneel.rolcheck.nieuweCodesVraag"))) {
                onCodes();
              }
            }}
          >
            {t("mol.paneel.rolcheck.nieuweCodes")}
          </button>
          <button class="knop" type="button" onclick={() => onPrint("join")}>
            {t("mol.paneel.rolcheck.printJoin")}
          </button>
          <button class="knop" type="button" onclick={() => onPrint("rol")}>
            {t("mol.paneel.rolcheck.printRol")}
          </button>
        </div>
        <p class="meta">{t("mol.paneel.rolcheck.uitlegCodes")}</p>
        <SpelersLijst
          variant="compact"
          label={t("mol.paneel.rolcheck.titel")}
          spelers={spelers.map((speler) => {
            const codes = mol.state.codes.filter((item) => item.speler === speler);
            return {
              naam: speler,
              klasse: "code-rij",
              badges: codesZichtbaar
                ? codes.length > 0
                  ? codes.map((code) => ({
                      tekst: code.code,
                      code: true,
                    }))
                  : [{ tekst: "------", code: true }]
                : [{ tekst: "••••••", code: true, klasse: "verborgen" }],
            };
          })}
          actie={codeActie}
        />
      </section>
    {/if}

    {#if definitie.molinfo}
      <section class="kaart" aria-labelledby="mol-info-kop">
        <span class="meta">{t("mol.meta")}</span>
        <h3 id="mol-info-kop">{t("mol.paneel.molinfo.titel")}</h3>
        <p>{t("mol.paneel.molinfo.uitleg")}</p>
        <p class="vraagtekst">{definitie.molinfo}</p>
      </section>
    {/if}

    {#if definitie.molpost}
      <section class="kaart" aria-labelledby="mol-molpost-kop">
        <span class="meta">{t("mol.meta")}</span>
        <h3 id="mol-molpost-kop">{t("mol.paneel.molpost.titel")}</h3>
        <p>{t("mol.paneel.molpost.uitleg")}</p>
        <div class="opdrachtkeuze">
          <label for="mol-opdracht">{t("mol.paneel.molpost.opdracht")}</label>
          <select
            id="mol-opdracht"
            value={mol.state.opdracht}
            onchange={(event) => onOpdracht(event.currentTarget.value)}
          >
            {#if !opdrachten.includes(mol.state.opdracht)}
              <option value={mol.state.opdracht}>{mol.state.opdracht}</option>
            {/if}
            {#each opdrachten as opdracht (opdracht)}
              <option value={opdracht}>{opdracht}</option>
            {/each}
          </select>
          <p class="meta">{t("mol.paneel.molpost.opdrachtUitleg")}</p>
        </div>
        {#if vragen.length === 0}
          <p class="meta">{t("mol.paneel.molpost.leeg")}</p>
        {:else}
          <ul class="vraaglijst">
            {#each vragen as vraag (vraag.id)}
              <li class="vraag">
                <p class="meta">
                  {t("mol.paneel.molpost.van", { naam: vraag.van })}
                </p>
                <p class="vraagtekst">{vraag.tekst}</p>
                {#if vraag.antwoord}
                  <p class="antwoord">
                    <strong>{t("mol.paneel.molpost.beantwoord")}</strong>
                    {vraag.antwoord.tekst}
                  </p>
                {:else}
                  <label for={`antwoord-${vraag.id}`}>
                    {t("mol.paneel.molpost.antwoord")}
                  </label>
                  <textarea
                    id={`antwoord-${vraag.id}`}
                    rows="2"
                    maxlength="1000"
                    value={antwoorden[vraag.id] ?? ""}
                    oninput={(event) =>
                      (antwoorden = {
                        ...antwoorden,
                        [vraag.id]: event.currentTarget.value,
                      })}
                  ></textarea>
                  <div class="acties">
                    <button
                      class="knop knop--primair"
                      type="button"
                      disabled={!(antwoorden[vraag.id] ?? "").trim()}
                      onclick={() => bevestigAntwoord(vraag.id)}
                    >
                      {t("mol.paneel.molpost.antwoordKnop")}
                    </button>
                  </div>
                {/if}
                <div class="acties">
                  <button
                    class="knop knop--gevaar"
                    type="button"
                    onclick={() => onVraagVerwijderen(vraag.id)}
                  >
                    {t("mol.paneel.molpost.verwijder")}
                  </button>
                </div>
              </li>
            {/each}
          </ul>
        {/if}
      </section>
    {/if}

    {#if definitie.hints}
      <MolPaneelHints
        {definitie}
        {mol}
        {spelers}
        {onHintVrij}
        {onHintOverslaan}
      />
    {/if}

    {#if definitie.geheimen.length > 0}
      <section class="kaart" aria-labelledby="mol-geheim-kop">
        <span class="meta">{t("mol.meta")}</span>
        <h3 id="mol-geheim-kop">{t("mol.paneel.geheimen.titel")}</h3>
        <p>{t("mol.paneel.geheimen.uitleg")}</p>
        <ul class="geheimlijst">
          {#each definitie.geheimen as geheim (geheim.id)}
            {@const stand = mol.state.geheimStanden[geheim.id]}
            <li class="geheim">
              <p class="vraagtekst">{geheim.naam}</p>
              <p class="meta">
                {t("mol.paneel.geheimen.voor")}: {geheim.voor || "?"}
              </p>
              <p class="vraagtekst">{geheim.tekst}</p>
              {#if geheim.beloning}
                <p class="meta">
                  {t("mol.paneel.geheimen.beloning")}: {geheim.beloning}
                </p>
              {/if}
              {#if geheim.straf}
                <p class="meta">
                  {t("mol.paneel.geheimen.straf")}: {geheim.straf}
                </p>
              {/if}
              <p class="hintstatus">
                {stand && stand.onthuldOp !== null
                  ? geheimStatusTekst(stand.status)
                  : t("mol.paneel.geheimen.nogniet")}
              </p>
              {#if stand?.gemeld}
                <p class="meta">{t("mol.paneel.geheimen.gemeld")}</p>
              {/if}
              <div class="acties">
                {#if stand && stand.onthuldOp === null}
                  <button
                    class="knop knop--primair"
                    type="button"
                    onclick={() => onGeheimOnthul(geheim.id)}
                  >
                    {t("mol.paneel.geheimen.stuur")}
                  </button>
                {:else if stand}
                  <button
                    class="knop"
                    type="button"
                    onclick={() => onGeheimStatus(geheim.id, "geslaagd")}
                  >
                    {t("mol.paneel.geheimen.geslaagd")}
                  </button>
                  <button
                    class="knop knop--gevaar"
                    type="button"
                    onclick={() => onGeheimStatus(geheim.id, "mislukt")}
                  >
                    {t("mol.paneel.geheimen.mislukt")}
                  </button>
                {/if}
              </div>
            </li>
          {/each}
        </ul>
      </section>
    {/if}

    {#if definitie.hulpmiddelen}
      <section class="kaart" aria-labelledby="mol-joker-kop">
        <span class="meta">{t("mol.meta")}</span>
        <h3 id="mol-joker-kop">{t("mol.paneel.jokers.titel")}</h3>
        <p>{t("mol.paneel.jokers.uitleg")}</p>
        <label for="mol-reden">{t("mol.paneel.jokers.reden")}</label>
        <input
          id="mol-reden"
          type="text"
          maxlength="120"
          bind:value={reden}
          placeholder={t("mol.paneel.jokers.handmatig")}
        />
        <SpelersLijst
          label={t("mol.paneel.jokers.titel")}
          spelers={spelers.map((speler) => {
            const teller = tellerVoor(speler);
            return {
              naam: speler,
              klasse: "joker-rij",
              detail: t("mol.paneel.jokers.teller", {
                jokers: teller.jokers,
                vrijstellingen: teller.vrijstellingen,
              }),
            };
          })}
          actie={jokerActie}
        />
        <div class="acties">
          <button class="knop" type="button" onclick={() => onPrint("joker")}>
            {t("mol.paneel.jokers.printJoker")}
          </button>
          <button
            class="knop"
            type="button"
            onclick={() => onPrint("vrijstelling")}
          >
            {t("mol.paneel.jokers.printVrijstelling")}
          </button>
        </div>
        <p class="meta">{t("mol.paneel.jokers.printUitleg")}</p>
      </section>
    {/if}

    <section class="kaart" aria-labelledby="mol-export-kop">
      <h3 id="mol-export-kop">{t("mol.paneel.export.metGeheimen")}</h3>
      <p>{t("mol.paneel.export.uitleg")}</p>
      <div class="acties">
        <button class="knop" type="button" onclick={onExportGeheimen}>
          {t("mol.paneel.export.metGeheimen")}
        </button>
      </div>
      {#if bevestigStop}
        <p class="waarschuwing" role="alert">{t("mol.paneel.stopVraag")}</p>
        <div class="acties">
          <button
            class="knop knop--gevaar"
            type="button"
            onclick={() => {
              bevestigStop = false;
              onStop();
            }}
          >
            {t("mol.paneel.stop")}
          </button>
          <button
            class="knop"
            type="button"
            onclick={() => (bevestigStop = false)}
          >
            {t("trust.annuleer")}
          </button>
        </div>
      {:else}
        <div class="acties">
          <button
            class="knop knop--gevaar"
            type="button"
            onclick={() => (bevestigStop = true)}
          >
            {t("mol.paneel.stop")}
          </button>
        </div>
      {/if}
    </section>
  {/if}
</Paneel>
