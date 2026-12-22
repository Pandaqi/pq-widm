<script lang="ts">
  import { t } from "../core/i18n";
  import {
    juryUitslag,
    maakBom,
    maakJury,
    maakKoffers,
    type SpellenState,
    type SpellenUitkomst,
  } from "../core/spellen";

  interface Props {
    tab: string;
    stand: SpellenState;
    spelers: string[];
    geld: (waarde: number) => string;
    penningmeester: string;
    bedrag: number;
    reden: string;
    speler: string;
    veilingSeconden: number;
    bod: number;
    kofferId: string;
    ruilDoel: string;
    bomId: string;
    dilemmaId: string;
    keuze: "A" | "B";
    juryDoel: string;
    pas: (uitkomst: SpellenUitkomst) => void;
    zet: (nieuw: SpellenState) => void;
    wisselPenningmeesterActie: () => void;
    voegPot: () => void;
    wissel: () => void;
    inzetten: () => void;
    nieuweVeiling: () => void;
    startKlok: (id: string) => void;
    stopKlok: (id: string) => void;
    kiesBod: (id: string) => void;
    sluit: (id: string) => void;
    kiesKofferNu: () => void;
    open: () => void;
    steel: () => void;
    ruilKoffer: () => void;
    bomStart: () => void;
    bomTik: () => void;
    bomStop: () => void;
    kiesDilemmaNu: () => void;
    stem: () => void;
  }

  let {
    tab,
    stand,
    spelers,
    geld,
    penningmeester = $bindable(),
    bedrag = $bindable(),
    reden = $bindable(),
    speler = $bindable(),
    veilingSeconden = $bindable(),
    bod = $bindable(),
    kofferId = $bindable(),
    ruilDoel = $bindable(),
    bomId = $bindable(),
    dilemmaId = $bindable(),
    keuze = $bindable(),
    juryDoel = $bindable(),
    pas,
    zet,
    wisselPenningmeesterActie,
    voegPot,
    wissel,
    inzetten,
    nieuweVeiling,
    startKlok,
    stopKlok,
    kiesBod,
    sluit,
    kiesKofferNu,
    open,
    steel,
    ruilKoffer,
    bomStart,
    bomTik,
    bomStop,
    kiesDilemmaNu,
    stem,
  }: Props = $props();
</script>

{#if tab === "geld"}
  <section class="vlak" aria-labelledby="kas-kop">
    <h2 id="kas-kop">{t("spel.spellen.kas.titel")}</h2>
    <div class="cijfers">
      <div><span>{t("spel.spellen.pot")}</span><strong>{geld(stand.pot)}</strong></div>
      <div><span>{t("spel.spellen.schulden")}</span><strong>{geld(
        Object.values(stand.bezit).reduce((som, item) => som + item.schuld, 0),
      )}</strong></div>
    </div>
    <div class="velden">
      <label>{t("spel.spellen.penningmeester")}
        <select bind:value={penningmeester}>
          {#each spelers as naam}<option>{naam}</option>{/each}
        </select>
      </label>
    </div>
    <p class="muted">
      {t("spel.spellen.huidige.penningmeester", {
        naam: stand.penningmeester || t("spel.spellen.niemand"),
      })}
    </p>
    <div class="chips">
      <button class="knop knop--primair" type="button" onclick={wisselPenningmeesterActie}>
        {t("spel.spellen.wissel.penningmeester")}
      </button>
    </div>
    <div class="velden">
      <label>{t("spel.spellen.bedrag")}
        <input type="number" min="1" step="1" bind:value={bedrag} />
      </label>
      <label>{t("spel.spellen.reden")}
        <input bind:value={reden} />
      </label>
      <label>{t("spel.spellen.speler")}
        <select bind:value={speler}>
          {#each spelers as naam}<option>{naam}</option>{/each}
        </select>
      </label>
    </div>
    <div class="chips">
      <button class="knop knop--primair" type="button" onclick={voegPot}>{t("spel.spellen.pot.bedrag")}</button>
      <button type="button" onclick={wissel}>{t("spel.spellen.kas.speler")}</button>
      <button type="button" onclick={inzetten}>{t("spel.spellen.inzet.vraag")}</button>
    </div>
  </section>

  <section class="vlak" aria-labelledby="mutaties-kop">
    <h2 id="mutaties-kop">{t("spel.spellen.mutaties.titel")}</h2>
    {#if stand.transacties.length}
      <ul class="mutaties">
        {#each stand.transacties.slice(-12).reverse() as regel}
          <li>
            <strong>{geld(regel.bedrag)}</strong>
            {regel.van} → {regel.naar} · {regel.reden}
          </li>
        {/each}
      </ul>
    {:else}
      <p class="muted">{t("spel.spellen.mutaties.leeg")}</p>
    {/if}
  </section>
{:else if tab === "veiling"}
  <section class="vlak" aria-labelledby="veiling-kop">
    <h2 id="veiling-kop">{t("spel.spellen.veiling.titel")}</h2>
    <button type="button" onclick={nieuweVeiling}>{t("spel.spellen.nieuwe.veiling")}</button>
    {#each stand.veilingen as veiling}
      <article class="speler-kaart">
        <h3>{veiling.naam} · {veiling.kavel}</h3>
        <p class="muted">
          {t("spel.spellen.startbod", {
            bedrag: geld(veiling.startbod),
            stap: geld(veiling.stap),
            status: veiling.status,
          })}
        </p>
        <p>
          {t("spel.spellen.hoogste", {
            bod: veiling.hoogste
              ? t("spel.spellen.bod.van", {
                  speler: veiling.hoogste.speler,
                  bedrag: geld(veiling.hoogste.bod),
                })
              : t("spel.spellen.nog.geen"),
          })}
        </p>
        <p class="muted">
          {t("spel.spellen.klok", { seconden: veiling.klok })}
          {veiling.loopt ? t("spel.spellen.loopt") : t("spel.spellen.stil")}
        </p>
        {#if veiling.status === "open"}
          <div class="velden">
            <label>{t("spel.spellen.seconden")}
              <input
                type="number"
                min="1"
                step="5"
                bind:value={veilingSeconden}
              />
            </label>
          </div>
          <div class="chips">
            <button
              class="knop knop--primair"
              type="button"
              onclick={() => startKlok(veiling.id)}
            >
              {t("spel.spellen.start.klok")}
            </button>
            <button
              class="knop knop--rustig"
              type="button"
              onclick={() => stopKlok(veiling.id)}
            >
              {t("spel.spellen.stop.klok")}
            </button>
          </div>
          <div class="velden">
            <label>{t("spel.spellen.speler")}
              <select bind:value={speler}>
                {#each spelers as naam}<option>{naam}</option>{/each}
              </select>
            </label>
            <label>{t("spel.spellen.bod")}
              <input type="number" min="0" step={veiling.stap} bind:value={bod} />
            </label>
          </div>
          <div class="chips">
            <button class="knop knop--primair" type="button" onclick={() => kiesBod(veiling.id)}>
              {t("spel.spellen.bod.uitbrengen")}
            </button>
            <button
              class="knop knop--rustig"
              type="button"
              onclick={() => sluit(veiling.id)}
            >
              {t("spel.spellen.sluit.veiling")}
            </button>
          </div>
        {/if}
      </article>
    {/each}
  </section>
{:else if tab === "koffers"}
  <section class="vlak" aria-labelledby="koffers-kop">
    <h2 id="koffers-kop">{t("spel.spellen.koffers.titel")}</h2>
    {#if !stand.koffers.length}
      <button
        type="button"
        onclick={() =>
          zet(
            maakKoffers(stand, [
              { naam: t("spel.spellen.koffer.naam", { nummer: 1 }), bedrag: 500 },
              { naam: t("spel.spellen.koffer.naam", { nummer: 2 }), bedrag: 1000 },
              { naam: t("spel.spellen.koffer.naam", { nummer: 3 }), bedrag: 1500 },
            ]),
          )}
      >{t("spel.spellen.drie.koffers")}</button>
    {/if}
    <div class="spelers">
      {#each stand.koffers as koffer}
        <article class="speler-kaart">
          <h3>{koffer.naam}</h3>
          <p class="muted">
            {t("spel.spellen.koffer.status", {
              bedrag: geld(koffer.bedrag),
              status: koffer.open ? t("spel.spellen.open") : t("spel.spellen.dicht"),
              gekozen: koffer.gekozenDoor ?? t("spel.spellen.niemand"),
            })}
          </p>
          <button type="button" onclick={() => (kofferId = koffer.id)}>
            {t("spel.spellen.kies.koffer")}
          </button>
        </article>
      {/each}
    </div>
    <div class="velden">
      <label>{t("spel.spellen.speler")}
        <select bind:value={speler}>
          {#each spelers as naam}<option>{naam}</option>{/each}
        </select>
      </label>
      <label>{t("spel.spellen.koffer")}
        <select bind:value={kofferId}>
          {#each stand.koffers as koffer}<option value={koffer.id}>{koffer.naam}</option>{/each}
        </select>
      </label>
    </div>
    <div class="velden">
      <label>{t("spel.spellen.ruil.met")}
        <select bind:value={ruilDoel}>
          {#each spelers as naam}<option>{naam}</option>{/each}
        </select>
      </label>
    </div>
    <div class="chips">
      <button class="knop knop--primair" type="button" onclick={kiesKofferNu}>{t("spel.spellen.kies")}</button>
      <button type="button" onclick={open}>{t("spel.spellen.open.knop")}</button>
      <button type="button" onclick={steel}>{t("spel.spellen.steel")}</button>
      <button type="button" onclick={ruilKoffer}>{t("spel.spellen.ruil.koffers")}</button>
    </div>
  </section>
{:else if tab === "bom"}
  <section class="vlak" aria-labelledby="bom-kop">
    <h2 id="bom-kop">{t("spel.spellen.bom.titel")}</h2>
    {#each stand.bommen as bom}
      <article class="speler-kaart">
        <h3>{bom.naam}</h3>
        <p class="muted">
          {t("spel.spellen.bom.status", {
            seconden: Math.ceil(bom.resteert / 1000),
            geld: geld(bom.geld),
            status: bom.zichtbaar
              ? t("spel.spellen.zichtbaar")
              : t("spel.spellen.verborgen"),
            bomstatus: bom.status,
          })}
        </p>
        <button type="button" onclick={() => (bomId = bom.id)}>{t("spel.spellen.kies.bom")}</button>
      </article>
    {/each}
    <div class="chips">
      <button class="knop knop--primair" type="button" onclick={bomStart}>{t("spel.spellen.start")}</button>
      <button type="button" onclick={bomTik}>{t("spel.spellen.tik")}</button>
      <button
        class="knop knop--rustig knop--gevaar"
        type="button"
        onclick={bomStop}
      >{t("spel.spellen.stop")}</button>
      <button
        type="button"
        onclick={() =>
          zet(
            maakBom(stand, {
              naam: t("spel.spellen.nieuwe.bom"),
              tijd: 60_000,
              geld: 250,
              zichtbaar: true,
            }),
          )}
      >{t("spel.spellen.nieuwe.bom")}</button>
    </div>
  </section>
{:else if tab === "dilemma"}
  <section class="vlak" aria-labelledby="dilemma-kop">
    <h2 id="dilemma-kop">{t("spel.spellen.dilemma.titel")}</h2>
    {#each stand.dilemmas as dilemma}
      <article class="speler-kaart">
        <h3>{dilemma.naam}</h3>
        <p><strong>A:</strong> {dilemma.optieA} · {dilemma.gevolgA}</p>
        <p><strong>B:</strong> {dilemma.optieB} · {dilemma.gevolgB}</p>
        <p class="muted">
          {dilemma.keuze
            ? t("spel.spellen.keuze", {
                keuze: dilemma.keuze,
                gevolg: dilemma.gevolg,
              })
            : t("spel.spellen.nog.geen.keuze")}
        </p>
        <button type="button" onclick={() => (dilemmaId = dilemma.id)}>
          {t("spel.spellen.kies.dilemma")}
        </button>
      </article>
    {/each}
    <div class="velden">
      <label>{t("spel.spellen.speler")}
        <select bind:value={speler}>
          {#each spelers as naam}<option>{naam}</option>{/each}
        </select>
      </label>
      <label>{t("spel.spellen.keuze.kort")}
        <select bind:value={keuze}>
          <option value="A">A</option>
          <option value="B">B</option>
        </select>
      </label>
    </div>
    <button class="knop knop--primair" type="button" onclick={kiesDilemmaNu}>{t("spel.spellen.vastleggen")}</button>
  </section>
{:else if tab === "jury"}
  <section class="vlak" aria-labelledby="jury-kop">
    <h2 id="jury-kop">{t("spel.spellen.jury.titel")}</h2>
    <p class="muted">{t("spel.spellen.jury.uitleg")}</p>
    {#if stand.afgevallen.length === 0}
      <p class="melding">{t("spel.spellen.jury.geenAfvallers")}</p>
    {/if}
    <div class="velden">
      <label>{t("spel.spellen.stemmer")}
        <select bind:value={speler}>
          {#each stand.afgevallen as naam}<option>{naam}</option>{/each}
        </select>
      </label>
      <label>{t("spel.spellen.stem.op")}
        <select bind:value={juryDoel}>
          {#each spelers as naam}<option>{naam}</option>{/each}
        </select>
      </label>
    </div>
    <div class="chips">
      <button class="knop knop--primair" type="button" onclick={stem}>{t("spel.spellen.stem.uitbrengen")}</button>
      <button type="button" onclick={() => zet(maakJury(stand, "afgevallen"))}>
        {t("spel.spellen.jury.afgevallen")}
      </button>
      <button type="button" onclick={() => zet(maakJury(stand, "tienMollen"))}>
        {t("spel.spellen.jury.tien")}
      </button>
    </div>
    {#if stand.jury.stemmen.length}
      <h3>{t("spel.spellen.uitslag")}</h3>
      <ul>
        {#each juryUitslag(stand) as regel}
          <li>{t("spel.spellen.stemmen", {
            naam: regel.naam,
            aantal: regel.stemmen,
          })}</li>
        {/each}
      </ul>
    {/if}
  </section>
{/if}
