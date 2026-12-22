<script lang="ts">
  import "./teksten/spel-ui-lader";
  import { onMount, untrack } from "svelte";
  import {
    PRODUCTIE_PRINT_SOORTEN,
    PRODUCTIE_TAAK_STATUSSEN,
    bibliotheekVoorLeeftijd,
    formatteerProductieDuur,
    groepsadvies,
    leeftijdsvariant,
    leesProductieState,
    maakBudget,
    maakMateriaallijst,
    maakProductiePrintHtml,
    maakProductieState,
    metProductieInstellingen,
    productieDefinitieVanPakket,
    productieWaarschuwingen,
    proefKlaar,
    proefStappen,
    samenvoegPapier,
    schrijfLogboek,
    schrijfTerugblik,
    startProef,
    voegPapierGroepToe,
    zetChecklist,
    zetProductieInstelling,
    zetProefStap,
    zetTaak,
    type ProductieInstelling,
    type ProductiePrintSoort,
    type ProductieState,
    type ProductieTaakStatus,
  } from "../core/productie";
  import type { Leeftijdsgroep } from "../core/bibliotheek";
  import { isLeeftijdsgroep } from "../core/bibliotheek";
  import { huidigThema } from "../core/thema";
  import {
    parseWidm,
    type WidmPakket,
    type WidmRecord,
    type WidmTool,
  } from "../core/widm";
  import { linkVoor } from "./router";
  import { t } from "../core/i18n";
  import {
    SESSIE_OPSLAG_SLEUTEL,
    leesSessieOpslag,
    bewaarSessieOpslag,
  } from "./sessie-opslag";
  import { standaardOpslag } from "./opslag-lagen";
  import { downloadTekst } from "./pakket-import";
  import {
    bewaarProductieState,
    productieSessieVanSessie,
    startProductieSessie,
  } from "./productie-sessie";
  import { laadProductieStand } from "./productie-view-hulp";
  import {
    bewaarGroepenState,
    groepenStateVanSessie,
    startGroepenSessie,
  } from "./groepen-sessie";
  import { werkPortofoonKanalenBij } from "./portofoon-sessie";
  import type { GroepenState } from "../core/groepen";
  import { maakProductieGroepen } from "./productie-groepen";
  import ProductieViewPlanning from "./ProductieViewPlanning.svelte";
  import ProductieViewUitvoering from "./ProductieViewUitvoering.svelte";
  import "./styles/productie.css";
  import "./styles/productie-uitvoering.css";
  import Paneel from "./Paneel.svelte";

  interface Props {
    waarden?: Record<string, unknown>;
    records?: readonly WidmRecord[];
    pakketTekst?: string;
  }

  let { waarden = {}, records = [], pakketTekst = "" }: Props = $props();

  const opslag = untrack(() => leesSessieOpslag());
  const sessie =
    opslag.sessies.find((item) => item.id === opslag.actief) ??
    opslag.sessies[0];
  const spelers = untrack(
    () => sessie?.spelers.map((speler) => speler.naam) ?? [],
  );

  const leegPakket: WidmPakket = {
    versie: 1,
    naam: "Productie",
    thema: "basis",
    spelers: [],
    opdrachten: [],
    extra: {},
    extraSecties: [],
  };

  function pakketVanTekst(tekst: string): WidmPakket {
    try {
      return parseWidm(tekst).pakket;
    } catch {
      return leegPakket;
    }
  }

  const bronTekst = untrack(() => sessie?.pakket.tekst ?? pakketTekst ?? "");
  const pakket = untrack(() =>
    bronTekst ? pakketVanTekst(bronTekst) : leegPakket,
  );
  const eigenTool: WidmTool = untrack(() => ({
    id: "productie",
    type: "productie",
    typeNaam: "Productie",
    naam: "Productie",
    waarden: { ...waarden },
    records: [...records],
    extra: {},
  }));
  const definitie = untrack(() =>
    productieDefinitieVanPakket(
      pakket,
      bronTekst ? undefined : eigenTool,
    ),
  );
  const basis = maakProductieState(definitie, {
    sessieId: sessie?.id ?? "",
    nu: Date.now(),
  });
  const sleutel = `pqwidm:v1:productie:${sessie?.id ?? "los"}`;

  const beginstand = laadProductieStand(basis, sessie, sleutel);
  let stand = $state<ProductieState>(beginstand);
  let tab = $state("draaiboek");
  let melding = $state("");
  let opslagFout = $state(false);

  let leeftijd = $state<Leeftijdsgroep>(untrack(() => definitie.leeftijd));
  let printNamen = $state(untrack(() => !definitie.privacy));
  let papierGroep = $state("");
  let papierScore = $state(0);
  let papierNotitie = $state("");
  let groepen = $state<GroepenState | null>(
    untrack(() => groepenStateVanSessie(sessie) ?? null),
  );
  onMount(() => {
    function opOpslag(event: StorageEvent): void {
      if (event.key !== SESSIE_OPSLAG_SLEUTEL) return;
      const opnieuw = groepenStateVanSessie(
        leesSessieOpslag().sessies.find((item) => item.id === sessie?.id),
      );
      if (opnieuw) groepen = opnieuw;
    }
    window.addEventListener("storage", opOpslag);
    return () => window.removeEventListener("storage", opOpslag);
  });

  const variant = $derived(leeftijdsvariant(leeftijd));
  const bibliotheekAantal = $derived(bibliotheekVoorLeeftijd(leeftijd).length);
  const effectief = $derived(metProductieInstellingen(definitie, stand));
  const advies = $derived(
    groepsadvies(effectief.groep || pakket.spelers.length),
  );
  const waarschuwingen = $derived(productieWaarschuwingen(effectief));
  const materiaal = maakMateriaallijst(definitie);
  const budget = maakBudget(definitie);
  const planning = (() => {
    let cursor = 0;
    return definitie.draaiboek.map((regel) => {
      const rij = {
        id: regel.id,
        naam: regel.naam,
        start: cursor,
        duur: regel.tijdMs ?? 0,
      };
      cursor += regel.tijdMs ?? 0;
      return rij;
    });
  })();
  const stappen = proefStappen();
  const printThema = (() => {
    const waardenThema = huidigThema()?.thema.waarden ?? {};
    return {
      accent: String(waardenThema.accent ?? "#1f5c40"),
      accentTekst: String(waardenThema["accent-tekst"] ?? "#ffffff"),
      achtergrond: String(waardenThema.papier ?? "#fffdf7"),
      tekst: String(waardenThema["papier-inkt"] ?? "#141414"),
    };
  })();


  let TABS = $derived.by((): readonly [string, string][] => [
    ["draaiboek", t("spel.productie.tab.draaiboek")],
    ["materiaal", t("spel.productie.tab.materiaal")],
    ["crew", t("spel.productie.tab.crew")],
    ["groepen", t("spel.productie.tab.groepen")],
    ["print", t("spel.productie.tab.print")],
    ["checklist", t("spel.productie.tab.checklist")],
    ["proef", t("spel.productie.tab.proef")],
    ["logboek", t("spel.productie.tab.logboek")],
  ]);

  function bewaar(): void {
    if (sessie) {
      const huidig = leesSessieOpslag();
      const inOpslag = huidig.sessies.find((item) => item.id === sessie.id);
      if (!inOpslag) {
        opslagFout = true;
        return;
      }
      const gestart = productieSessieVanSessie(inOpslag)
        ? inOpslag
        : startProductieSessie(inOpslag, definitie);
      const bijgewerkt = bewaarProductieState(gestart, stand);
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

  function zet(nieuw: ProductieState): void {
    if (nieuw === stand) return;
    stand = nieuw;
    melding = "";
    bewaar();
  }

  function zetAantal(veld: ProductieInstelling, waarde: number): void {
    if (!Number.isFinite(waarde)) return;
    zet(zetProductieInstelling(stand, veld, waarde));
  }

  function vinkChecklist(naam: string, aan: boolean): void {
    zet(zetChecklist(stand, naam, aan));
  }

  function kiesTaak(naam: string, waarde: string): void {
    if (
      waarde === "open" ||
      waarde === "bezig" ||
      waarde === "klaar"
    ) {
      zet(zetTaak(stand, naam, waarde as ProductieTaakStatus));
    }
  }

  function startDeProef(): void {
    zet(startProef(stand));
    melding = t("spel.productie.start.klaar");
  }

  function vinkProef(id: string, aan: boolean): void {
    zet(zetProefStap(stand, id, aan));
  }

  function voegGroepToe(): void {
    const groep = papierGroep.trim();
    if (!groep) {
      melding = t("spel.productie.groep.naam.nodig");
      return;
    }
    zet(
      voegPapierGroepToe(stand, {
        groep,
        score: papierScore,
        notitie: papierNotitie,
      }),
    );
    papierGroep = "";
    papierScore = 0;
    papierNotitie = "";
    melding = t("spel.productie.groep.klaar");
  }

  function voegSamen(): void {
    if (stand.papier.length === 0) {
      melding = t("spel.productie.papier.leeg");
      return;
    }
    zet(samenvoegPapier(stand));
    melding = t("spel.productie.papier.samengevoegd");
  }

  const groepActies = maakProductieGroepen({
    sessie: () => sessie,
    groepen: () => groepen,
    teams: () => stand.teams,
    zetGroepen: (nieuw) => (groepen = nieuw),
    melding: (tekst) => (melding = tekst),
    isOpslagFout: () => opslagFout,
    zetOpslagFout: (fout) => (opslagFout = fout),
  });
  const startGroepen = groepActies.start;
  const voegGroep = groepActies.voeg;
  const hernoem = groepActies.hernoem;
  const koppel = groepActies.koppel;
  const zetStand = groepActies.zetStand;
  const stap = groepActies.stap;
  const zetPapier = groepActies.zetPapier;
  const voegSamenMetPapier = groepActies.voegSamenMetPapier;
  const wijsSpeler = groepActies.wijsSpeler;
  const verwijder = groepActies.verwijder;

  function bewaarTerugblik(
    veld: "duurder" | "werkteNiet" | "volgendeKeer",
    waarde: string,
  ): void {
    stand = {
      ...stand,
      terugblik: { ...stand.terugblik, [veld]: waarde },
    };
    bewaar();
  }

  function exportLog(): void {
    downloadTekst(
      schrijfLogboek(stand),
      `logboek-${pakket.naam}`,
      "tekst",
    );
    melding = t("spel.productie.log.klaar");
  }

  function exportTerugblik(): void {
    downloadTekst(
      schrijfTerugblik(definitie, stand),
      `terugblik-${pakket.naam}`,
      "tekst",
    );
    melding = t("spel.productie.terugblik.klaar");
  }

  function print(soort: ProductiePrintSoort): void {
    const html = maakProductiePrintHtml(pakket, soort, {
      thema: printThema,
      nu: new Date().toISOString(),
      namen: printNamen,
    });
    const venster = window.open("", "_blank");
    if (!venster) {
      melding = t("spel.productie.print.popup");
      return;
    }
    venster.document.write(html);
    venster.document.close();
    venster.focus();
    venster.print();
  }

  function kiesLeeftijd(): void {
    try {
      sessionStorage.setItem("pqwidm:leeftijd", leeftijd);
    } catch {
      // De keuze geldt dan alleen op deze pagina.
    }
  }

  function openTweedeBediening(): void {
    const url = `${window.location.href.split("#")[0]}#/spelleider`;
    const venster = window.open(url, "_blank");
    if (!venster) {
      melding = t("spel.productie.tweede.popup");
    }
  }

  function statusLabel(status: ProductieTaakStatus): string {
    return status === "klaar"
      ? t("spel.productie.status.klaar")
      : status === "bezig"
        ? t("spel.productie.status.bezig")
        : t("spel.productie.status.open");
  }
</script>

<section class="productie" aria-labelledby="productie-kop">
  <header class="kop pagina-toneel op-nacht">
    <p class="meta">{t("spel.productie.meta")}</p>
    <h1 id="productie-kop">{definitie.naam}</h1>
    <p class="intro">
      {t("spel.productie.intro")}
      {#if definitie.locatie}{t("spel.productie.locatie", { locatie: definitie.locatie })}{/if}
    </p>
  </header>

  {#if melding}
    <p class="melding" role="status">{melding}</p>
  {/if}
  {#if opslagFout}
    <p class="melding fout" role="alert">
      {t("spel.productie.opslag.fout")}
    </p>
  {/if}

  {#if waarschuwingen.length}
    <Paneel
      klasse="vlak waarschuwingen"
      id="waarschuwing-kop"
      titel={t("spel.productie.let.op")}
    >
      <ul>
        {#each waarschuwingen as tekst}
          <li>{tekst}</li>
        {/each}
      </ul>
    </Paneel>
  {/if}

  {#if definitie.draaiboek.length === 0 && !definitie.heeftTool}
    <Paneel
      klasse="vlak leeg"
      id="leeg-kop"
      titel={t("spel.productie.leeg.titel")}
    >
      <p>{t("spel.productie.leeg.tekst")}</p>
      <a class="knop" href={linkVoor({ naam: "editor" })}>{t("spel.productie.leeg.knop")}</a>
    </Paneel>
  {/if}

  <div class="tabbladen" role="tablist" aria-label={t("spel.productie.tabs.label")}>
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

  <ProductieViewPlanning
    {tab}
    {definitie}
    {planning}
    {materiaal}
    {budget}
    {stand}
    bind:leeftijd
    {advies}
    {variant}
    {bibliotheekAantal}
    {groepen}
    {spelers}
    {zetAantal}
    {kiesLeeftijd}
    {openTweedeBediening}
    {statusLabel}
    {startGroepen}
    {voegGroep}
    {hernoem}
    {koppel}
    {zetStand}
    {stap}
    {zetPapier}
    {voegSamenMetPapier}
    {verwijder}
    {wijsSpeler}
    {print}
  />

  <ProductieViewUitvoering
    {tab}
    {definitie}
    {stand}
    bind:printNamen
    bind:papierGroep
    bind:papierScore
    bind:papierNotitie
    {stappen}
    {statusLabel}
    {print}
    {startDeProef}
    {vinkProef}
    {vinkChecklist}
    {kiesTaak}
    {bewaarTerugblik}
    {exportLog}
    {exportTerugblik}
    {voegGroepToe}
    {voegSamen}
  />
</section>

