<script lang="ts">
  import { t } from "../core/i18n";
  import type {
    HoofdkwartierApparaat,
    HoofdkwartierDefinitie,
    HoofdkwartierKanaalStand,
    HoofdkwartierSessie,
  } from "../core/hoofdkwartier";
  import HoofdkwartierBeeld from "./HoofdkwartierBeeld.svelte";
  import { afzenderNaam } from "./afzender";
  interface Props {
    definitie: HoofdkwartierDefinitie;
    sessie: HoofdkwartierSessie;
    kanaal: HoofdkwartierKanaalStand;
    apparaten: HoofdkwartierApparaat[];
    nu: number;
    gedempt: Record<string, boolean>;
    vergroot: string | null;
    opnameActief: string[];
    chatInvoer: Record<string, string>;
    bewerken: string | null;
    bewaarMelding: Record<string, string>;
    apparatenLimiet: (kanaal: HoofdkwartierKanaalStand) => number;
    rasterStijl: (sessie: HoofdkwartierSessie) => string;
    streamVoor: (toolId: string, apparaatId: string) => MediaStream | null;
    registreerBeeld: (sleutel: string, element: HTMLVideoElement | null) => void;
    downloadSnapshot: (toolId: string, sleutel: string, naam: string) => void;
    neemOpname: (toolId: string, kanaalId: string, apparaatId: string, naam: string) => void;
    kanaalInstellen: (
      toolId: string,
      kanaal: HoofdkwartierKanaalStand,
      wijziging: Partial<Omit<HoofdkwartierKanaalStand, "id">>,
    ) => void;
    verplaats: (
      toolId: string,
      volgorde: string[],
      id: string,
      richting: -1 | 1,
    ) => void;
    stuurChat: (toolId: string, kanaalId: string) => void;
    notitieBewaren: (toolId: string, kanaalId: string, waarde: string) => void;
    veilig: (naam: string) => string;
    tijd: (waarde: number) => string;
    meld: (toolId: string, tekst: string) => void;
    onKanaalWijzigen: (
      toolId: string,
      kanaalId: string,
      wijziging: Partial<Omit<HoofdkwartierKanaalStand, "id">>,
    ) => void;
    onKanaalVerwijderen: (toolId: string, kanaalId: string) => void;
    onKanaalStatus: (toolId: string, kanaalId: string, status: string) => void;
    onKanaalNotitie: (toolId: string, kanaalId: string, notitie: string) => void;
    onApparaatStatus: (toolId: string, apparaatId: string, status: string) => void;
    onApparaatKanaal: (toolId: string, apparaatId: string, kanaalId: string) => void;
    onOpnameVerwijderen: (toolId: string, opnameId: string) => void;
    onVerwijderBericht: (toolId: string, berichtId: string) => void;
  }
  let {
    definitie,
    sessie,
    kanaal,
    apparaten,
    nu,
    gedempt = $bindable(),
    vergroot = $bindable(),
    opnameActief = $bindable(),
    chatInvoer = $bindable(),
    bewerken = $bindable(),
    bewaarMelding = $bindable(),
    apparatenLimiet,
    rasterStijl,
    streamVoor,
    registreerBeeld,
    downloadSnapshot,
    neemOpname,
    kanaalInstellen,
    verplaats,
    stuurChat,
    notitieBewaren,
    veilig,
    tijd,
    meld,
    onKanaalWijzigen,
    onKanaalVerwijderen,
    onKanaalStatus,
    onKanaalNotitie,
    onApparaatStatus,
    onApparaatKanaal,
    onOpnameVerwijderen,
    onVerwijderBericht,
  }: Props = $props();
</script>
                  <section
                    class="hq-kanaal"
                    style={`--kanaal-kleur:${kanaal.kleur}`}
                    aria-labelledby={`hq-${definitie.toolId}-${kanaal.id}`}
                  >
                    <header class="hq-kanaal-kop">
                      <div class="hq-kanaal-titel">
                        <span class="stip"></span>
                        <h4 id={`hq-${definitie.toolId}-${kanaal.id}`}>{kanaal.naam}</h4>
                      </div>
                      <span class="meta">
                        {apparaten.length}
                        {apparatenLimiet(kanaal) > 0
                          ? ` / ${apparatenLimiet(kanaal)}`
                          : ""}
                        {t("hoofdkwartier.paneel.apparaten")}
                      </span>
                    </header>
                    {#if kanaal.notitie}
                      <p class="hq-notitie">{kanaal.notitie}</p>
                    {/if}
                    <div class="hq-tegels" style={rasterStijl(sessie)}>
                      {#each apparaten as apparaat (apparaat.apparaatId)}
                        {@const sleutel = `${definitie.toolId}:${apparaat.apparaatId}`}
                        {@const stream = streamVoor(definitie.toolId, apparaat.apparaatId)}
                        <div class="hq-tegel" class:is-groot={vergroot === sleutel}>
                          <div class="hq-beeldvak">
                            {#if stream}
                              <HoofdkwartierBeeld
                                {stream}
                                audio={!gedempt[sleutel]}
                                label={`${kanaal.naam}: ${apparaat.naam}`}
                                element={(el) => registreerBeeld(sleutel, el)}
                              />
                            {:else}
                              <p class="hq-wacht">
                                {t("hoofdkwartier.paneel.wachtOpBeeld")}
                              </p>
                            {/if}
                            {#if sessie.state.instellingen.toonLabels}
                              <span class="hq-naam">
                                {apparaat.naam}
                                {#if apparaat.bron === "scherm"}
                                  {t("media.hq.schermLabel")}
                                {/if}
                              </span>
                            {/if}
                            {#if sessie.state.instellingen.toonKlok}
                              <span class="hq-tijd">{tijd(nu)}</span>
                            {/if}
                            {#if opnameActief.includes(sleutel) && sessie.state.instellingen.indicator}
                              <span class="hq-rec">{t("hoofdkwartier.paneel.reclame")}</span>
                            {/if}
                          </div>
                          <div class="hq-tegel-acties">
                            <select
                              class="knop knop--klein"
                              value={apparaat.kanaalId}
                              aria-label={t("hoofdkwartier.paneel.kanaal")}
                              onchange={(event) =>
                                onApparaatKanaal(
                                  definitie.toolId,
                                  apparaat.apparaatId,
                                  (event.currentTarget as HTMLSelectElement).value,
                                )}
                            >
                              {#each sessie.state.volgorde as id (id)}
                                {@const optie = sessie.state.kanalen[id]}
                                {#if optie}
                                  <option value={optie.id}>{optie.naam}</option>
                                {/if}
                              {/each}
                            </select>
                            <button
                              class="knop knop--klein"
                              type="button"
                              onclick={() =>
                                (gedempt = { ...gedempt, [sleutel]: !gedempt[sleutel] })}
                            >
                              {gedempt[sleutel] ? t("hoofdkwartier.speler.audioAan") : t("hoofdkwartier.speler.audioUit")}
                            </button>
                            <button
                              class="knop knop--klein"
                              type="button"
                              onclick={() => downloadSnapshot(definitie.toolId, sleutel, apparaat.naam)}
                            >
                              {t("hoofdkwartier.paneel.snapshot")}
                            </button>
                            {#if sessie.state.instellingen.opnemen && kanaal.opnemen && sessie.state.instellingen.opslag}
                              <button
                                class="knop knop--klein"
                                class:knop--gevaar={opnameActief.includes(sleutel)}
                                type="button"
                                onclick={() =>
                                  neemOpname(
                                    definitie.toolId,
                                    kanaal.id,
                                    apparaat.apparaatId,
                                    apparaat.naam,
                                  )}
                              >
                                {opnameActief.includes(sleutel)
                                  ? t("hoofdkwartier.paneel.stopOpname")
                                  : t("hoofdkwartier.paneel.neemOp")}
                              </button>
                            {/if}
                            <button
                              class="knop knop--klein"
                              type="button"
                              onclick={() => (vergroot = vergroot === sleutel ? null : sleutel)}
                            >
                              {vergroot === sleutel
                                ? t("hoofdkwartier.paneel.verklein")
                                : t("hoofdkwartier.paneel.vergroot")}
                            </button>
                          </div>
                          {#if kanaal.statussen.length > 0 && sessie.state.instellingen.toonStatus}
                            <div class="hq-statussen">
                              {#each kanaal.statussen as status (status)}
                                <button
                                  class="hq-status"
                                  class:is-aktief={apparaat.status === status}
                                  type="button"
                                  onclick={() =>
                                    onApparaatStatus(definitie.toolId, apparaat.apparaatId, status)}
                                >
                                  {status}
                                </button>
                              {/each}
                            </div>
                          {/if}
                        </div>
                      {:else}
                        <p class="meta">{t("hoofdkwartier.paneel.geenApparaten")}</p>
                      {/each}
                    </div>
                    <div class="hq-kanaal-acties">
                      <button
                        class="knop knop--klein"
                        type="button"
                        onclick={() => {
                          const sleutel = `${definitie.toolId}:${kanaal.id}`;
                          bewerken = bewerken === sleutel ? null : sleutel;
                        }}
                      >
                        {t("hoofdkwartier.paneel.instellingen")}
                      </button>
                      <button
                        class="knop knop--klein"
                        type="button"
                        disabled={sessie.state.volgorde.indexOf(kanaal.id) <= 0}
                        onclick={() =>
                          verplaats(
                            definitie.toolId,
                            sessie.state.volgorde,
                            kanaal.id,
                            -1,
                          )}
                      >
                        {t("hoofdkwartier.paneel.op")}
                      </button>
                      <button
                        class="knop knop--klein"
                        type="button"
                        disabled={sessie.state.volgorde.indexOf(kanaal.id) >= sessie.state.volgorde.length - 1}
                        onclick={() =>
                          verplaats(
                            definitie.toolId,
                            sessie.state.volgorde,
                            kanaal.id,
                            1,
                          )}
                      >
                        {t("hoofdkwartier.paneel.neer")}
                      </button>
                      <button
                        class="knop knop--klein knop--gevaar"
                        type="button"
                        onclick={() => {
                          if (
                            confirm(
                              t("hoofdkwartier.paneel.verwijderKanaalVraag", {
                                naam: kanaal.naam,
                              }),
                            )
                          ) {
                            onKanaalVerwijderen(definitie.toolId, kanaal.id);
                          }
                        }}
                      >
                        {t("hoofdkwartier.paneel.verwijderKanaal")}
                      </button>
                    </div>
                    {#if bewerken === `${definitie.toolId}:${kanaal.id}`}
                      <div class="hq-kanaal-form">
                        <label>
                          {t("hoofdkwartier.paneel.kanaalNaam")}
                          <input
                            type="text"
                            value={kanaal.naam}
                            onchange={(event) =>
                              kanaalInstellen(definitie.toolId, kanaal, {
                                naam: (event.currentTarget as HTMLInputElement).value,
                              })}
                          />
                        </label>
                        <label>
                          {t("hoofdkwartier.paneel.kanaalBron")}
                          <select
                            value={kanaal.bron}
                            onchange={(event) =>
                              kanaalInstellen(definitie.toolId, kanaal, {
                                bron: (event.currentTarget as HTMLSelectElement)
                                  .value as HoofdkwartierKanaalStand["bron"],
                              })}
                          >
                            <option value="camera">{t("media.hq.camera")}</option>
                            <option value="scherm">{t("media.hq.scherm")}</option>
                            <option value="beide">{t("media.hq.beide")}</option>
                          </select>
                        </label>
                        <label class="hq-vink">
                          <input
                            type="checkbox"
                            checked={kanaal.camera}
                            onchange={(event) =>
                              kanaalInstellen(definitie.toolId, kanaal, {
                                camera: (event.currentTarget as HTMLInputElement).checked,
                              })}
                          />
                          {t("hoofdkwartier.view.video")}
                        </label>
                        <label class="hq-vink">
                          <input
                            type="checkbox"
                            checked={kanaal.audio}
                            onchange={(event) =>
                              kanaalInstellen(definitie.toolId, kanaal, {
                                audio: (event.currentTarget as HTMLInputElement).checked,
                              })}
                          />
                          {t("hoofdkwartier.view.audio")}
                        </label>
                        <label class="hq-vink">
                          <input
                            type="checkbox"
                            checked={kanaal.chat}
                            onchange={(event) =>
                              kanaalInstellen(definitie.toolId, kanaal, {
                                chat: (event.currentTarget as HTMLInputElement).checked,
                              })}
                          />
                          {t("hoofdkwartier.paneel.chat")}
                        </label>
                        <label class="hq-vink">
                          <input
                            type="checkbox"
                            checked={kanaal.opnemen}
                            onchange={(event) =>
                              kanaalInstellen(definitie.toolId, kanaal, {
                                opnemen: (event.currentTarget as HTMLInputElement).checked,
                              })}
                          />
                          {t("hoofdkwartier.view.opnemen")}
                        </label>
                        <label>
                          {t("hoofdkwartier.paneel.apparaten")}
                          <input
                            type="number"
                            min="0"
                            value={kanaal.apparaten}
                            onchange={(event) =>
                              kanaalInstellen(definitie.toolId, kanaal, {
                                apparaten: Number(
                                  (event.currentTarget as HTMLInputElement).value,
                                ),
                              })}
                          />
                        </label>
                        <label>
                          {t("hoofdkwartier.paneel.kleur")}
                          <input
                            type="color"
                            value={kanaal.kleur}
                            onchange={(event) =>
                              kanaalInstellen(definitie.toolId, kanaal, {
                                kleur: (event.currentTarget as HTMLInputElement).value,
                              })}
                          />
                        </label>
                        <label>
                          {t("hoofdkwartier.paneel.kanaalSpelers")}
                          <input
                            type="text"
                            value={kanaal.spelers.join(", ")}
                            onchange={(event) =>
                              kanaalInstellen(definitie.toolId, kanaal, {
                                spelers: (event.currentTarget as HTMLInputElement).value
                                  .split(",")
                                  .map((item) => item.trim())
                                  .filter(Boolean),
                              })}
                          />
                        </label>
                        <label>
                          {t("hoofdkwartier.paneel.notitie")}
                          <input
                            type="text"
                            value={kanaal.notitie}
                            placeholder={t("hoofdkwartier.paneel.notitiePlaceholder")}
                            onchange={(event) =>
                              notitieBewaren(
                                definitie.toolId,
                                kanaal.id,
                                (event.currentTarget as HTMLInputElement).value,
                              )}
                          />
                        </label>
                        <label>
                          {t("media.hq.status")}
                          <input
                            type="text"
                            value={kanaal.statussen.join(" | ")}
                            onchange={(event) =>
                              kanaalInstellen(definitie.toolId, kanaal, {
                                statussen: (event.currentTarget as HTMLInputElement).value
                                  .split("|")
                                  .map((item) => item.trim())
                                  .filter(Boolean),
                              })}
                          />
                        </label>
                      </div>
                    {/if}
                    {#if kanaal.statussen.length > 0}
                      <div class="hq-kanaal-status">
                        <span class="hq-label">{t("media.hq.status")}</span>
                        <div class="hq-statussen">
                          {#each kanaal.statussen as status (status)}
                            <button
                              class="hq-status"
                              class:is-aktief={kanaal.status === status}
                              type="button"
                              onclick={() =>
                                onKanaalStatus(definitie.toolId, kanaal.id, status)}
                            >
                              {status}
                            </button>
                          {/each}
                        </div>
                      </div>
                    {/if}
                    {#if kanaal.chat && sessie.state.instellingen.chat}
                      <div class="hq-chat">
                        <span class="hq-label">{t("hoofdkwartier.paneel.chat")}</span>
                        <div class="hq-berichten">
                          {#each sessie.state.berichten.filter((item) => item.kanaalId === kanaal.id).slice(-6) as bericht (bericht.id)}
                            <p>
                              <span class="hq-van">{afzenderNaam(bericht.van, t("media.hq.systeem"))}</span>
                              {bericht.tekst}
                              <button
                                class="hq-weg"
                                type="button"
                                aria-label={t("hoofdkwartier.paneel.verwijderOpname")}
                                onclick={() =>
                                  onVerwijderBericht(definitie.toolId, bericht.id)}
                              >
                                ×
                              </button>
                            </p>
                          {:else}
                            <p class="meta">{t("hoofdkwartier.paneel.geenBerichten")}</p>
                          {/each}
                        </div>
                        <div class="hq-invoer-rij">
                          <input
                            type="text"
                            maxlength={sessie.state.instellingen.maxTekens > 0
                              ? sessie.state.instellingen.maxTekens
                              : undefined}
                            placeholder={t("hoofdkwartier.paneel.chatPlaceholder")}
                            bind:value={chatInvoer[`${definitie.toolId}:${kanaal.id}`]}
                            onkeydown={(event) => {
                              if (event.key === "Enter") stuurChat(definitie.toolId, kanaal.id);
                            }}
                          />
                          <button
                            class="knop knop--klein"
                            type="button"
                            onclick={() => stuurChat(definitie.toolId, kanaal.id)}
                          >
                            {t("hoofdkwartier.paneel.stuur")}
                          </button>
                        </div>
                      </div>
                    {/if}
                  </section>
