<script lang="ts">
  import "./teksten/spel-ui-lader";
  import { untrack } from "svelte";
  import { t, type BerichtSleutel } from "../core/i18n";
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
  import SpellenTabsA from "./SpellenTabsA.svelte";
  import SpellenTabsB from "./SpellenTabsB.svelte";
  import { maakSysteemNamen, maakTabs } from "./spellen-view-hulp";
  import {
    formateerGeld,
    nieuweVeilingState,
    vulSpellenAan,
  } from "./spellen-view-acties";

  interface Props {
    waarden?: Record<string, unknown>;
    records?: readonly WidmRecord[];
    /** Welk los onderdeel deze pagina toont. `spellen` toont alles. */
    deel?: string;
  }

  let { waarden = {}, records = [], deel = "spellen" }: Props = $props();

  // De route kiest dit deel één keer. Binnen deze pagina verandert het niet.
  const beginDeel = untrack(() => deel);

  const DEEL_TAB: Record<string, string> = {
    pot: "geld",
    troeven: "bezit",
    afvallers: "afvallers",
    veiling: "veiling",
    koffers: "koffers",
    bommen: "bom",
    dilemma: "dilemma",
    jury: "jury",
  };
  const DEEL_TEKST: Record<string, { titel: BerichtSleutel; intro: BerichtSleutel }> =
    {
      pot: {
        titel: "spel.spellen.deel.pot.titel",
        intro: "spel.spellen.deel.pot.intro",
      },
      troeven: {
        titel: "spel.spellen.deel.troeven.titel",
        intro: "spel.spellen.deel.troeven.intro",
      },
      afvallers: {
        titel: "spel.spellen.deel.afvallers.titel",
        intro: "spel.spellen.deel.afvallers.intro",
      },
      veiling: {
        titel: "spel.spellen.deel.veiling.titel",
        intro: "spel.spellen.deel.veiling.intro",
      },
      koffers: {
        titel: "spel.spellen.deel.koffers.titel",
        intro: "spel.spellen.deel.koffers.intro",
      },
      bommen: {
        titel: "spel.spellen.deel.bommen.titel",
        intro: "spel.spellen.deel.bommen.intro",
      },
      dilemma: {
        titel: "spel.spellen.deel.dilemma.titel",
        intro: "spel.spellen.deel.dilemma.intro",
      },
      jury: {
        titel: "spel.spellen.deel.jury.titel",
        intro: "spel.spellen.deel.jury.intro",
      },
    };

  const isDeel = $derived(deel !== "spellen" && Boolean(DEEL_TAB[deel]));
  let tab = $state(DEEL_TAB[beginDeel] ?? "spel");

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
    const gezocht = DEEL_TAB[beginDeel] ? beginDeel : "spellen";
    for (const opdracht of resultaat.pakket.opdrachten) {
      const tool =
        opdracht.tools.find((item) => item.type === gezocht) ??
        opdracht.tools.find((item) => item.type === "spellen");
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
  const beginAfvallers = (() => {
    const waarde = bronWaarden.afvallers;
    if (Array.isArray(waarde)) {
      return waarde.filter((naam): naam is string => typeof naam === "string");
    }
    if (typeof waarde === "string" && waarde.trim()) {
      return waarde.split("|").map((naam) => naam.trim()).filter(Boolean);
    }
    return [];
  })();
  const definitie = spellenDefinitieVanWaarden(bronWaarden, bronRecords, {
    toolId: DEEL_TAB[beginDeel] ? beginDeel : "spellen",
    naam: "Spellen",
    spelers,
    teams,
    afgevallen: beginAfvallers,
    testPunten: 1,
  });
  const basis = maakSpellenState(definitie, {
    kas: 0,
    pot: sessie?.pot ?? 0,
  });
  // Alle losse onderdelen delen één stand. Zo blijft de pot overal gelijk.
  const sleutel = `pqwidm:v1:spellen:${sessie?.id ?? "los"}`;

  function laad(): SpellenState {
    try {
      const sessieStand = spellenSessieVanSessie(sessie);
      if (sessieStand) {
        return vulSpellenAan(leesSpellenState(basis, sessieStand.state), basis);
      }
      const ruw = standaardOpslag().lees(sleutel);
      if (ruw) return vulSpellenAan(leesSpellenState(basis, JSON.parse(ruw)), basis);
    } catch {
      // Een kapotte stand valt terug op de basis.
    }
    return basis;
  }

  const beginstand = migreerKasNaarPot(laad());
  let stand = $state<SpellenState>(beginstand);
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
  const deelTitel = $derived(
    isDeel
      ? (DEEL_TEKST[deel]?.titel ?? "spel.spellen.titel")
      : "spel.spellen.titel",
  );
  const deelIntro = $derived(
    isDeel
      ? (DEEL_TEKST[deel]?.intro ?? "spel.spellen.intro")
      : "spel.spellen.intro",
  );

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
  <header class="pagina-toneel op-nacht">
    <span class="meta">{t("spel.spellen.meta")}</span>
    <h1 id="spellen-kop">{t(deelTitel)}</h1>
    <p class="intro">{t(deelIntro)}</p>
  </header>

  {#if melding}
    <p class="melding" role="status">{melding}</p>
  {/if}
  {#if opslagFout}
    <p class="melding fout" role="alert">
      {t("spel.spellen.opslag.fout")}
    </p>
  {/if}

  {#if !isDeel}
    <div
      class="tabbladen"
      role="tablist"
      aria-label={t("spel.spellen.tabs.label")}
    >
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
  {/if}

  {#if tab === "spel" || tab === "bezit" || tab === "afvallers"}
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
