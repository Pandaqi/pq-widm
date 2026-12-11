<script lang="ts">
  import "./teksten/spel-ui-lader";
  import { untrack } from "svelte";
  import { spellenDefinitieVanWaarden } from "../core/spellen/definitie";
  import {
    brengJuryStemUit,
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
    migreerKasNaarPot,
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
  import SpellenTabsA from "./SpellenTabsA.svelte";
  import SpellenTabsB from "./SpellenTabsB.svelte";
  import { maakSysteemNamen, maakTabs } from "./spellen-view-hulp";
  import { formateerGeld, nieuweVeilingState } from "./spellen-view-acties";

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

  const beginstand = migreerKasNaarPot(laad());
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

  let systeemNamen = $derived(maakSysteemNamen(definitie));
  let TABS = $derived(maakTabs(definitie));

  const geld = formateerGeld;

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

  function wissel(): void {
    pas(verplaatsGeld(stand, "pot", `speler:${speler}`, bedrag, reden));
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
    zet(nieuweVeilingState(stand, t("spel.spellen.nieuwe.veiling.naam")));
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
  import "./styles/spellen-view.css";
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

  {#if tab === "spel" || tab === "bezit"}
    <SpellenTabsA
      {tab}
      {stand}
      {spelers}
      {teams}
      {definitie}
      {systeemNamen}
      {geld}
      bind:speler
      bind:vraagId
      bind:antwoord
      bind:vrijstellingSoort
      bind:vrijDoel
      bind:doel
      bind:ruilVan
      bind:ruilNaar
      bind:ruilAantal
      bind:ruilPrijs
      bind:uitbetaalBedrag
      {pas}
      {zet}
      {toggleAfgevallen}
      {joker}
      {pasvraag}
      {verdubbelaar}
      {vrijstelling}
      {zetJoker}
      {gebruikPasvraagNu}
      {zetVerdubbelaar}
      {gebruikVrij}
      {molboekje}
      {ruilJokerNu}
      {betaalJokerUit}
    />
  {:else}
    <SpellenTabsB
      {tab}
      {stand}
      {spelers}
      {geld}
      bind:penningmeester
      bind:bedrag
      bind:reden
      bind:speler
      bind:veilingSeconden
      bind:bod
      bind:kofferId
      bind:ruilDoel
      bind:bomId
      bind:dilemmaId
      bind:keuze
      bind:juryDoel
      {pas}
      {zet}
      {wisselPenningmeesterActie}
      {voegPot}
      {wissel}
      {inzetten}
      {nieuweVeiling}
      {startKlok}
      {stopKlok}
      {kiesBod}
      {sluit}
      {kiesKofferNu}
      {open}
      {steel}
      {ruilKoffer}
      {bomStart}
      {bomTik}
      {bomStop}
      {kiesDilemmaNu}
      {stem}
    />
  {/if}
</section>
