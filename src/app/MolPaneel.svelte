<script lang="ts">
  import { t } from "../core/i18n";
  import {
    hintBetaling,
    molTeller,
    type MolDefinitie,
    type MolGeheimStatus,
    type MolHint,
    type MolSessie,
    type MolTellerSoort,
  } from "../core/mol";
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
  let betalers = $state<Record<string, string>>({});
  let reden = $state("");
  let bevestigStop = $state(false);

  const definitie = $derived(
    mol ? definities.find((item) => item.toolId === mol.toolId) : undefined,
  );
  const vragen = $derived(
    mol ? [...mol.state.vragen].reverse() : [],
  );

  function hintStatus(hint: MolHint): string {
    const stand = mol?.state.hintStanden[hint.id];
    if (!stand) return "";
    if (stand.vrijgegevenOp !== null) return t("mol.paneel.hints.vrij");
    if (stand.overgeslagen) return t("mol.paneel.hints.overgeslagen");
    return hint.onthul === "automatisch"
      ? t("mol.paneel.hints.automatisch")
      : t("mol.paneel.hints.handmatig");
  }

  function hintMagVrij(hint: MolHint): boolean {
    const stand = mol?.state.hintStanden[hint.id];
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
</script>

<section class="mol-paneel" aria-labelledby="mol-paneel-kop">
  <span class="meta">{t("mol.meta")}</span>
  <h2 id="mol-paneel-kop">{t("mol.paneel.titel")}</h2>
  <p class="tool-intro">{t("mol.paneel.legUit", { naam: "de mol" })}</p>

  {#if definities.length === 0}
    <section class="kaart" aria-labelledby="mol-leeg-kop">
      <h3 id="mol-leeg-kop">{t("mol.paneel.titel")}</h3>
      <p>{t("mol.paneel.leeg")}</p>
    </section>
  {:else if !mol || !definitie}
    <div class="startlijst">
      {#each definities as item (item.toolId)}
        <section class="kaart" aria-labelledby={`mol-start-${item.toolId}`}>
          <span class="meta">{t("mol.meta")}</span>
          <h3 id={`mol-start-${item.toolId}`}>{item.naam}</h3>
          <p>
            {t("mol.paneel.legUit", { naam: item.naam })}
          </p>
          <dl class="gegevens">
            <div>
              <dt>{t("mol.view.rolcheck")}</dt>
              <dd>{item.rolcheck ? t("mol.view.aan") : t("mol.view.uit")}</dd>
            </div>
            <div>
              <dt>{t("mol.view.molpost")}</dt>
              <dd>{item.molpost ? t("mol.view.aan") : t("mol.view.uit")}</dd>
            </div>
            <div>
              <dt>{t("mol.view.hints")}</dt>
              <dd>{item.hints ? t("mol.view.aan") : t("mol.view.uit")}</dd>
            </div>
            <div>
              <dt>{t("mol.view.codes")}</dt>
              <dd>{item.codes}</dd>
            </div>
          </dl>
          {#if item.problemen.length > 0}
            <ul class="problemen">
              {#each item.problemen as probleem}
                <li>{probleem}</li>
              {/each}
            </ul>
          {/if}
          <div class="acties">
            <button
              class="knop knop--primair"
              type="button"
              onclick={() => onStart(item.toolId)}
            >
              {t("mol.paneel.start")}
            </button>
          </div>
        </section>
      {/each}
    </div>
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
        <ul class="codes">
          {#each spelers as speler (speler)}
            {@const codes = mol.state.codes.filter(
              (item) => item.speler === speler,
            )}
            <li class="code-rij">
              <span class="naam">{speler}</span>
              {#if codesZichtbaar}
                {#each codes as code (code.code)}
                  <code class="code">{code.code}</code>
                {:else}
                  <code class="code">------</code>
                {/each}
              {:else}
                <span class="code verborgen" aria-hidden="true">••••••</span>
              {/if}
              <button
                class="knop"
                type="button"
                onclick={() => onRolBestand(speler)}
              >
                {t("mol.paneel.rolcheck.bestand")}
              </button>
            </li>
          {/each}
        </ul>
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
                    class="knop gevaar"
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
                    naam: isIedereen(hint.voor)
                      ? "Iedereen"
                      : hint.voor,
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
                      naam: String(
                        mol.state.hintStanden[hint.id]?.betaler ?? "",
                      ),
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
                    class="knop gevaar"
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
        <ul class="jokerlijst">
          {#each spelers as speler (speler)}
            {@const teller = molTeller(mol.state, speler)}
            <li class="joker-rij">
              <span class="naam">{speler}</span>
              <span class="teller">
                {t("mol.paneel.jokers.teller", {
                  jokers: teller.jokers,
                  vrijstellingen: teller.vrijstellingen,
                })}
              </span>
              <span class="joker-acties">
                <button
                  class="knop klein"
                  type="button"
                  aria-label={`${speler}: ${t("mol.paneel.jokers.joker")} ${t("mol.paneel.jokers.plus")}`}
                  onclick={() => voegToe(speler, "joker", 1)}
                >
                  + {t("mol.paneel.jokers.joker")}
                </button>
                <button
                  class="knop klein"
                  type="button"
                  disabled={teller.jokers === 0}
                  aria-label={`${speler}: ${t("mol.paneel.jokers.joker")} ${t("mol.paneel.jokers.min")}`}
                  onclick={() => voegToe(speler, "joker", -1)}
                >
                  − {t("mol.paneel.jokers.joker")}
                </button>
                <button
                  class="knop klein"
                  type="button"
                  aria-label={`${speler}: ${t("mol.paneel.jokers.vrijstelling")} ${t("mol.paneel.jokers.plus")}`}
                  onclick={() => voegToe(speler, "vrijstelling", 1)}
                >
                  + {t("mol.paneel.jokers.vrijstelling")}
                </button>
                <button
                  class="knop klein"
                  type="button"
                  disabled={teller.vrijstellingen === 0}
                  aria-label={`${speler}: ${t("mol.paneel.jokers.vrijstelling")} ${t("mol.paneel.jokers.min")}`}
                  onclick={() => voegToe(speler, "vrijstelling", -1)}
                >
                  − {t("mol.paneel.jokers.vrijstelling")}
                </button>
              </span>
            </li>
          {/each}
        </ul>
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
            class="knop gevaar"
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
            class="knop gevaar"
            type="button"
            onclick={() => (bevestigStop = true)}
          >
            {t("mol.paneel.stop")}
          </button>
        </div>
      {/if}
    </section>
  {/if}
</section>

<style>
  .mol-paneel {
    display: grid;
    gap: 1.75rem;
    min-inline-size: 0;
    padding-block: 1.75rem;
  }

  h2 {
    margin: 0;
    font-size: clamp(1.6rem, 4vw, 2.1rem);
  }

  h3 {
    margin: 0;
    font-size: 1.3rem;
  }

  .startlijst,
  .vraaglijst,
  .hintlijst,
  .geheimlijst,
  .jokerlijst,
  .codes {
    display: grid;
    gap: 0.9rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .statusregel {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .chip {
    padding: 0.35rem 0.65rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 999px;
    background: var(--thema-paneel-2);
    font-size: 0.85rem;
    overflow-wrap: anywhere;
  }

  .chip.is-warn {
    border-color: var(--thema-waarschuwing);
    color: var(--thema-waarschuwing);
  }

  .gegevens {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr));
    gap: 0.6rem;
    margin: 0;
  }

  .gegevens div {
    padding: 0.6rem 0.75rem;
    border-radius: 0.5rem;
    background: var(--thema-paneel-2);
  }

  .gegevens dt {
    font-size: 0.8rem;
    color: var(--thema-tekst-zwak);
  }

  .gegevens dd {
    margin: 0.2rem 0 0;
    font-weight: 700;
  }

  .problemen {
    margin: 0;
    padding-left: 1.1rem;
    color: var(--thema-waarschuwing);
  }

  .code-rij,
  .joker-rij {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.6rem;
    padding: 0.7rem 0.85rem;
    border-radius: 0.5rem;
    background: var(--thema-paneel-2);
    min-inline-size: 0;
  }

  .code-rij .naam,
  .joker-rij .naam {
    font-weight: 700;
    overflow-wrap: anywhere;
  }

  .code {
    font-family: var(--thema-font-cijfers);
    font-size: 1.15rem;
    letter-spacing: 0.16em;
    padding: 0.25rem 0.45rem;
    border-radius: 0.35rem;
    background: var(--thema-achtergrond);
    overflow-wrap: anywhere;
  }

  .code.verborgen {
    letter-spacing: 0.2em;
    color: var(--thema-tekst-zwak);
  }

  .vraag,
  .hint,
  .geheim {
    display: grid;
    gap: 0.5rem;
    padding: 0.9rem 1rem;
    border-radius: 0.6rem;
    background: var(--thema-paneel-2);
    border-left: 3px solid var(--thema-accent);
    min-inline-size: 0;
  }

  .vraag p,
  .hint p,
  .geheim p {
    margin: 0;
    overflow-wrap: anywhere;
  }

  .vraagtekst {
    font-weight: 600;
  }

  .antwoord {
    padding-left: 0.75rem;
    border-left: 3px solid var(--thema-accent);
  }

  .hintstatus {
    font-weight: 700;
  }

  label {
    font-weight: 600;
  }

  textarea,
  input,
  select {
    inline-size: 100%;
    min-inline-size: 0;
    padding: 0.6rem 0.7rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-paneel-2);
    color: var(--thema-tekst);
    font: inherit;
  }

  .joker-rij .teller {
    overflow-wrap: anywhere;
  }

  .joker-acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .knop.klein {
    min-height: 2.75rem;
    padding: 0.35rem 0.55rem;
    font-size: 0.85rem;
  }

  .gevaar {
    border-color: var(--thema-waarschuwing);
    color: var(--thema-waarschuwing);
  }

  .waarschuwing {
    margin: 0;
    color: var(--thema-waarschuwing);
  }
</style>
