<script lang="ts">
  import "./teksten/spel-ui-lader";
  import { untrack } from "svelte";
  import { spellenDefinitieVanWaarden } from "../core/spellen/definitie";
  import {
    betaalVanKas,
    brengJuryStemUit,
    draaiTerug,
    gebruikPasvraag,
    gebruikVrijstelling,
    juryUitslag,
    kenJokerToe,
    kenPasvraagToe,
    kenVerdubbelaarToe,
    kenVrijstellingToe,
    kiesDilemma,
    kiesKoffer,
    leesSpellenState,
    losJokerUit,
    maakBom,
    maakDilemma,
    maakJury,
    maakKoffers,
    maakSpellenState,
    maakVeiling,
    neemJokerAf,
    neemPasvraagAf,
    neemVerdubbelaarAf,
    noteerVerdachte,
    openKoffer,
    ruilJoker,
    pasGeldToe,
    plaatsBod,
    ruilKoffers,
    plaatsInzet,
    sluitVeiling,
    startBom,
    startVeilingKlok,
    steelKoffer,
    stelAfgevallenIn,
    stopBom,
    stopVeilingKlok,
    tikBom,
    tikVeilingKlok,
    verplaatsGeld,
    wisselPenningmeester,
    zetJokerIn,
    zetVerdubbelaarIn,
    type SpellenState,
    type SpellenUitkomst,
    type VrijstellingSoort,
  } from "../core/spellen";
  import { parseWidm, type WidmRecord } from "../core/widm";
  import { bewaarSessieOpslag, leesSessieOpslag } from "./sessie-opslag";
  import {
    bewaarSpellenState,
    gebruikSpellenVrijstelling,
    spellenSessieVanSessie,
    startSpellenSessie,
  } from "./spellen-sessie";
  import { standaardOpslag } from "./opslag-lagen";
  import { t } from "../core/i18n";

  interface Props {
    waarden?: Record<string, unknown>;
    records?: readonly WidmRecord[];
  }

  let { waarden = {}, records = [] }: Props = $props();

  const opslag = leesSessieOpslag();
  const sessie =
    opslag.sessies.find((item) => item.id === opslag.actief) ??
    opslag.sessies[0];
  const spelers = sessie?.spelers.map((speler) => speler.naam) ?? [
    "Noor",
    "Bram",
    "Jada",
  ];
  const teams = [
    ...new Set(
      (sessie?.spelers ?? [])
        .map((speler) => speler.team)
        .filter((team): team is string => Boolean(team)),
    ),
  ];

  const beginWaarden = untrack(() => waarden);
  const beginRecords = untrack(() => records);
  const uitSessie = (() => {
    const tekst = sessie?.pakket.tekst;
    if (!tekst) return undefined;
    const resultaat = parseWidm(tekst);
    for (const opdracht of resultaat.pakket.opdrachten) {
      const tool = opdracht.tools.find((item) => item.type === "spellen");
      if (tool) return tool;
    }
    return undefined;
  })();
  const bronWaarden =
    Object.keys(beginWaarden).length > 0
      ? beginWaarden
      : (uitSessie?.waarden ?? {});
  const bronRecords =
    beginRecords.length > 0 ? beginRecords : (uitSessie?.records ?? []);
  const definitie = spellenDefinitieVanWaarden(bronWaarden, bronRecords, {
    toolId: "spellen",
    naam: "Spellen",
    spelers,
    teams,
    afgevallen: [],
    testPunten: 1,
  });
  const basis = maakSpellenState(definitie, {
    kas: 0,
    pot: sessie?.pot ?? 0,
  });
  const sleutel = `pqwidm:v1:spellen:${sessie?.id ?? "los"}`;

  function laad(): SpellenState {
    try {
      const sessieStand = spellenSessieVanSessie(sessie);
      if (sessieStand) return leesSpellenState(basis, sessieStand.state);
      const ruw = standaardOpslag().lees(sleutel);
      if (ruw) return leesSpellenState(basis, JSON.parse(ruw));
    } catch {
      // Een kapotte stand valt terug op de basis.
    }
    return basis;
  }

  const beginstand = laad();
  let stand = $state<SpellenState>(beginstand);
  let tab = $state("spel");
  let melding = $state("");
  let opslagFout = $state(false);

  let speler = $state(spelers[0] ?? "");
  let doel = $state(spelers[1] ?? spelers[0] ?? "");
  let bedrag = $state(100);
  let reden = $state("Opdracht");
  let ruilVan = $state(spelers[0] ?? "");
  let ruilNaar = $state(spelers[1] ?? spelers[0] ?? "");
  let ruilAantal = $state(1);
  let ruilPrijs = $state(0);
  let uitbetaalBedrag = $state(250);
  let vraagId = $state("vraag-1");
  let antwoord = $state("");
  let veilingId = $state("");
  let bod = $state(0);
  let veilingSeconden = $state(30);
  let penningmeester = $state(
    untrack(() => stand.penningmeester || spelers[0] || ""),
  );
  let kofferId = $state("");
  let ruilDoel = $state(spelers[1] ?? spelers[0] ?? "");
  let bomId = $state("");
  let dilemmaId = $state("");
  let keuze = $state<"A" | "B">("A");
  let juryDoel = $state(spelers[0] ?? "");
  let vrijstellingSoort = $state<VrijstellingSoort>(
    definitie.vrijstellingen[0] ?? "groen",
  );
  let vrijDoel = $state(spelers[1] ?? spelers[0] ?? "");

  let systeemNamen = $derived.by(() => [
    [t("spel.spellen.systeem.jokers"), definitie.jokers],
    [
      t("spel.spellen.systeem.vrijstellingen"),
      definitie.vrijstellingen.length > 0,
    ],
    [t("spel.spellen.systeem.pasvragen"), definitie.pasvragen],
    [t("spel.spellen.systeem.verdubbelaars"), definitie.verdubbelaars],
    [t("spel.spellen.systeem.veiling"), definitie.veiling],
    [t("spel.spellen.systeem.koffers"), definitie.koffers],
    [t("spel.spellen.systeem.bommen"), definitie.bommen],
    [t("spel.spellen.systeem.dilemmas"), definitie.dilemmas],
    [t("spel.spellen.systeem.jury"), definitie.jury !== "nee"],
    [t("spel.spellen.systeem.finale"), definitie.finale],
  ].filter(([, aan]) => Boolean(aan)) as [string, boolean][]);

  let TABS = $derived.by((): readonly [string, string][] => [
    ["spel", t("spel.spellen.tab.spel")],
    ...(definitie.jokers ||
    definitie.vrijstellingen.length > 0 ||
    definitie.pasvragen ||
    definitie.verdubbelaars
      ? [["bezit", t("spel.spellen.tab.bezit")] as [string, string]]
      : []),
    ["geld", t("spel.spellen.tab.geld")],
    ...(definitie.veiling
      ? [["veiling", t("spel.spellen.tab.veiling")] as [string, string]]
      : []),
    ...(definitie.koffers
      ? [["koffers", t("spel.spellen.tab.koffers")] as [string, string]]
      : []),
    ...(definitie.bommen
      ? [["bom", t("spel.spellen.tab.bom")] as [string, string]]
      : []),
    ...(definitie.dilemmas
      ? [["dilemma", t("spel.spellen.tab.dilemma")] as [string, string]]
      : []),
    ...(definitie.jury !== "nee"
      ? [["jury", t("spel.spellen.tab.jury")] as [string, string]]
      : []),
  ]);

  function geld(waarde: number): string {
    return new Intl.NumberFormat("nl-NL", {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
    }).format(waarde);
  }

  function bewaar(): void {
    if (sessie) {
      const huidig = leesSessieOpslag();
      const inOpslag = huidig.sessies.find((item) => item.id === sessie.id);
      if (!inOpslag) {
        opslagFout = true;
        return;
      }
      const gestart = spellenSessieVanSessie(inOpslag)
        ? inOpslag
        : startSpellenSessie(inOpslag, definitie);
      const bijgewerkt = bewaarSpellenState(gestart, stand);
      const gelukt = bewaarSessieOpslag({
        ...huidig,
        sessies: huidig.sessies.map((item) =>
          item.id === bijgewerkt.id ? bijgewerkt : item,
        ),
      });
      opslagFout = !gelukt || opslagFout;
      return;
    }
    const gelukt = standaardOpslag().schrijf(sleutel, JSON.stringify(stand));
    opslagFout = !gelukt || opslagFout;
  }

  function pas(uitkomst: SpellenUitkomst): void {
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? t("spel.spellen.fout.algemeen");
      return;
    }
    stand = uitkomst.state;
    melding = "";
    bewaar();
  }

  function zet(nieuw: SpellenState): void {
    stand = nieuw;
    melding = "";
    bewaar();
  }

  function voegPot(): void {
    pas(pasGeldToe(stand, "pot", bedrag, reden));
  }

  function voegKas(): void {
    pas(pasGeldToe(stand, "kas", bedrag, reden));
  }

  function betaal(): void {
    pas(betaalVanKas(stand, bedrag, `speler:${speler}`, reden));
  }

  function wissel(): void {
    pas(verplaatsGeld(stand, "kas", `speler:${speler}`, bedrag, reden));
  }

  function joker(spelerNaam: string, aantal: number): void {
    pas(
      aantal > 0
        ? kenJokerToe(stand, spelerNaam, aantal, "Handmatig")
        : neemJokerAf(stand, spelerNaam, Math.abs(aantal), "Handmatig"),
    );
  }

  function pasvraag(spelerNaam: string, aantal: number): void {
    pas(
      aantal > 0
        ? kenPasvraagToe(stand, spelerNaam, aantal, "Handmatig")
        : neemPasvraagAf(stand, spelerNaam, Math.abs(aantal), "Handmatig"),
    );
  }

  function verdubbelaar(spelerNaam: string, aantal: number): void {
    pas(
      aantal > 0
        ? kenVerdubbelaarToe(stand, spelerNaam, aantal, "Handmatig")
        : neemVerdubbelaarAf(stand, spelerNaam, Math.abs(aantal), "Handmatig"),
    );
  }

  function vrijstelling(spelerNaam: string, soort: VrijstellingSoort): void {
    pas(kenVrijstellingToe(stand, spelerNaam, soort, "Handmatig"));
  }

  function zetJoker(): void {
    pas(zetJokerIn(stand, speler, vraagId, antwoord));
  }

  function ruilJokerNu(): void {
    pas(
      ruilJoker(
        stand,
        ruilVan,
        ruilNaar,
        ruilAantal,
        ruilPrijs,
        "Spelleider",
      ),
    );
  }

  function betaalJokerUit(): void {
    pas(losJokerUit(stand, speler, uitbetaalBedrag));
  }

  function gebruikPasvraagNu(): void {
    pas(gebruikPasvraag(stand, speler, vraagId));
  }

  function zetVerdubbelaar(): void {
    pas(zetVerdubbelaarIn(stand, speler, vraagId));
  }

  function inzetten(): void {
    pas(plaatsInzet(stand, speler, bedrag, vraagId));
  }

  function gebruikVrij(): void {
    const soort = vrijstellingSoort;
    const doelwit =
      soort === "groen" ? undefined : soort === "groep" ? speler : vrijDoel;
    if (!sessie) return;
    const uitkomst = gebruikSpellenVrijstelling(
      sessie,
      speler,
      soort,
      doelwit,
    );
    if (uitkomst) pas(uitkomst);
  }

  function kiesBod(id: string): void {
    pas(plaatsBod(stand, id, speler, bod));
  }

  function sluit(id: string): void {
    pas(sluitVeiling(stand, id));
  }

  function kiesKofferNu(): void {
    if (!kofferId) return;
    pas(kiesKoffer(stand, speler, kofferId));
  }

  function ruilKoffer(): void {
    pas(ruilKoffers(stand, speler, ruilDoel));
  }

  function open(): void {
    if (!kofferId) return;
    pas(openKoffer(stand, kofferId));
  }

  function steel(): void {
    if (!kofferId) return;
    const koffer = stand.koffers.find((item) => item.id === kofferId);
    if (!koffer?.gekozenDoor) return;
    pas(steelKoffer(stand, koffer.gekozenDoor, speler, kofferId));
  }

  function bomStart(): void {
    if (!bomId) return;
    pas(startBom(stand, bomId));
  }

  function bomTik(): void {
    if (!bomId) return;
    pas(tikBom(stand, bomId, 10_000));
  }

  function bomStop(): void {
    if (!bomId) return;
    pas(stopBom(stand, bomId));
  }

  function kiesDilemmaNu(): void {
    if (!dilemmaId) return;
    pas(kiesDilemma(stand, dilemmaId, speler, keuze));
  }

  function stem(): void {
    pas(brengJuryStemUit(stand, speler, juryDoel));
  }

  function molboekje(): void {
    pas(noteerVerdachte(stand, speler, doel, 1));
  }

  function toggleAfgevallen(naam: string): void {
    const namen = stand.afgevallen.includes(naam)
      ? stand.afgevallen.filter((item) => item !== naam)
      : [...stand.afgevallen, naam];
    zet(stelAfgevallenIn(stand, namen));
  }

  function nieuweVeiling(): void {
    zet(
      maakVeiling(stand, {
        naam: t("spel.spellen.nieuwe.veiling.naam"),
        kavel: "Joker",
        startbod: 100,
        stap: 50,
        gesloten: false,
      }),
    );
  }

  function startKlok(id: string): void {
    pas(startVeilingKlok(stand, id, veilingSeconden));
  }

  function stopKlok(id: string): void {
    pas(stopVeilingKlok(stand, id));
  }

  function wisselPenningmeesterActie(): void {
    pas(wisselPenningmeester(stand, penningmeester));
  }

  $effect(() => {
    if (!stand.veilingen.some((veiling) => veiling.loopt)) return;
    const id = window.setInterval(() => {
      let nieuw = stand;
      for (const veiling of stand.veilingen) {
        if (!veiling.loopt) continue;
        nieuw = tikVeilingKlok(nieuw, veiling.id);
      }
      if (nieuw !== stand) zet(nieuw);
    }, 500);
    return () => window.clearInterval(id);
  });
</script>

<section class="spellen-pane" aria-labelledby="spellen-kop">
  <span class="meta">{t("spel.spellen.meta")}</span>
  <h1 id="spellen-kop">{t("spel.spellen.titel")}</h1>
  <p class="intro">{t("spel.spellen.intro")}</p>

  {#if melding}
    <p class="melding" role="status">{melding}</p>
  {/if}
  {#if opslagFout}
    <p class="melding fout" role="alert">
      {t("spel.spellen.opslag.fout")}
    </p>
  {/if}

  <div class="tabbladen" role="tablist" aria-label={t("spel.spellen.tabs.label")}>
    {#each TABS as [naam, label]}
      <button
        type="button"
        role="tab"
        class:actief={tab === naam}
        aria-selected={tab === naam}
        onclick={() => (tab = naam)}
      >{label}</button>
    {/each}
  </div>

  {#if tab === "spel"}
    <section class="vlak" aria-labelledby="spel-kop">
      <h2 id="spel-kop">{t("spel.spellen.nu")}</h2>
      <div class="cijfers">
        <div><span>{t("spel.spellen.pot")}</span><strong>{geld(stand.pot)}</strong></div>
        <div><span>{t("spel.spellen.kas")}</span><strong>{geld(stand.kas)}</strong></div>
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
        <button class="knop" type="button" onclick={() => pas(draaiTerug(stand))}>
          {t("spel.spellen.laatste.terug")}
        </button>
      </div>
    </section>

    <section class="vlak" aria-labelledby="afgevallen-kop">
      <h2 id="afgevallen-kop">{t("spel.spellen.afgevallen.titel")}</h2>
      <p class="muted">{t("spel.spellen.afgevallen.uitleg")}</p>
      <div class="chips">
        {#each spelers as naam}
          <label class="chip">
            <input
              type="checkbox"
              checked={stand.afgevallen.includes(naam)}
              onchange={() => toggleAfgevallen(naam)}
            />
            {naam}
          </label>
        {/each}
      </div>
    </section>

    <section class="vlak" aria-labelledby="log-kop">
      <h2 id="log-kop">{t("spel.spellen.log.titel")}</h2>
      <ol class="log">
        {#each stand.log.slice(-8).reverse() as regel}
          <li>{regel.tekst}</li>
        {/each}
      </ol>
    </section>
  {:else if tab === "bezit"}
    <section class="vlak" aria-labelledby="bezit-kop">
      <h2 id="bezit-kop">{t("spel.spellen.bezit.titel")}</h2>
      <div class="spelers">
        {#each spelers as naam}
          {@const bezit = stand.bezit[naam]}
          {#if bezit}
            <article class="speler-kaart">
              <h3>{naam}</h3>
              <p class="muted">
                {t("spel.spellen.schuld", {
                  geld: geld(bezit.geld),
                  schuld: geld(bezit.schuld),
                })}
              </p>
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
          <button class="knop" type="button" onclick={zetJoker}>{t("spel.spellen.joker.inzetten")}</button>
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
          <button class="knop" type="button" onclick={ruilJokerNu}>{t("spel.spellen.ruil.joker")}</button>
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
  {:else if tab === "geld"}
    <section class="vlak" aria-labelledby="kas-kop">
      <h2 id="kas-kop">{t("spel.spellen.kas.titel")}</h2>
      <div class="cijfers">
        <div><span>{t("spel.spellen.pot")}</span><strong>{geld(stand.pot)}</strong></div>
        <div><span>{t("spel.spellen.kas")}</span><strong>{geld(stand.kas)}</strong></div>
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
        <button class="knop" type="button" onclick={wisselPenningmeesterActie}>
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
        <button class="knop" type="button" onclick={voegPot}>{t("spel.spellen.pot.bedrag")}</button>
        <button type="button" onclick={voegKas}>{t("spel.spellen.kas.bedrag")}</button>
        <button type="button" onclick={betaal}>{t("spel.spellen.betaal.kas")}</button>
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
              <button type="button" onclick={() => startKlok(veiling.id)}>
                {t("spel.spellen.start.klok")}
              </button>
              <button class="knop" type="button" onclick={() => stopKlok(veiling.id)}>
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
              <button type="button" onclick={() => kiesBod(veiling.id)}>{t("spel.spellen.bod.uitbrengen")}</button>
              <button class="knop" type="button" onclick={() => sluit(veiling.id)}>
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
        <button class="knop" type="button" onclick={kiesKofferNu}>{t("spel.spellen.kies")}</button>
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
        <button class="knop" type="button" onclick={bomStart}>{t("spel.spellen.start")}</button>
        <button type="button" onclick={bomTik}>{t("spel.spellen.tik")}</button>
        <button type="button" onclick={bomStop}>{t("spel.spellen.stop")}</button>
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
      <button class="knop" type="button" onclick={kiesDilemmaNu}>{t("spel.spellen.vastleggen")}</button>
    </section>
  {:else if tab === "jury"}
    <section class="vlak" aria-labelledby="jury-kop">
      <h2 id="jury-kop">{t("spel.spellen.jury.titel")}</h2>
      <p class="muted">{t("spel.spellen.jury.uitleg")}</p>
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
        <button class="knop" type="button" onclick={stem}>{t("spel.spellen.stem.uitbrengen")}</button>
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
</section>

<style>
  .spellen-pane {
    display: grid;
    gap: 1.75rem;
    max-inline-size: 72rem;
    margin-inline: auto;
    min-inline-size: 0;
  }

  h1 {
    margin: 0;
    font-size: clamp(2rem, 4vw, 2.6rem);
  }

  h2 {
    margin: 0 0 0.75rem;
    font-size: 1.4rem;
  }

  h3 {
    margin: 0;
    font-size: 1.15rem;
  }

  .meta {
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.75rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .intro,
  .muted {
    margin: 0;
    color: var(--thema-tekst-zwak);
    line-height: 1.6;
  }

  .tabbladen {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    border-block-end: 1px solid var(--thema-lijn);
    padding-block-end: 0.5rem;
  }

  .tabbladen button {
    min-block-size: 2.75rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.6rem;
    background: transparent;
    color: var(--thema-tekst);
    font: inherit;
    padding: 0.45rem 0.8rem;
    cursor: pointer;
  }

  .tabbladen button.actief {
    background: var(--thema-accent);
    border-color: var(--thema-accent);
    color: var(--thema-accent-tekst);
    font-weight: 700;
  }

  .vlak {
    display: grid;
    gap: 1rem;
    padding: 1.25rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 1rem;
    background: var(--thema-paneel);
    min-inline-size: 0;
  }

  .cijfers {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 9rem), 1fr));
    gap: 1rem;
  }

  .cijfers div {
    display: grid;
    gap: 0.2rem;
    padding: 0.9rem;
    border-radius: 0.75rem;
    background: var(--thema-paneel-2);
  }

  .cijfers span {
    color: var(--thema-tekst-zwak);
    font-size: 0.85rem;
  }

  .cijfers strong {
    font-family: var(--thema-font-cijfers);
    font-size: 1.5rem;
  }

  .spelers {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
    gap: 1rem;
  }

  .speler-kaart {
    display: grid;
    gap: 0.7rem;
    padding: 1rem;
    border-radius: 0.8rem;
    background: var(--thema-paneel-2);
    min-inline-size: 0;
  }

  .teller {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  .teller button,
  .chips button {
    min-block-size: 2.75rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.55rem;
    background: var(--thema-achtergrond);
    color: var(--thema-tekst);
    font: inherit;
    padding: 0.4rem 0.7rem;
    cursor: pointer;
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .knop {
    background: var(--thema-accent) !important;
    border-color: var(--thema-accent) !important;
    color: var(--thema-accent-tekst) !important;
    font-weight: 700 !important;
  }

  .velden {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
    gap: 0.8rem;
  }

  label {
    display: grid;
    gap: 0.35rem;
    color: var(--thema-tekst-zwak);
    font-size: 0.9rem;
  }

  input,
  select {
    min-block-size: 2.75rem;
    inline-size: 100%;
    box-sizing: border-box;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-veld);
    color: var(--thema-tekst);
    font: inherit;
    padding: 0.4rem 0.6rem;
  }

  .melding {
    margin: 0;
    padding: 0.9rem 1rem;
    border-inline-start: 4px solid var(--thema-accent);
    background: var(--thema-paneel-2);
    border-radius: 0.5rem;
  }

  .melding.fout {
    border-inline-start-color: var(--thema-gevaar);
  }

  .log,
  .mutaties {
    display: grid;
    gap: 0.6rem;
    margin: 0;
    padding-inline-start: 1.1rem;
    line-height: 1.5;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    min-block-size: 2.75rem;
    padding: 0.3rem 0.6rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.6rem;
    background: var(--thema-paneel-2);
  }

  .chip input {
    inline-size: 1.2rem;
    block-size: 1.2rem;
    min-block-size: 0;
  }

  @media (max-width: 480px) {
    .vlak {
      padding: 0.9rem;
    }

    .tabbladen button {
      flex: 1 1 auto;
    }
  }
</style>
