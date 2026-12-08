<script lang="ts">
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

  const systeemNamen = [
    ["jokers", definitie.jokers],
    ["vrijstellingen", definitie.vrijstellingen.length > 0],
    ["pasvragen", definitie.pasvragen],
    ["verdubbelaars", definitie.verdubbelaars],
    ["veiling", definitie.veiling],
    ["koffers", definitie.koffers],
    ["bommen", definitie.bommen],
    ["dilemmas", definitie.dilemmas],
    ["jury", definitie.jury !== "nee"],
    ["finale", definitie.finale],
  ].filter(([, aan]) => Boolean(aan)) as [string, boolean][];

  const TABS: readonly [string, string][] = [
    ["spel", "Spel"],
    ...(definitie.jokers ||
    definitie.vrijstellingen.length > 0 ||
    definitie.pasvragen ||
    definitie.verdubbelaars
      ? [["bezit", "Bezit"] as [string, string]]
      : []),
    ["geld", "Kas"],
    ...(definitie.veiling
      ? [["veiling", "Veiling"] as [string, string]]
      : []),
    ...(definitie.koffers
      ? [["koffers", "Koffers"] as [string, string]]
      : []),
    ...(definitie.bommen ? [["bom", "Bom"] as [string, string]] : []),
    ...(definitie.dilemmas
      ? [["dilemma", "Dilemma"] as [string, string]]
      : []),
    ...(definitie.jury !== "nee"
      ? [["jury", "Jury"] as [string, string]]
      : []),
  ];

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
      melding = uitkomst.bericht ?? "Dat kan niet.";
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
        naam: "Nieuwe veiling",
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
  <span class="meta">Spellen en geld</span>
  <h1 id="spellen-kop">Spellen</h1>
  <p class="intro">
    Jokers, vrijstellingen, kas, veiling, koffers, bommen, dilemma's en de
    jury. Elke wijziging komt in het log en is terug te draaien.
  </p>

  {#if melding}
    <p class="melding" role="status">{melding}</p>
  {/if}
  {#if opslagFout}
    <p class="melding fout" role="alert">
      De spellenstand kon niet worden bewaard. Exporteer de sessie voordat je
      de pagina sluit.
    </p>
  {/if}

  <div class="tabbladen" role="tablist" aria-label="Spelonderdelen">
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
      <h2 id="spel-kop">Nu</h2>
      <div class="cijfers">
        <div><span>Pot</span><strong>{geld(stand.pot)}</strong></div>
        <div><span>Kas</span><strong>{geld(stand.kas)}</strong></div>
        <div><span>Log</span><strong>{stand.log.length}</strong></div>
      </div>
      <p class="muted">
        Actief: {systeemNamen.length
          ? systeemNamen.map(([naam]) => naam).join(", ")
          : "nog geen systeem"}.
      </p>
      {#if stand.afgevallen.length}
        <p class="muted">Afgevallen: {stand.afgevallen.join(", ")}.</p>
      {/if}
      <div class="rij">
        <button class="knop" type="button" onclick={() => pas(draaiTerug(stand))}>
          Laatste stap terug
        </button>
      </div>
    </section>

    <section class="vlak" aria-labelledby="afgevallen-kop">
      <h2 id="afgevallen-kop">Afgevallen spelers</h2>
      <p class="muted">De jury bestaat uit de afgevallen spelers.</p>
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
      <h2 id="log-kop">Laatste wijzigingen</h2>
      <ol class="log">
        {#each stand.log.slice(-8).reverse() as regel}
          <li>{regel.tekst}</li>
        {/each}
      </ol>
    </section>
  {:else if tab === "bezit"}
    <section class="vlak" aria-labelledby="bezit-kop">
      <h2 id="bezit-kop">Bezit per speler</h2>
      <div class="spelers">
        {#each spelers as naam}
          {@const bezit = stand.bezit[naam]}
          {#if bezit}
            <article class="speler-kaart">
              <h3>{naam}</h3>
              <p class="muted">
                {geld(bezit.geld)} · schuld {geld(bezit.schuld)}
              </p>
              {#if definitie.jokers}
                <div class="teller">
                  <span>Jokers: {bezit.jokers}</span>
                  <button type="button" onclick={() => joker(naam, 1)}>+1</button>
                  <button type="button" onclick={() => joker(naam, -1)}>-1</button>
                </div>
              {/if}
              {#if definitie.pasvragen}
                <div class="teller">
                  <span>Pasvragen: {bezit.pasvragen}</span>
                  <button type="button" onclick={() => pasvraag(naam, 1)}>+1</button>
                  <button type="button" onclick={() => pasvraag(naam, -1)}>-1</button>
                </div>
              {/if}
              {#if definitie.verdubbelaars}
                <div class="teller">
                  <span>Verdubbelaars: {bezit.verdubbelaars}</span>
                  <button type="button" onclick={() => verdubbelaar(naam, 1)}>+1</button>
                  <button type="button" onclick={() => verdubbelaar(naam, -1)}>-1</button>
                </div>
              {/if}
              {#if definitie.vrijstellingen.length}
                <div class="teller">
                  <span>
                    Vrijstellingen: {bezit.vrijstellingen.groen} groen,
                    {bezit.vrijstellingen.zwart} zwart,
                    {bezit.vrijstellingen.groep} groep
                  </span>
                </div>
                <div class="chips">
                  <button type="button" onclick={() => vrijstelling(naam, "groen")}>
                    Groen +1
                  </button>
                  <button type="button" onclick={() => vrijstelling(naam, "zwart")}>
                    Zwart +1
                  </button>
                  <button type="button" onclick={() => vrijstelling(naam, "groep")}>
                    Groep +1
                  </button>
                </div>
              {/if}
              {#if bezit.molboekje.length}
                <p class="muted">
                  Molboekje: {bezit.molboekje
                    .map((regel) => regel.verdachte)
                    .join(", ")}
                </p>
              {/if}
            </article>
          {/if}
        {/each}
      </div>
    </section>

    <section class="vlak" aria-labelledby="inzet-kop">
      <h2 id="inzet-kop">Joker, pasvraag of verdubbelaar inzetten</h2>
      <div class="velden">
        <label>Speler
          <select bind:value={speler}>
            {#each spelers as naam}<option>{naam}</option>{/each}
          </select>
        </label>
        <label>Vraag
          <input bind:value={vraagId} />
        </label>
        <label>Antwoord
          <input bind:value={antwoord} placeholder="Alleen bij een joker" />
        </label>
      </div>
      <div class="chips">
        {#if definitie.jokers}
          <button class="knop" type="button" onclick={zetJoker}>Joker inzetten</button>
        {/if}
        {#if definitie.pasvragen}
          <button type="button" onclick={gebruikPasvraagNu}>Pasvraag gebruiken</button>
        {/if}
        {#if definitie.verdubbelaars}
          <button type="button" onclick={zetVerdubbelaar}>Verdubbelaar inzetten</button>
        {/if}
        {#if definitie.vrijstellingen.length}
          <label>Vrijstelling
            <select bind:value={vrijstellingSoort}>
              {#each definitie.vrijstellingen as soort}
                <option value={soort}>{soort}</option>
              {/each}
            </select>
          </label>
          {#if vrijstellingSoort === "zwart"}
            <label>Doelwit
              <select bind:value={vrijDoel}>
                {#each spelers.filter((naam) => naam !== speler) as naam}
                  <option>{naam}</option>
                {/each}
              </select>
            </label>
          {:else if vrijstellingSoort === "groep"}
            <p class="muted">De houder beschermt zijn eigen team.</p>
          {/if}
          <button type="button" onclick={gebruikVrij}>Vrijstelling gebruiken</button>
        {/if}
        <button type="button" onclick={molboekje}>Verdachte noteren</button>
      </div>
      <label>Doelwit of team
        <select bind:value={doel}>
          {#each [...spelers, ...teams] as naam}<option>{naam}</option>{/each}
        </select>
      </label>
    </section>

    {#if definitie.jokers}
      <section class="vlak" aria-labelledby="jokerruil-kop">
        <h2 id="jokerruil-kop">Joker ruilen of uitbetalen</h2>
        <div class="velden">
          <label>Van
            <select bind:value={ruilVan}>
              {#each spelers as naam}<option>{naam}</option>{/each}
            </select>
          </label>
          <label>Naar
            <select bind:value={ruilNaar}>
              {#each spelers as naam}<option>{naam}</option>{/each}
            </select>
          </label>
          <label>Aantal
            <input type="number" min="1" step="1" bind:value={ruilAantal} />
          </label>
          <label>Prijs
            <input type="number" min="0" step="50" bind:value={ruilPrijs} />
          </label>
        </div>
        <div class="chips">
          <button class="knop" type="button" onclick={ruilJokerNu}>Ruil joker</button>
        </div>
        <div class="velden">
          <label>Speler
            <select bind:value={speler}>
              {#each spelers as naam}<option>{naam}</option>{/each}
            </select>
          </label>
          <label>Bedrag
            <input type="number" min="1" step="50" bind:value={uitbetaalBedrag} />
          </label>
        </div>
        <div class="chips">
          <button type="button" onclick={betaalJokerUit}>Betaal joker uit</button>
        </div>
      </section>
    {/if}
  {:else if tab === "geld"}
    <section class="vlak" aria-labelledby="kas-kop">
      <h2 id="kas-kop">Kas en pot</h2>
      <div class="cijfers">
        <div><span>Pot</span><strong>{geld(stand.pot)}</strong></div>
        <div><span>Kas</span><strong>{geld(stand.kas)}</strong></div>
        <div><span>Schulden</span><strong>{geld(
          Object.values(stand.bezit).reduce((som, item) => som + item.schuld, 0),
        )}</strong></div>
      </div>
      <div class="velden">
        <label>Penningmeester
          <select bind:value={penningmeester}>
            {#each spelers as naam}<option>{naam}</option>{/each}
          </select>
        </label>
      </div>
      <p class="muted">
        Huidige penningmeester: {stand.penningmeester || "nog niemand"}.
      </p>
      <div class="chips">
        <button class="knop" type="button" onclick={wisselPenningmeesterActie}>
          Wissel penningmeester
        </button>
      </div>
      <div class="velden">
        <label>Bedrag
          <input type="number" min="1" step="1" bind:value={bedrag} />
        </label>
        <label>Reden
          <input bind:value={reden} />
        </label>
        <label>Speler
          <select bind:value={speler}>
            {#each spelers as naam}<option>{naam}</option>{/each}
          </select>
        </label>
      </div>
      <div class="chips">
        <button class="knop" type="button" onclick={voegPot}>Pot + bedrag</button>
        <button type="button" onclick={voegKas}>Kas + bedrag</button>
        <button type="button" onclick={betaal}>Betaal uit kas</button>
        <button type="button" onclick={wissel}>Kas naar speler</button>
        <button type="button" onclick={inzetten}>Inzet op vraag</button>
      </div>
    </section>

    <section class="vlak" aria-labelledby="mutaties-kop">
      <h2 id="mutaties-kop">Mutaties</h2>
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
        <p class="muted">Nog geen mutaties.</p>
      {/if}
    </section>
  {:else if tab === "veiling"}
    <section class="vlak" aria-labelledby="veiling-kop">
      <h2 id="veiling-kop">Veiling</h2>
      <button type="button" onclick={nieuweVeiling}>Nieuwe veiling</button>
      {#each stand.veilingen as veiling}
        <article class="speler-kaart">
          <h3>{veiling.naam} · {veiling.kavel}</h3>
          <p class="muted">
            Startbod {geld(veiling.startbod)} · stap {geld(veiling.stap)} ·
            {veiling.status}
          </p>
          <p>
            Hoogste bod:
            {veiling.hoogste
              ? `${veiling.hoogste.speler} voor ${geld(veiling.hoogste.bod)}`
              : "nog geen"}
          </p>
          <p class="muted">
            Klok: {veiling.klok}s
            {veiling.loopt ? "· loopt" : "· staat stil"}
          </p>
          {#if veiling.status === "open"}
            <div class="velden">
              <label>Seconden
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
                Start klok
              </button>
              <button class="knop" type="button" onclick={() => stopKlok(veiling.id)}>
                Stop klok
              </button>
            </div>
            <div class="velden">
              <label>Speler
                <select bind:value={speler}>
                  {#each spelers as naam}<option>{naam}</option>{/each}
                </select>
              </label>
              <label>Bod
                <input type="number" min="0" step={veiling.stap} bind:value={bod} />
              </label>
            </div>
            <div class="chips">
              <button type="button" onclick={() => kiesBod(veiling.id)}>Bod uitbrengen</button>
              <button class="knop" type="button" onclick={() => sluit(veiling.id)}>
                Sluit veiling
              </button>
            </div>
          {/if}
        </article>
      {/each}
    </section>
  {:else if tab === "koffers"}
    <section class="vlak" aria-labelledby="koffers-kop">
      <h2 id="koffers-kop">Koffers</h2>
      {#if !stand.koffers.length}
        <button
          type="button"
          onclick={() =>
            zet(
              maakKoffers(stand, [
                { naam: "Koffer 1", bedrag: 500 },
                { naam: "Koffer 2", bedrag: 1000 },
                { naam: "Koffer 3", bedrag: 1500 },
              ]),
            )}
        >Drie koffers maken</button>
      {/if}
      <div class="spelers">
        {#each stand.koffers as koffer}
          <article class="speler-kaart">
            <h3>{koffer.naam}</h3>
            <p class="muted">
              {geld(koffer.bedrag)} · {koffer.open ? "open" : "dicht"} ·
              {koffer.gekozenDoor ?? "nog niemand"}
            </p>
            <button type="button" onclick={() => (kofferId = koffer.id)}>
              Kies deze koffer
            </button>
          </article>
        {/each}
      </div>
      <div class="velden">
        <label>Speler
          <select bind:value={speler}>
            {#each spelers as naam}<option>{naam}</option>{/each}
          </select>
        </label>
        <label>Koffer
          <select bind:value={kofferId}>
            {#each stand.koffers as koffer}<option value={koffer.id}>{koffer.naam}</option>{/each}
          </select>
        </label>
      </div>
      <div class="velden">
        <label>Ruil met
          <select bind:value={ruilDoel}>
            {#each spelers as naam}<option>{naam}</option>{/each}
          </select>
        </label>
      </div>
      <div class="chips">
        <button class="knop" type="button" onclick={kiesKofferNu}>Kies</button>
        <button type="button" onclick={open}>Open</button>
        <button type="button" onclick={steel}>Steel</button>
        <button type="button" onclick={ruilKoffer}>Ruil koffers</button>
      </div>
    </section>
  {:else if tab === "bom"}
    <section class="vlak" aria-labelledby="bom-kop">
      <h2 id="bom-kop">Bommen</h2>
      {#each stand.bommen as bom}
        <article class="speler-kaart">
          <h3>{bom.naam}</h3>
          <p class="muted">
            {Math.ceil(bom.resteert / 1000)} s · {geld(bom.geld)} ·
            {bom.zichtbaar ? "zichtbaar" : "verborgen"} · {bom.status}
          </p>
          <button type="button" onclick={() => (bomId = bom.id)}>Kies deze bom</button>
        </article>
      {/each}
      <div class="chips">
        <button class="knop" type="button" onclick={bomStart}>Start</button>
        <button type="button" onclick={bomTik}>Tik 10 seconden</button>
        <button type="button" onclick={bomStop}>Stop</button>
        <button
          type="button"
          onclick={() =>
            zet(
              maakBom(stand, {
                naam: "Nieuwe bom",
                tijd: 60_000,
                geld: 250,
                zichtbaar: true,
              }),
            )}
        >Nieuwe bom</button>
      </div>
    </section>
  {:else if tab === "dilemma"}
    <section class="vlak" aria-labelledby="dilemma-kop">
      <h2 id="dilemma-kop">Dilemma's</h2>
      {#each stand.dilemmas as dilemma}
        <article class="speler-kaart">
          <h3>{dilemma.naam}</h3>
          <p><strong>A:</strong> {dilemma.optieA} · {dilemma.gevolgA}</p>
          <p><strong>B:</strong> {dilemma.optieB} · {dilemma.gevolgB}</p>
          <p class="muted">
            {dilemma.keuze ? `Keuze ${dilemma.keuze}: ${dilemma.gevolg}` : "Nog geen keuze."}
          </p>
          <button type="button" onclick={() => (dilemmaId = dilemma.id)}>
            Kies dit dilemma
          </button>
        </article>
      {/each}
      <div class="velden">
        <label>Speler
          <select bind:value={speler}>
            {#each spelers as naam}<option>{naam}</option>{/each}
          </select>
        </label>
        <label>Keuze
          <select bind:value={keuze}>
            <option value="A">A</option>
            <option value="B">B</option>
          </select>
        </label>
      </div>
      <button class="knop" type="button" onclick={kiesDilemmaNu}>Keuze vastleggen</button>
    </section>
  {:else if tab === "jury"}
    <section class="vlak" aria-labelledby="jury-kop">
      <h2 id="jury-kop">Jury</h2>
      <p class="muted">
        Alleen afgevallen spelers stemmen. De stem zelf blijft geheim.
      </p>
      <div class="velden">
        <label>Stemmer
          <select bind:value={speler}>
            {#each stand.afgevallen as naam}<option>{naam}</option>{/each}
          </select>
        </label>
        <label>Stem op
          <select bind:value={juryDoel}>
            {#each spelers as naam}<option>{naam}</option>{/each}
          </select>
        </label>
      </div>
      <div class="chips">
        <button class="knop" type="button" onclick={stem}>Stem uitbrengen</button>
        <button type="button" onclick={() => zet(maakJury(stand, "afgevallen"))}>
          Jury: afgevallen
        </button>
        <button type="button" onclick={() => zet(maakJury(stand, "tienMollen"))}>
          Jury: tien mollen
        </button>
      </div>
      {#if stand.jury.stemmen.length}
        <h3>Uitslag</h3>
        <ul>
          {#each juryUitslag(stand) as regel}
            <li>{regel.naam}: {regel.stemmen} stem(men)</li>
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
