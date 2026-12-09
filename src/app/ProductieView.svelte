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
  import {
    bewaarGroepenState,
    groepenStateVanSessie,
    startGroepenSessie,
  } from "./groepen-sessie";
  import { werkPortofoonKanalenBij } from "./portofoon-sessie";
  import GroepenPaneel from "./GroepenPaneel.svelte";
  import {
    MAX_GROEPEN,
    hernoemGroep,
    koppelKanaal,
    markeerPapier,
    telGroepOp,
    verwijderGroep,
    voegGroepToe as voegGroepToeKern,
    voegPapierSamen,
    wijsSpelerToe,
    zetGroepStand,
    type GroepenState,
  } from "../core/groepen";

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

  function laadStand(): ProductieState {
    try {
      const sessieStand = productieSessieVanSessie(sessie);
      if (sessieStand) return leesProductieState(basis, sessieStand.state);
      const ruw = standaardOpslag().lees(sleutel);
      if (ruw) return leesProductieState(basis, JSON.parse(ruw));
    } catch {
      // Een kapotte stand valt terug op de basis.
    }
    return basis;
  }

  const beginstand = laadStand();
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

  const PRINT_SLEUTELS = {
    draaiboek: "spel.productie.print.draaiboek.label",
    pocket: "spel.productie.print.pocket",
    briefgeld: "spel.productie.print.briefgeld",
    jokers: "spel.productie.print.jokers",
    vrijstellingen: "spel.productie.print.vrijstellingen",
    enveloppen: "spel.productie.print.enveloppen",
    molboekjes: "spel.productie.print.molboekjes",
    testformulieren: "spel.productie.print.testformulieren",
    naamkaartjes: "spel.productie.print.naamkaartjes",
    bordjes: "spel.productie.print.bordjes",
    checklist: "spel.productie.print.checklist",
  } as const;

  function printLabel(soort: ProductiePrintSoort): string {
    return t(PRINT_SLEUTELS[soort]);
  }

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

  function bewaarGroepen(nieuw: GroepenState, regel?: string): void {
    if (!sessie) {
      melding = t("spel.productie.sessie.nodig");
      return;
    }
    const huidig = leesSessieOpslag();
    const inOpslag = huidig.sessies.find((item) => item.id === sessie.id);
    if (!inOpslag) {
      opslagFout = true;
      melding = t("spel.productie.sessie.weg");
      return;
    }
    const metGroepen = bewaarGroepenState(inOpslag, nieuw, regel);
    const bijgewerkt = werkPortofoonKanalenBij(metGroepen, nieuw);
    const gelukt = bewaarSessieOpslag({
      ...huidig,
      sessies: huidig.sessies.map((item) =>
        item.id === bijgewerkt.id ? bijgewerkt : item,
      ),
    });
    opslagFout = !gelukt || opslagFout;
    groepen = nieuw;
    window.dispatchEvent(new Event("pq:sessies-bijgewerkt"));
  }

  function startGroepen(): void {
    if (!sessie) {
      melding = t("spel.productie.groepen.nodig");
      return;
    }
    const huidig = leesSessieOpslag();
    const inOpslag = huidig.sessies.find((item) => item.id === sessie.id);
    if (!inOpslag) {
      opslagFout = true;
      melding = t("spel.productie.sessie.weg");
      return;
    }
    const gestart = startGroepenSessie(inOpslag, Math.max(1, stand.teams));
    const state = groepenStateVanSessie(gestart);
    if (!state) {
      melding = t("spel.productie.groepen.fout");
      return;
    }
    const metKanalen = werkPortofoonKanalenBij(gestart, state);
    bewaarSessieOpslag({
      ...huidig,
      sessies: huidig.sessies.map((item) =>
        item.id === metKanalen.id ? metKanalen : item,
      ),
    });
    groepen = state;
    window.dispatchEvent(new Event("pq:sessies-bijgewerkt"));
    melding = t("spel.productie.groepen.klaar", { aantal: state.groepen.length });
  }

  function voegGroep(naam: string, kanaal: string): boolean {
    if (!groepen) return false;
    const uitkomst = voegGroepToeKern(
      groepen,
      { naam, kanaal },
      sessie?.kamer ?? "pq-widm",
    );
    if (uitkomst.uitslag === "kanaalDubbel") {
      melding = t("spel.productie.kanaal.dubbel");
      return false;
    }
    if (uitkomst.uitslag === "vol") {
      melding = t("spel.productie.groepen.vol", { maximum: MAX_GROEPEN });
      return false;
    }
    if (!uitkomst.groep) return false;
    bewaarGroepen(
      uitkomst.state,
      t("spel.productie.groep.toegevoegd", {
        naam: uitkomst.groep.naam,
        kanaal: uitkomst.groep.kanaal,
      }),
    );
    melding = t("spel.productie.groep.kanaal", {
      naam: uitkomst.groep.naam,
      kanaal: uitkomst.groep.kanaal,
    });
    return true;
  }

  function hernoem(id: string, naam: string): boolean {
    if (!groepen) return false;
    const uitkomst = hernoemGroep(groepen, id, naam);
    if (uitkomst.uitslag === "leeg") {
      melding = t("spel.productie.naam.nodig");
      return false;
    }
    if (!uitkomst.groep || uitkomst.state === groepen) return true;
    bewaarGroepen(
      uitkomst.state,
      t("spel.productie.groep.hernoemd", { naam: uitkomst.groep.naam }),
    );
    melding = t("spel.productie.groep.heet", { naam: uitkomst.groep.naam });
    return true;
  }

  function koppel(id: string, kanaal: string): boolean {
    if (!groepen) return false;
    const uitkomst = koppelKanaal(groepen, id, kanaal);
    if (uitkomst.uitslag === "kanaalDubbel") {
      melding = t("spel.productie.kanaal.dubbel");
      return false;
    }
    if (uitkomst.uitslag === "leeg") {
      melding = t("spel.productie.kanaal.nodig");
      return false;
    }
    if (!uitkomst.groep || uitkomst.state === groepen) return true;
    bewaarGroepen(
      uitkomst.state,
      t("spel.productie.groep.koppelt", {
        naam: uitkomst.groep.naam,
        kanaal: uitkomst.groep.kanaal,
      }),
    );
    melding = t("spel.productie.kanaal.nu", { kanaal: uitkomst.groep.kanaal });
    return true;
  }

  function zetStand(id: string, punten: number): void {
    if (!groepen) return;
    const nieuw = zetGroepStand(groepen, id, punten);
    if (nieuw !== groepen) bewaarGroepen(nieuw);
  }

  function stap(id: string, punten: number): void {
    if (!groepen) return;
    bewaarGroepen(telGroepOp(groepen, id, punten));
  }

  function zetPapier(id: string, opPapier: boolean): void {
    if (!groepen) return;
    const nieuw = markeerPapier(groepen, id, opPapier);
    if (nieuw === groepen) return;
    const groep = nieuw.groepen.find((item) => item.id === id);
    bewaarGroepen(
      nieuw,
      `${groep?.naam ?? id}: ${opPapier
        ? t("spel.groepen.papier.verder")
        : t("spel.groepen.online")}`,
    );
    melding = opPapier
      ? t("spel.productie.papier.verder")
      : t("spel.productie.weer.online");
  }

  function voegSamenMetPapier(id: string, punten: number): boolean {
    if (!groepen) return false;
    const nieuw = voegPapierSamen(groepen, id, punten);
    if (nieuw === groepen) return false;
    const groep = nieuw.groepen.find((item) => item.id === id);
    bewaarGroepen(
      nieuw,
      t("spel.productie.papier.samen.log", {
        naam: groep?.naam ?? id,
        punten,
      }),
    );
    melding = t("spel.productie.papier.samen.klaar", {
      naam: groep?.naam ?? id,
    });
    return true;
  }

  function wijsSpeler(naam: string, groepId: string | null): void {
    if (!groepen) return;
    const uitkomst = wijsSpelerToe(groepen, naam, groepId);
    if (uitkomst.state === groepen) return;
    bewaarGroepen(
      uitkomst.state,
      uitkomst.groep
        ? t("spel.productie.speler.naar", {
            naam,
            groep: uitkomst.groep.naam,
          })
        : t("spel.productie.speler.zonder", { naam }),
    );
    melding = uitkomst.groep
      ? t("spel.productie.speler.zit", { naam, groep: uitkomst.groep.naam })
      : t("spel.productie.speler.geen", { naam });
  }

  function verwijder(id: string): void {
    if (!groepen) return;
    const groep = groepen.groepen.find((item) => item.id === id);
    const nieuw = verwijderGroep(groepen, id);
    if (nieuw === groepen) return;
    bewaarGroepen(
      nieuw,
      t("spel.productie.groep.verwijderd", { naam: groep?.naam ?? id }),
    );
    melding = t("spel.productie.groep.weg");
  }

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
  <header class="kop">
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
    <section class="vlak waarschuwingen" aria-labelledby="waarschuwing-kop">
      <h2 id="waarschuwing-kop">{t("spel.productie.let.op")}</h2>
      <ul>
        {#each waarschuwingen as tekst}
          <li>{tekst}</li>
        {/each}
      </ul>
    </section>
  {/if}

  {#if definitie.draaiboek.length === 0 && !definitie.heeftTool}
    <section class="vlak leeg" aria-labelledby="leeg-kop">
      <h2 id="leeg-kop">{t("spel.productie.leeg.titel")}</h2>
      <p>{t("spel.productie.leeg.tekst")}</p>
      <a class="knop" href={linkVoor({ naam: "editor" })}>{t("spel.productie.leeg.knop")}</a>
    </section>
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

  {#if tab === "draaiboek"}
    <section class="vlak" aria-labelledby="draaiboek-kop">
      <div class="vlak-kop">
        <div>
          <h2 id="draaiboek-kop">{t("spel.productie.draaiboek.titel")}</h2>
          <p class="muted">
            {t("spel.productie.draaiboek.telling", {
              aantal: definitie.draaiboek.length,
            })}
          </p>
        </div>
        <button class="knop" type="button" onclick={() => print("draaiboek")}>
          {t("spel.productie.print.draaiboek")}
        </button>
      </div>
      {#if planning.length === 0}
        <p class="muted">{t("spel.productie.draaiboek.leeg")}</p>
      {:else}
        <div class="tijdlijn">
          {#each definitie.draaiboek as regel, index (regel.id)}
            {@const rij = planning[index]!}
            <article class="opdracht">
              <div class="opdracht-kop">
                <p class="nummer">{t("spel.productie.opdracht", { nummer: index + 1 })}</p>
                <h3>{regel.naam}</h3>
                <p class="muted">
                  {t("spel.productie.start.na", {
                    start: formatteerProductieDuur(rij.start),
                    duur: formatteerProductieDuur(rij.duur),
                  })}{#if regel.binnen === false}{t("spel.productie.buiten")}{:else if regel.binnen === true}{t("spel.productie.binnen")}{/if}
                </p>
              </div>
              <div class="gegevens">
                <div>
                  <h4>{t("spel.productie.materiaal")}</h4>
                  {#if regel.materiaal.length}
                    <ul>
                      {#each regel.materiaal as item}<li>{item}</li>{/each}
                    </ul>
                  {:else}
                    <p class="muted">{t("spel.productie.niet.ingevuld")}</p>
                  {/if}
                </div>
                <div>
                  <h4>{t("spel.productie.crew")}</h4>
                  {#if regel.crew.length}
                    <ul>
                      {#each regel.crew as item}<li>{item}</li>{/each}
                    </ul>
                  {:else}
                    <p class="muted">{t("spel.productie.niet.ingevuld")}</p>
                  {/if}
                </div>
              </div>
              <div class="gegevens">
                <div>
                  <h4>{t("spel.productie.opzet")}</h4>
                  <p class="blok">{regel.opzet || t("spel.productie.niet.ingevuld")}</p>
                </div>
                <div>
                  <h4>{t("spel.productie.binnenalternatief")}</h4>
                  <p class="blok">{regel.reserve || t("spel.productie.niet.ingevuld")}</p>
                </div>
              </div>
              {#if regel.checklist.length || regel.print.length}
                <div class="chips">
                  {#each regel.checklist as item}<span class="chip">{t("spel.productie.check", { item })}</span>{/each}
                  {#each regel.print as item}<span class="chip">{t("spel.productie.print.item", { item })}</span>{/each}
                </div>
              {/if}
            </article>
          {/each}
        </div>
      {/if}
    </section>
  {/if}

  {#if tab === "materiaal"}
    <section class="vlak" aria-labelledby="materiaal-kop">
      <h2 id="materiaal-kop">{t("spel.productie.materiaal.titel")}</h2>
      <p class="muted">{t("spel.productie.materiaal.uitleg")}</p>
      {#if materiaal.length === 0}
        <p class="muted">{t("spel.productie.materiaal.leeg")}</p>
      {:else}
        <div class="kaarten">
          {#each materiaal as regel}
            <article class="kaart">
              <p class="nummer">{regel.aantal}×</p>
              <h3>{regel.naam}</h3>
              {#if regel.waar}<p class="muted">{t("spel.productie.bewaarplaats", { waar: regel.waar })}</p>{/if}
              {#if regel.opdrachten.length}
                <p class="muted">{t("spel.productie.nodig.bij", {
                  opdrachten: regel.opdrachten.join(", "),
                })}</p>
              {/if}
              {#if regel.wie}<p class="muted">{t("spel.productie.verantwoordelijke", { wie: regel.wie })}</p>{/if}
            </article>
          {/each}
        </div>
      {/if}
    </section>

    <section class="vlak" aria-labelledby="budget-kop">
      <h2 id="budget-kop">{t("spel.productie.budget.titel")}</h2>
      <div class="cijfers">
        <div><span>{t("spel.productie.inkoop")}</span><strong>€ {budget.inkoop}</strong></div>
        <div><span>{t("spel.productie.dekking")}</span><strong>€ {budget.dekking}</strong></div>
        <div>
          <span>{budget.tekort > 0 ? t("spel.productie.tekort") : t("spel.productie.over")}</span>
          <strong class:gevaar={budget.tekort > 0}>€ {Math.abs(budget.rest)}</strong>
        </div>
      </div>
      <p class="muted">
        {t("spel.productie.budget.uitleg", { budget: budget.budget })}
      </p>
      {#if budget.posten.length}
        <ul class="lijst">
          {#each budget.posten as post}
            <li>
              <strong>{post.naam}</strong>
              <span>{t("spel.productie.post", { bedrag: post.bedrag, soort: post.soort })}</span>
            </li>
          {/each}
        </ul>
      {/if}
    </section>
  {/if}

  {#if tab === "crew"}
    <section class="vlak" aria-labelledby="groep-kop">
      <h2 id="groep-kop">{t("spel.productie.groep.titel")}</h2>
      <p class="muted">{t("spel.productie.groep.uitleg")}</p>
      <div class="velden">
        <label>
          {t("spel.productie.grootte")}
          <input
            type="number"
            min="0"
            value={stand.groep}
            onchange={(event) =>
              zetAantal("groep", event.currentTarget.valueAsNumber)}
          />
        </label>
        <label>
          {t("spel.productie.teams")}
          <input
            type="number"
            min="0"
            value={stand.teams}
            onchange={(event) =>
              zetAantal("teams", event.currentTarget.valueAsNumber)}
          />
        </label>
        <label>
          {t("spel.productie.presentatoren")}
          <input
            type="number"
            min="1"
            value={stand.presentatoren}
            onchange={(event) =>
              zetAantal("presentatoren", event.currentTarget.valueAsNumber)}
          />
        </label>
        <label>
          {t("spel.productie.leeftijd")}
          <select bind:value={leeftijd} onchange={kiesLeeftijd}>
            <option value="8-12">{t("spel.productie.leeftijd.8")}</option>
            <option value="12-16">{t("spel.productie.leeftijd.12")}</option>
            <option value="16+">{t("spel.productie.leeftijd.16")}</option>
            <option value="18+">{t("spel.productie.leeftijd.18")}</option>
            <option value="familie">{t("spel.productie.leeftijd.familie")}</option>
          </select>
        </label>
      </div>
      <div class="advies">
        <p><strong>{t("spel.productie.advies", { aanpak: advies.aanpak })}</strong></p>
        <p class="muted">
          {t("spel.productie.advies.telling", {
            teams: advies.teams,
            spelleiders: advies.spelleiders,
            helpers: advies.helpers,
          })}
        </p>
        {#if stand.teams !== advies.teams}
          <p class="muted">
            {t("spel.productie.advies.teams", {
              advies: advies.teams,
              gekozen: stand.teams,
            })}
          </p>
        {/if}
        {#if stand.presentatoren < advies.spelleiders}
          <p class="muted">
            {t("spel.productie.advies.spelleiders", {
              advies: advies.spelleiders,
              gekozen: stand.presentatoren,
            })}
          </p>
        {/if}
        <p class="muted">{variant.toelichting}</p>
        <p class="muted">
          {t("spel.productie.bibliotheek", { aantal: bibliotheekAantal })}
        </p>
        <a class="knop" href={linkVoor({ naam: "tool", id: "opdrachten" })}>
          {t("spel.productie.bekijk.bibliotheek")}
        </a>
      </div>
    </section>

    <section class="vlak" aria-labelledby="crew-kop">
      <div class="vlak-kop">
        <div>
          <h2 id="crew-kop">{t("spel.productie.crew.titel")}</h2>
          <p class="muted">{t("spel.productie.crew.uitleg")}</p>
        </div>
        <button class="knop" type="button" onclick={openTweedeBediening}>
          {t("spel.productie.tweede")}
        </button>
      </div>
      {#if definitie.crew.length === 0}
        <p class="muted">{t("spel.productie.crew.leeg")}</p>
      {:else}
        <div class="kaarten">
          {#each definitie.crew as lid}
            <article class="kaart">
              <p class="nummer">{lid.rol || t("spel.productie.crew.rol")}</p>
              <h3>{lid.naam}</h3>
              {#if lid.telefoon}
                <a href={`tel:${lid.telefoon}`}>{lid.telefoon}</a>
              {/if}
              <p class="muted">{t("spel.productie.status", { status: statusLabel(lid.status) })}</p>
            </article>
          {/each}
        </div>
      {/if}
      <p class="muted">{t("spel.productie.tweede.uitleg")}</p>
    </section>

    <section class="vlak" aria-labelledby="locatie-kop">
      <h2 id="locatie-kop">{t("spel.productie.locatie.titel")}</h2>
      <div class="gegevens">
        <div>
          <h4>{t("spel.productie.locatie.titel")}</h4>
          <p>{definitie.locatie || t("spel.productie.niet.ingevuld")}</p>
          {#if definitie.bereikbaarheid}<p class="muted">{definitie.bereikbaarheid}</p>{/if}
          {#if definitie.weer}<p class="muted">{t("spel.productie.weer", { weer: definitie.weer })}</p>{/if}
        </div>
        <div>
          <h4>{t("spel.productie.afspraken")}</h4>
          <p>{t("spel.productie.ehbo", { ehbo: definitie.ehbo || t("spel.productie.niet.ingevuld") })}</p>
          <p>{t("spel.productie.vergunning", {
            status: definitie.vergunning
              ? t("spel.productie.geregeld")
              : t("spel.productie.niet.geregeld"),
          })}</p>
          <p>{t("spel.productie.verzekering", {
            status: definitie.verzekering
              ? t("spel.productie.geregeld")
              : t("spel.productie.niet.geregeld"),
          })}</p>
        </div>
      </div>
      <h4>{t("spel.productie.noodplan")}</h4>
      <p class="blok">{definitie.noodplan || t("spel.productie.niet.ingevuld")}</p>
    </section>
  {/if}

  {#if tab === "groepen"}
    <GroepenPaneel
      groepen={groepen}
      {spelers}
      teams={stand.teams}
      onStart={startGroepen}
      onVoeg={voegGroep}
      onHernoem={hernoem}
      onKoppel={koppel}
      onStand={zetStand}
      onStap={stap}
      onPapier={zetPapier}
      onSamenvoegen={voegSamenMetPapier}
      onVerwijder={verwijder}
      onWijsSpeler={wijsSpeler}
    />
  {/if}

  {#if tab === "print"}
    <section class="vlak" aria-labelledby="print-kop">
      <h2 id="print-kop">{t("spel.productie.print.titel")}</h2>
      <p class="muted">{t("spel.productie.print.uitleg")}</p>
      <div class="printraster">
        {#each PRODUCTIE_PRINT_SOORTEN as soort}
          <button class="printknop" type="button" onclick={() => print(soort)}>
            <strong>{printLabel(soort)}</strong>
            <span>
              {soort === "molboekjes"
                ? t("spel.productie.print.a5")
                : soort === "pocket"
                  ? t("spel.productie.print.klein")
                  : t("spel.productie.print.a4")}
            </span>
          </button>
        {/each}
      </div>
      <label class="printnamen">
        <input type="checkbox" bind:checked={printNamen} />
        <span>{t("spel.productie.print.namen")}</span>
      </label>
      <p class="muted">{t("spel.productie.print.uitleg2")}</p>
    </section>
  {/if}

  {#if tab === "checklist"}
    <section class="vlak" aria-labelledby="taken-kop">
      <h2 id="taken-kop">{t("spel.productie.taken.titel")}</h2>
      {#if definitie.taken.length === 0}
        <p class="muted">{t("spel.productie.taken.leeg")}</p>
      {:else}
        <div class="taken">
          {#each definitie.taken as taak}
            <div class="taak">
              <div>
                <strong>{taak.naam}</strong>
                <p class="muted">
                  {taak.wie || t("spel.productie.geen.verantwoordelijke")}
                  {#if taak.wanneer}· {taak.wanneer}{/if}
                </p>
              </div>
              <select
                value={stand.taken[taak.naam] ?? taak.status}
                onchange={(event) =>
                  kiesTaak(taak.naam, event.currentTarget.value)}
              >
                {#each PRODUCTIE_TAAK_STATUSSEN as status}
                  <option value={status}>{statusLabel(status)}</option>
                {/each}
              </select>
            </div>
          {/each}
        </div>
      {/if}
    </section>

    <section class="vlak" aria-labelledby="afvinken-kop">
      <div class="vlak-kop">
        <div>
          <h2 id="afvinken-kop">{t("spel.productie.afvinken.titel")}</h2>
          <p class="muted">
            {t("spel.productie.afvinken.telling", {
              klaar: Object.values(stand.checklist).filter(Boolean).length,
              totaal: Object.keys(stand.checklist).length,
            })}
          </p>
        </div>
        <button class="knop" type="button" onclick={() => print("checklist")}>
          {t("spel.productie.print.checklist.knop")}
        </button>
      </div>
      {#if Object.keys(stand.checklist).length === 0}
        <p class="muted">{t("spel.productie.checklist.leeg")}</p>
      {:else}
        <ul class="checks">
          {#each Object.entries(stand.checklist) as [naam, klaar]}
            <li>
              <label>
                <input
                  type="checkbox"
                  checked={klaar}
                  onchange={(event) =>
                    vinkChecklist(naam, event.currentTarget.checked)}
                />
                <span>{naam}</span>
              </label>
            </li>
          {/each}
        </ul>
      {/if}
    </section>
  {/if}

  {#if tab === "proef"}
    <section class="vlak" aria-labelledby="proef-kop">
      <div class="vlak-kop">
        <div>
          <h2 id="proef-kop">{t("spel.productie.proef.titel")}</h2>
          <p class="muted">{t("spel.productie.proef.uitleg")}</p>
        </div>
        <button class="knop" type="button" onclick={startDeProef}>
          {t("spel.productie.start.proef")}
        </button>
      </div>
      <p class="muted">
        {stand.proef.gestartOp
          ? t("spel.productie.proef.gestart")
          : t("spel.productie.proef.niet.gestart")}
        {proefKlaar(stand)
          ? t("spel.productie.proef.klaar")
          : t("spel.productie.proef.niet.klaar")}
      </p>
      <ul class="checks">
        {#each stappen as stap}
          <li>
            <label>
              <input
                type="checkbox"
                checked={stand.proef.stappen[stap.id] ?? false}
                onchange={(event) =>
                  vinkProef(stap.id, event.currentTarget.checked)}
              />
              <span>{stap.label}</span>
            </label>
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  {#if tab === "logboek"}
    <section class="vlak" aria-labelledby="terugblik-kop">
      <h2 id="terugblik-kop">{t("spel.productie.terugblik.titel")}</h2>
      <p class="muted">{t("spel.productie.terugblik.uitleg")}</p>
      <label>
        {t("spel.productie.duurder")}
        <textarea
          rows="3"
          value={stand.terugblik.duurder}
          onchange={(event) => bewaarTerugblik("duurder", event.currentTarget.value)}
        ></textarea>
      </label>
      <label>
        {t("spel.productie.werkte.niet")}
        <textarea
          rows="3"
          value={stand.terugblik.werkteNiet}
          onchange={(event) =>
            bewaarTerugblik("werkteNiet", event.currentTarget.value)}
        ></textarea>
      </label>
      <label>
        {t("spel.productie.volgende.keer")}
        <textarea
          rows="3"
          value={stand.terugblik.volgendeKeer}
          onchange={(event) =>
            bewaarTerugblik("volgendeKeer", event.currentTarget.value)}
        ></textarea>
      </label>
      <div class="chips">
        <button class="knop" type="button" onclick={exportLog}>
          {t("spel.productie.export.log")}
        </button>
        <button type="button" onclick={exportTerugblik}>
          {t("spel.productie.export.terugblik")}
        </button>
      </div>
    </section>

    <section class="vlak" aria-labelledby="papier-kop">
      <h2 id="papier-kop">{t("spel.productie.papier.titel")}</h2>
      <p class="muted">{t("spel.productie.papier.uitleg")}</p>
      <div class="velden">
        <label>
          {t("spel.productie.groep")}
          <input bind:value={papierGroep} placeholder={t("spel.groepen.nieuw.placeholder")} />
        </label>
        <label>
          {t("spel.productie.score")}
          <input type="number" min="0" bind:value={papierScore} />
        </label>
        <label>
          {t("spel.productie.notitie")}
          <input bind:value={papierNotitie} placeholder={t("spel.productie.papier.placeholder")} />
        </label>
      </div>
      <div class="chips">
        <button class="knop" type="button" onclick={voegGroepToe}>
          {t("spel.productie.voeg.groep")}
        </button>
        <button type="button" onclick={voegSamen}>{t("spel.productie.voeg.samen")}</button>
      </div>
      {#if stand.papier.length}
        <ul class="lijst">
          {#each stand.papier as groep}
            <li>
              <strong>{groep.groep}</strong>
              <span>{t("spel.productie.punten", { aantal: groep.score })}{groep.notitie ? ` · ${groep.notitie}` : ""}</span>
            </li>
          {/each}
        </ul>
      {/if}
    </section>

    <section class="vlak" aria-labelledby="log-kop">
      <h2 id="log-kop">{t("spel.productie.log.titel")}</h2>
      <p class="muted">{t("spel.productie.log.uitleg")}</p>
      <ol class="log">
        {#each stand.log.slice(-20).reverse() as regel}
          <li>{regel.tekst}</li>
        {/each}
      </ol>
      {#if stand.log.length === 0}
        <p class="muted">{t("spel.productie.log.leeg")}</p>
      {/if}
    </section>
  {/if}
</section>

<style>
  .productie {
    display: grid;
    gap: 1.75rem;
    max-inline-size: 76rem;
    margin-inline: auto;
    min-inline-size: 0;
  }

  .kop h1 {
    margin: 0.2rem 0 0.5rem;
    font-size: clamp(2rem, 5vw, 2.75rem);
  }

  .intro,
  .muted {
    margin: 0;
    color: var(--thema-tekst-zwak);
    line-height: 1.6;
  }

  .meta {
    margin: 0;
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.75rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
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
    gap: 1.25rem;
    padding: clamp(1.25rem, 3vw, 2rem);
    border: 1px solid var(--thema-lijn);
    border-radius: 1rem;
    background: var(--thema-paneel);
    min-inline-size: 0;
  }

  .vlak-kop {
    display: flex;
    flex-wrap: wrap;
    align-items: start;
    justify-content: space-between;
    gap: 1rem;
  }

  h2 {
    margin: 0;
    font-size: 1.4rem;
  }

  h3 {
    margin: 0;
    font-size: 1.15rem;
  }

  h4 {
    margin: 0 0 0.35rem;
    font-size: 0.85rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--thema-accent);
  }

  .tijdlijn {
    display: grid;
    gap: 1.25rem;
  }

  .opdracht {
    display: grid;
    gap: 1rem;
    padding: 1.25rem;
    border-inline-start: 4px solid var(--thema-accent);
    border-radius: 0.75rem;
    background: var(--thema-paneel-2);
    min-inline-size: 0;
  }

  .opdracht-kop h3 {
    margin-block: 0.2rem;
  }

  .nummer {
    margin: 0;
    color: var(--thema-accent);
    font-family: var(--thema-font-cijfers);
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .gegevens {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
    gap: 1rem;
  }

  .gegevens > div {
    min-inline-size: 0;
  }

  .gegevens ul,
  .lijst {
    margin: 0;
    padding-inline-start: 1.1rem;
    line-height: 1.6;
  }

  .blok {
    margin: 0;
    white-space: pre-line;
    line-height: 1.6;
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .chip {
    padding: 0.2rem 0.55rem;
    border-radius: 999px;
    background: var(--thema-accent-zacht);
    font-size: 0.8rem;
  }

  .kaarten {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
    gap: 1rem;
  }

  .kaart {
    display: grid;
    gap: 0.35rem;
    align-content: start;
    padding: 1rem;
    border-radius: 0.8rem;
    background: var(--thema-paneel-2);
    min-inline-size: 0;
  }

  .kaart h3 {
    margin: 0;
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
    font-size: 1.4rem;
  }

  .gevaar {
    color: var(--thema-gevaar);
  }

  .velden {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
    gap: 0.9rem;
  }

  label {
    display: grid;
    gap: 0.35rem;
    color: var(--thema-tekst-zwak);
    font-size: 0.9rem;
  }

  input,
  select,
  textarea {
    inline-size: 100%;
    min-inline-size: 0;
    box-sizing: border-box;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-veld);
    color: var(--thema-tekst);
    font: inherit;
    padding: 0.55rem 0.65rem;
  }

  input,
  select {
    min-block-size: 2.75rem;
  }

  textarea {
    resize: vertical;
  }

  .knop,
  .printknop,
  .chips button {
    min-block-size: 2.75rem;
    border: 1px solid var(--thema-accent);
    border-radius: 0.6rem;
    background: var(--thema-accent);
    color: var(--thema-accent-tekst);
    font: inherit;
    font-weight: 700;
    padding: 0.5rem 0.9rem;
    cursor: pointer;
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .chips button:not(.knop) {
    background: transparent;
    border-color: var(--thema-lijn);
    color: var(--thema-tekst);
    font-weight: 400;
  }

  .printraster {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
    gap: 0.8rem;
  }

  .printknop {
    display: grid;
    gap: 0.2rem;
    justify-items: start;
    text-align: start;
    background: var(--thema-paneel-2);
    color: var(--thema-tekst);
    border-color: var(--thema-lijn);
  }

  .printknop span {
    color: var(--thema-tekst-zwak);
    font-size: 0.8rem;
    font-weight: 400;
  }

  .printnamen {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    min-block-size: 2.75rem;
    color: var(--thema-tekst);
    font-size: 1rem;
  }

  .printnamen input {
    inline-size: 1.25rem;
    block-size: 1.25rem;
    min-block-size: 0;
  }

  .taken {
    display: grid;
    gap: 0.75rem;
  }

  .taak {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.9rem 1rem;
    border-radius: 0.7rem;
    background: var(--thema-paneel-2);
  }

  .taak > div {
    min-inline-size: 0;
  }

  .taak select {
    inline-size: auto;
  }

  .checks {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.4rem;
  }

  .checks label {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    min-block-size: 2.75rem;
    color: var(--thema-tekst);
    font-size: 1rem;
  }

  .checks input {
    inline-size: 1.25rem;
    block-size: 1.25rem;
    min-block-size: 0;
  }

  .log {
    display: grid;
    gap: 0.5rem;
    margin: 0;
    padding-inline-start: 1.1rem;
    line-height: 1.6;
  }

  .advies {
    display: grid;
    gap: 0.5rem;
    padding: 1rem;
    border-inline-start: 4px solid var(--thema-accent);
    border-radius: 0.6rem;
    background: var(--thema-paneel-2);
  }

  .advies p {
    margin: 0;
  }

  .advies .knop {
    justify-self: start;
  }

  .waarschuwingen {
    border-color: var(--thema-waarschuwing);
    background: color-mix(in srgb, var(--thema-waarschuwing) 12%, var(--thema-paneel));
  }

  .waarschuwingen ul {
    margin: 0;
    padding-inline-start: 1.1rem;
    display: grid;
    gap: 0.4rem;
  }

  .melding {
    margin: 0;
    padding: 0.9rem 1rem;
    border-inline-start: 4px solid var(--thema-accent);
    border-radius: 0.5rem;
    background: var(--thema-paneel-2);
  }

  .melding.fout {
    border-inline-start-color: var(--thema-gevaar);
  }

  .leeg {
    place-items: start;
  }

  @media (max-width: 480px) {
    .vlak {
      padding: 0.9rem;
    }

    .tabbladen button {
      flex: 1 1 auto;
    }

    .knop {
      inline-size: 100%;
    }
  }
</style>
