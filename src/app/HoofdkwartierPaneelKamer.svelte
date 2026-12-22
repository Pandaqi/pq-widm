<script lang="ts">
  import { t } from "../core/i18n";
  import type {
    HoofdkwartierDefinitie,
    HoofdkwartierInstellingen,
    HoofdkwartierKanaalStand,
    HoofdkwartierSessie,
  } from "../core/hoofdkwartier";
  import HoofdkwartierPaneelKanaal from "./HoofdkwartierPaneelKanaal.svelte";
  import HoofdkwartierPaneelForm from "./HoofdkwartierPaneelForm.svelte";

  interface Props {
    definitie: HoofdkwartierDefinitie;
    sessie: HoofdkwartierSessie | null;
    open: boolean;
    verbonden: boolean;
    nu: number;
    opnameActief: string[];
    mededeling: Record<string, string>;
    gedempt: Record<string, boolean>;
    vergroot: string | null;
    chatInvoer: Record<string, string>;
    bewerken: string | null;
    bewaarMelding: Record<string, string>;
    nieuwKanaal: {
      naam: string;
      bron: string;
      camera: boolean;
      audio: boolean;
      chat: boolean;
      opnemen: boolean;
    };
    onStart: (toolId: string) => void;
    onStop: (toolId: string) => void;
    onSluit: (toolId: string) => void;
    onOpen: (toolId: string) => void;
    onWis: (toolId: string) => void;
    onExport: (toolId: string) => void;
    stuurMededeling: (toolId: string) => void;
    voegKanaalToe: (toolId: string) => void;
    registreerKaart: (
      node: HTMLElement,
      toolId: string,
    ) => { destroy: () => void };
    apparatenLimiet: (kanaal: HoofdkwartierKanaalStand) => number;
    rasterStijl: (sessie: HoofdkwartierSessie) => string;
    streamVoor: (toolId: string, apparaatId: string) => MediaStream | null;
    registreerBeeld: (sleutel: string, element: HTMLVideoElement | null) => void;
    downloadSnapshot: (toolId: string, sleutel: string, naam: string) => void;
    neemRasterOp: (
      toolId: string,
      kanaalId: string | null,
      sessie: HoofdkwartierSessie,
    ) => void;
    neemOpname: (
      toolId: string,
      kanaalId: string,
      apparaatId: string,
      naam: string,
    ) => void;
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
    onKanaalNotitie: (
      toolId: string,
      kanaalId: string,
      notitie: string,
    ) => void;
    onApparaatStatus: (
      toolId: string,
      apparaatId: string,
      status: string,
    ) => void;
    onApparaatKanaal: (
      toolId: string,
      apparaatId: string,
      kanaalId: string,
    ) => void;
    onKanaalToevoegen: (
      toolId: string,
      invoer: import("../core/hoofdkwartier").HoofdkwartierKanaalToevoer,
    ) => void;
    onInstellingen: (
      toolId: string,
      wijziging: Partial<HoofdkwartierInstellingen>,
    ) => void;
    onOpnameVerwijderen: (toolId: string, opnameId: string) => void;
    onVerwijderBericht: (toolId: string, berichtId: string) => void;
  }

  let {
    definitie,
    sessie,
    open,
    verbonden,
    nu,
    opnameActief = $bindable(),
    mededeling = $bindable(),
    gedempt = $bindable(),
    vergroot = $bindable(),
    chatInvoer = $bindable(),
    bewerken = $bindable(),
    bewaarMelding = $bindable(),
    nieuwKanaal = $bindable(),
    onStart,
    onStop,
    onSluit,
    onOpen,
    onWis,
    onExport,
    stuurMededeling,
    voegKanaalToe,
    registreerKaart,
    apparatenLimiet,
    rasterStijl,
    streamVoor,
    registreerBeeld,
    downloadSnapshot,
    neemRasterOp,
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
    onKanaalToevoegen,
    onInstellingen,
    onOpnameVerwijderen,
    onVerwijderBericht,
  }: Props = $props();
</script>

        <article class="hq-kamer" class:is-dicht={sessie && !open}>
          <header class="hq-kop">
            <div>
              <span class="meta">{t("hoofdkwartier.paneel.titel")}</span>
              <h3>{definitie.naam}</h3>
              <p class="hq-sub">
                {(sessie?.state.volgorde.length ?? definitie.kanalen.length)} kanalen ·
                {definitie.kwaliteit} ·
                {definitie.video ? t("hoofdkwartier.view.video") : t("hoofdkwartier.view.audio")}
              </p>
            </div>
            <div class="hq-kop-acties">
              {#if !sessie}
                <button
                  class="knop knop--primair"
                  type="button"
                  disabled={!verbonden}
                  onclick={() => onStart(definitie.toolId)}
                >
                  {t("hoofdkwartier.paneel.start")}
                </button>
              {:else}
                <span class="chip" class:is-dicht={!open}>
                  {open
                    ? t("hoofdkwartier.paneel.kamerOpen")
                    : t("hoofdkwartier.paneel.kamerDicht")}
                </span>
                {#if open}
                  <button class="knop" type="button" onclick={() => onSluit(definitie.toolId)}>
                    {t("hoofdkwartier.paneel.sluit")}
                  </button>
                {:else}
                  <button class="knop" type="button" onclick={() => onOpen(definitie.toolId)}>
                    {t("hoofdkwartier.paneel.open")}
                  </button>
                {/if}
                <button class="knop" type="button" onclick={() => onStop(definitie.toolId)}>
                  {t("hoofdkwartier.paneel.stop")}
                </button>
              {/if}
            </div>
          </header>

          {#if definitie.problemen.length > 0}
            <p class="waarschuwing">{definitie.problemen[0]}</p>
          {/if}

          {#if !sessie}
            <p class="hq-uitleg">
              {t("hoofdkwartier.paneel.legUit", { naam: definitie.naam })}
            </p>
            {#if !verbonden}
              <p class="meta">{t("hoofdkwartier.paneel.nodig")}</p>
            {/if}
          {:else}
            <div class="hq-acties">
              <button class="knop" type="button" onclick={() => onExport(definitie.toolId)}>
                {t("hoofdkwartier.paneel.export")}
              </button>
              {#if sessie.state.instellingen.raster && sessie.state.instellingen.opslag}
                <button
                  class="knop"
                  type="button"
                  disabled={!sessie.state.instellingen.opnemen || opnameActief.includes(`${definitie.toolId}:raster`)}
                  onclick={() => neemRasterOp(definitie.toolId, null, sessie)}
                >
                  {opnameActief.includes(`${definitie.toolId}:raster`)
                    ? t("hoofdkwartier.paneel.stopOpname")
                    : t("hoofdkwartier.paneel.neemRasterOp")}
                </button>
              {/if}
              <button
                class="knop knop--gevaar"
                type="button"
                onclick={() => {
                  if (confirm(t("hoofdkwartier.paneel.wisVraag"))) {
                    onWis(definitie.toolId);
                  }
                }}
              >
                {t("hoofdkwartier.paneel.wis")}
              </button>
            </div>

            <div class="hq-mededeling">
              <label for={`hq-mededeling-${definitie.toolId}`}>
                {t("hoofdkwartier.paneel.mededeling")}
              </label>
              <div class="hq-invoer-rij">
                <input
                  id={`hq-mededeling-${definitie.toolId}`}
                  type="text"
                  bind:value={mededeling[definitie.toolId]}
                  placeholder={t("hoofdkwartier.paneel.mededelingPlaceholder")}
                  onkeydown={(event) => {
                    if (event.key === "Enter") stuurMededeling(definitie.toolId);
                  }}
                />
                <button
                  class="knop"
                  type="button"
                  onclick={() => stuurMededeling(definitie.toolId)}
                >
                  {t("hoofdkwartier.paneel.stuur")}
                </button>
              </div>
            </div>

            <div class="hq-kanalen" use:registreerKaart={definitie.toolId}>
              {#each sessie.state.volgorde as kanaalId (kanaalId)}
                {@const kanaal = sessie.state.kanalen[kanaalId]}
                {#if kanaal}
                  {@const apparaten = Object.values(sessie.state.apparaten).filter(
                    (item) => item.kanaalId === kanaal.id,
                  )}
                  <HoofdkwartierPaneelKanaal
                    {definitie}
                    {sessie}
                    {kanaal}
                    {apparaten}
                    {nu}
                    bind:gedempt
                    bind:vergroot
                    bind:opnameActief
                    bind:chatInvoer
                    bind:bewerken
                    bind:bewaarMelding
                    {apparatenLimiet}
                    {rasterStijl}
                    {streamVoor}
                    {registreerBeeld}
                    {downloadSnapshot}
                    {neemOpname}
                    {kanaalInstellen}
                    {verplaats}
                    {stuurChat}
                    {notitieBewaren}
                    {veilig}
                    {tijd}
                    {meld}
                    {onKanaalWijzigen}
                    {onKanaalVerwijderen}
                    {onKanaalStatus}
                    {onKanaalNotitie}
                    {onApparaatStatus}
                    {onApparaatKanaal}
                    {onOpnameVerwijderen}
                    {onVerwijderBericht}
                  />
                {/if}
              {/each}
            </div>

            <details class="hq-nieuw">
              <summary>{t("hoofdkwartier.paneel.kanaalToevoegen")}</summary>
              <form
                class="hq-kanaal-form"
                onsubmit={(event) => {
                  event.preventDefault();
                  voegKanaalToe(definitie.toolId);
                }}
              >
                <label>
                  {t("hoofdkwartier.paneel.kanaalNaam")}
                  <input type="text" bind:value={nieuwKanaal.naam} required />
                </label>
                <label>
                  {t("hoofdkwartier.paneel.kanaalBron")}
                  <select bind:value={nieuwKanaal.bron}>
                    <option value="camera">{t("media.hq.camera")}</option>
                    <option value="scherm">{t("media.hq.scherm")}</option>
                    <option value="beide">{t("media.hq.beide")}</option>
                  </select>
                </label>
                <label class="hq-vink">
                  <input type="checkbox" bind:checked={nieuwKanaal.camera} />
                  {t("hoofdkwartier.view.video")}
                </label>
                <label class="hq-vink">
                  <input type="checkbox" bind:checked={nieuwKanaal.audio} />
                  {t("hoofdkwartier.view.audio")}
                </label>
                <label class="hq-vink">
                  <input type="checkbox" bind:checked={nieuwKanaal.chat} />
                  {t("hoofdkwartier.paneel.chat")}
                </label>
                <label class="hq-vink">
                  <input type="checkbox" bind:checked={nieuwKanaal.opnemen} />
                  {t("hoofdkwartier.view.opnemen")}
                </label>
                <button class="knop knop--primair" type="submit">
                  {t("hoofdkwartier.paneel.toevoegen")}
                </button>
              </form>
            </details>

            <HoofdkwartierPaneelForm
              {definitie}
              {sessie}
              {onInstellingen}
            />

            {#if sessie.state.opnames.length > 0}
              <div class="hq-opnames">
                <span class="hq-label">{t("hoofdkwartier.paneel.opnames")}</span>
                {#each sessie.state.opnames.slice().reverse() as opname (opname.id)}
                  <div class="hq-opname">
                    <div>
                      <strong>{opname.bestandsnaam || opname.id}</strong>
                      <span class="meta">
                        {opname.kanaalId
                          ? (sessie.state.kanalen[opname.kanaalId]?.naam ?? opname.kanaalId)
                          : "raster"}
                        · {(opname.duurMs / 1000).toFixed(1)}s ·
                        {Math.round(opname.bytes / 1024)} kB
                      </span>
                    </div>
                    <div class="hq-opname-acties">
                      <button
                        class="knop knop--klein knop--gevaar"
                        type="button"
                        onclick={() =>
                          onOpnameVerwijderen(definitie.toolId, opname.id)}
                      >
                        {t("hoofdkwartier.paneel.verwijderOpname")}
                      </button>
                    </div>
                  </div>
                {/each}
              </div>
            {/if}
          {/if}

          {#if bewaarMelding[definitie.toolId]}
            <p class="goed" role="status">{bewaarMelding[definitie.toolId]}</p>
          {/if}
        </article>
