<script lang="ts">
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

  const PRINT_LABELS: Record<ProductiePrintSoort, string> = {
    draaiboek: "Draaiboek",
    pocket: "Pocket voor de spelleider",
    briefgeld: "Briefgeld",
    jokers: "Jokers",
    vrijstellingen: "Vrijstellingen",
    enveloppen: "Enveloppen",
    molboekjes: "Molboekjes",
    testformulieren: "Testformulieren",
    naamkaartjes: "Naamkaartjes",
    bordjes: "Bordjes",
    checklist: "Checklist",
  };

  const TABS: readonly [string, string][] = [
    ["draaiboek", "Draaiboek"],
    ["materiaal", "Materiaal en budget"],
    ["crew", "Crew en groep"],
    ["groepen", "Groepen en kanalen"],
    ["print", "Printcentrum"],
    ["checklist", "Checklist"],
    ["proef", "Proefdraaien"],
    ["logboek", "Logboek en terugblik"],
  ];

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
    melding = "De generale repetitie is gestart.";
  }

  function vinkProef(id: string, aan: boolean): void {
    zet(zetProefStap(stand, id, aan));
  }

  function voegGroepToe(): void {
    const groep = papierGroep.trim();
    if (!groep) {
      melding = "Vul een groepsnaam in.";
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
    melding = "De papieren groep staat klaar om samen te voegen.";
  }

  function voegSamen(): void {
    if (stand.papier.length === 0) {
      melding = "Er staat nog geen papieren groep klaar.";
      return;
    }
    zet(samenvoegPapier(stand));
    melding = "De papieren groepen zijn samengevoegd in het logboek.";
  }

  function bewaarGroepen(nieuw: GroepenState, regel?: string): void {
    if (!sessie) {
      melding = "Open eerst een sessie om groepen te bewaren.";
      return;
    }
    const huidig = leesSessieOpslag();
    const inOpslag = huidig.sessies.find((item) => item.id === sessie.id);
    if (!inOpslag) {
      opslagFout = true;
      melding = "De sessie staat niet meer in de opslag.";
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
      melding = "Open eerst een sessie. Zonder sessie heeft een groep geen kanaal.";
      return;
    }
    const huidig = leesSessieOpslag();
    const inOpslag = huidig.sessies.find((item) => item.id === sessie.id);
    if (!inOpslag) {
      opslagFout = true;
      melding = "De sessie staat niet meer in de opslag.";
      return;
    }
    const gestart = startGroepenSessie(inOpslag, Math.max(1, stand.teams));
    const state = groepenStateVanSessie(gestart);
    if (!state) {
      melding = "De groepen konden niet worden aangemaakt.";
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
    melding = `${state.groepen.length} groepen met elk een eigen kanaalnaam.`;
  }

  function voegGroep(naam: string, kanaal: string): boolean {
    if (!groepen) return false;
    const uitkomst = voegGroepToeKern(
      groepen,
      { naam, kanaal },
      sessie?.kamer ?? "pq-widm",
    );
    if (uitkomst.uitslag === "kanaalDubbel") {
      melding = "Die kanaalnaam is al van een andere groep.";
      return false;
    }
    if (uitkomst.uitslag === "vol") {
      melding = `Er passen maximaal ${MAX_GROEPEN} groepen in één avond.`;
      return false;
    }
    if (!uitkomst.groep) return false;
    bewaarGroepen(
      uitkomst.state,
      `Groep "${uitkomst.groep.naam}" toegevoegd met kanaal ${uitkomst.groep.kanaal}.`,
    );
    melding = `${uitkomst.groep.naam} heeft kanaalnaam ${uitkomst.groep.kanaal}.`;
    return true;
  }

  function hernoem(id: string, naam: string): boolean {
    if (!groepen) return false;
    const uitkomst = hernoemGroep(groepen, id, naam);
    if (uitkomst.uitslag === "leeg") {
      melding = "Vul een naam in.";
      return false;
    }
    if (!uitkomst.groep || uitkomst.state === groepen) return true;
    bewaarGroepen(
      uitkomst.state,
      `Groep hernoemd naar "${uitkomst.groep.naam}".`,
    );
    melding = `De groep heet nu ${uitkomst.groep.naam}.`;
    return true;
  }

  function koppel(id: string, kanaal: string): boolean {
    if (!groepen) return false;
    const uitkomst = koppelKanaal(groepen, id, kanaal);
    if (uitkomst.uitslag === "kanaalDubbel") {
      melding = "Die kanaalnaam is al van een andere groep.";
      return false;
    }
    if (uitkomst.uitslag === "leeg") {
      melding = "Vul een kanaal in.";
      return false;
    }
    if (!uitkomst.groep || uitkomst.state === groepen) return true;
    bewaarGroepen(
      uitkomst.state,
      `Groep "${uitkomst.groep.naam}" koppelt aan kanaalnaam ${uitkomst.groep.kanaal}.`,
    );
    melding = `De kanaalnaam is nu ${uitkomst.groep.kanaal}.`;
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
      `Groep "${groep?.naam ?? id}" gaat ${
        opPapier ? "op papier" : "weer online"
      } verder.`,
    );
    melding = opPapier
      ? "De groep gaat op papier verder. Voeg de punten later samen."
      : "De groep is weer online.";
  }

  function voegSamenMetPapier(id: string, punten: number): boolean {
    if (!groepen) return false;
    const nieuw = voegPapierSamen(groepen, id, punten);
    if (nieuw === groepen) return false;
    const groep = nieuw.groepen.find((item) => item.id === id);
    bewaarGroepen(
      nieuw,
      `Papier van "${groep?.naam ?? id}" samengevoegd: ${punten} punten.`,
    );
    melding = `De papieren punten van ${groep?.naam ?? "de groep"} staan erbij.`;
    return true;
  }

  function wijsSpeler(naam: string, groepId: string | null): void {
    if (!groepen) return;
    const uitkomst = wijsSpelerToe(groepen, naam, groepId);
    if (uitkomst.state === groepen) return;
    bewaarGroepen(
      uitkomst.state,
      uitkomst.groep
        ? `Speler "${naam}" gaat naar ${uitkomst.groep.naam}.`
        : `Speler "${naam}" heeft geen groep meer.`,
    );
    melding = uitkomst.groep
      ? `${naam} zit in ${uitkomst.groep.naam}.`
      : `${naam} heeft geen groep.`;
  }

  function verwijder(id: string): void {
    if (!groepen) return;
    const groep = groepen.groepen.find((item) => item.id === id);
    const nieuw = verwijderGroep(groepen, id);
    if (nieuw === groepen) return;
    bewaarGroepen(nieuw, `Groep "${groep?.naam ?? id}" verwijderd.`);
    melding = "De groep is verwijderd.";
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
    melding = "Het logboek is gedownload.";
  }

  function exportTerugblik(): void {
    downloadTekst(
      schrijfTerugblik(definitie, stand),
      `terugblik-${pakket.naam}`,
      "tekst",
    );
    melding = "De terugblik is gedownload.";
  }

  function print(soort: ProductiePrintSoort): void {
    const html = maakProductiePrintHtml(pakket, soort, {
      thema: printThema,
      nu: new Date().toISOString(),
      namen: printNamen,
    });
    const venster = window.open("", "_blank");
    if (!venster) {
      melding = "De browser houdt het printvenster tegen. Sta pop-ups toe.";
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
      melding = "De browser houdt het tweede venster tegen. Sta pop-ups toe.";
    }
  }

  function statusLabel(status: ProductieTaakStatus): string {
    return status === "klaar"
      ? "Klaar"
      : status === "bezig"
        ? "Bezig"
        : "Open";
  }
</script>

<section class="productie" aria-labelledby="productie-kop">
  <header class="kop">
    <p class="meta">Productie en organisatie</p>
    <h1 id="productie-kop">{definitie.naam}</h1>
    <p class="intro">
      Alles voor de voorbereiding: het draaiboek, het materiaal, de crew, de
      locatie, het budget, de print en de generale repetitie.
      {#if definitie.locatie}Locatie: {definitie.locatie}.{/if}
    </p>
  </header>

  {#if melding}
    <p class="melding" role="status">{melding}</p>
  {/if}
  {#if opslagFout}
    <p class="melding fout" role="alert">
      De productiestand kon niet worden bewaard. Exporteer je logboek voordat
      je de pagina sluit.
    </p>
  {/if}

  {#if waarschuwingen.length}
    <section class="vlak waarschuwingen" aria-labelledby="waarschuwing-kop">
      <h2 id="waarschuwing-kop">Let op</h2>
      <ul>
        {#each waarschuwingen as tekst}
          <li>{tekst}</li>
        {/each}
      </ul>
    </section>
  {/if}

  {#if definitie.draaiboek.length === 0 && !definitie.heeftTool}
    <section class="vlak leeg" aria-labelledby="leeg-kop">
      <h2 id="leeg-kop">Nog geen productie</h2>
      <p>
        Open een pakket met een Productie-blok. Of voeg een opdracht met een
        tijd, materiaal en crew toe in de editor.
      </p>
      <a class="knop" href={linkVoor({ naam: "editor" })}>Open de editor</a>
    </section>
  {/if}

  <div class="tabbladen" role="tablist" aria-label="Productieonderdelen">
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
          <h2 id="draaiboek-kop">Draaiboek</h2>
          <p class="muted">
            {definitie.draaiboek.length}
            {definitie.draaiboek.length === 1 ? "opdracht" : "opdrachten"}.
            De tijd telt op vanaf de start.
          </p>
        </div>
        <button class="knop" type="button" onclick={() => print("draaiboek")}>
          Print draaiboek
        </button>
      </div>
      {#if planning.length === 0}
        <p class="muted">Nog geen opdrachten in dit pakket.</p>
      {:else}
        <div class="tijdlijn">
          {#each definitie.draaiboek as regel, index (regel.id)}
            {@const rij = planning[index]!}
            <article class="opdracht">
              <div class="opdracht-kop">
                <p class="nummer">Opdracht {index + 1}</p>
                <h3>{regel.naam}</h3>
                <p class="muted">
                  Start na {formatteerProductieDuur(rij.start)} ·
                  {formatteerProductieDuur(rij.duur)}
                  {#if regel.binnen === false}· buiten{:else if regel.binnen === true}· binnen{/if}
                </p>
              </div>
              <div class="gegevens">
                <div>
                  <h4>Materiaal</h4>
                  {#if regel.materiaal.length}
                    <ul>
                      {#each regel.materiaal as item}<li>{item}</li>{/each}
                    </ul>
                  {:else}
                    <p class="muted">Nog niet ingevuld.</p>
                  {/if}
                </div>
                <div>
                  <h4>Crew</h4>
                  {#if regel.crew.length}
                    <ul>
                      {#each regel.crew as item}<li>{item}</li>{/each}
                    </ul>
                  {:else}
                    <p class="muted">Nog niet ingevuld.</p>
                  {/if}
                </div>
              </div>
              <div class="gegevens">
                <div>
                  <h4>Opzet</h4>
                  <p class="blok">{regel.opzet || "Nog niet ingevuld."}</p>
                </div>
                <div>
                  <h4>Binnenalternatief</h4>
                  <p class="blok">{regel.reserve || "Nog niet ingevuld."}</p>
                </div>
              </div>
              {#if regel.checklist.length || regel.print.length}
                <div class="chips">
                  {#each regel.checklist as item}<span class="chip">Check: {item}</span>{/each}
                  {#each regel.print as item}<span class="chip">Print: {item}</span>{/each}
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
      <h2 id="materiaal-kop">Materiaallijst</h2>
      <p class="muted">Alles wat je nodig hebt, per opdracht en met aantallen.</p>
      {#if materiaal.length === 0}
        <p class="muted">Nog geen materiaal ingevuld.</p>
      {:else}
        <div class="kaarten">
          {#each materiaal as regel}
            <article class="kaart">
              <p class="nummer">{regel.aantal}×</p>
              <h3>{regel.naam}</h3>
              {#if regel.waar}<p class="muted">Bewaarplaats: {regel.waar}</p>{/if}
              {#if regel.opdrachten.length}
                <p class="muted">Nodig bij: {regel.opdrachten.join(", ")}.</p>
              {/if}
              {#if regel.wie}<p class="muted">Verantwoordelijke: {regel.wie}.</p>{/if}
            </article>
          {/each}
        </div>
      {/if}
    </section>

    <section class="vlak" aria-labelledby="budget-kop">
      <h2 id="budget-kop">Budget</h2>
      <div class="cijfers">
        <div><span>Inkoop</span><strong>€ {budget.inkoop}</strong></div>
        <div><span>Dekking</span><strong>€ {budget.dekking}</strong></div>
        <div>
          <span>{budget.tekort > 0 ? "Tekort" : "Over"}</span>
          <strong class:gevaar={budget.tekort > 0}>€ {Math.abs(budget.rest)}</strong>
        </div>
      </div>
      <p class="muted">
        Het budget is € {budget.budget}. Dekkingsposten tellen mee. Vul je
        inkoop en dekking aan met Budgetpost-records.
      </p>
      {#if budget.posten.length}
        <ul class="lijst">
          {#each budget.posten as post}
            <li>
              <strong>{post.naam}</strong>
              <span>€ {post.bedrag} · {post.soort}</span>
            </li>
          {/each}
        </ul>
      {/if}
    </section>
  {/if}

  {#if tab === "crew"}
    <section class="vlak" aria-labelledby="groep-kop">
      <h2 id="groep-kop">Groep en leeftijd</h2>
      <p class="muted">
        Deze aantallen sturen het advies en de waarschuwingen. Ze staan in de
        sessie en blijven na een herlaad staan.
      </p>
      <div class="velden">
        <label>
          Grootte van de groep
          <input
            type="number"
            min="0"
            value={stand.groep}
            onchange={(event) =>
              zetAantal("groep", event.currentTarget.valueAsNumber)}
          />
        </label>
        <label>
          Teams
          <input
            type="number"
            min="0"
            value={stand.teams}
            onchange={(event) =>
              zetAantal("teams", event.currentTarget.valueAsNumber)}
          />
        </label>
        <label>
          Presentatoren
          <input
            type="number"
            min="1"
            value={stand.presentatoren}
            onchange={(event) =>
              zetAantal("presentatoren", event.currentTarget.valueAsNumber)}
          />
        </label>
        <label>
          Leeftijd
          <select bind:value={leeftijd} onchange={kiesLeeftijd}>
            <option value="8-12">8 tot 12</option>
            <option value="12-16">12 tot 16</option>
            <option value="16+">16 plus</option>
            <option value="18+">18 plus</option>
            <option value="familie">Familie</option>
          </select>
        </label>
      </div>
      <div class="advies">
        <p><strong>Advies:</strong> {advies.aanpak}</p>
        <p class="muted">
          {advies.teams} teams · {advies.spelleiders} spelleiders ·
          {advies.helpers} helpers.
        </p>
        {#if stand.teams !== advies.teams}
          <p class="muted">
            Het advies is {advies.teams} teams. Je koos {stand.teams}. De app
            blokkeert niets.
          </p>
        {/if}
        {#if stand.presentatoren < advies.spelleiders}
          <p class="muted">
            Het advies is {advies.spelleiders} spelleiders. Je koos
            {stand.presentatoren} presentatoren.
          </p>
        {/if}
        <p class="muted">{variant.toelichting}</p>
        <p class="muted">
          {bibliotheekAantal} kaarten uit de bibliotheek passen bij deze
          leeftijd. De keuze is een filter, geen blokkade.
        </p>
        <a class="knop" href={linkVoor({ naam: "tool", id: "opdrachten" })}>
          Bekijk de bibliotheek
        </a>
      </div>
    </section>

    <section class="vlak" aria-labelledby="crew-kop">
      <div class="vlak-kop">
        <div>
          <h2 id="crew-kop">Crew en presentatoren</h2>
          <p class="muted">Rollen, taken en telefoonnummers.</p>
        </div>
        <button class="knop" type="button" onclick={openTweedeBediening}>
          Open tweede bediening
        </button>
      </div>
      {#if definitie.crew.length === 0}
        <p class="muted">Nog geen crew ingevuld.</p>
      {:else}
        <div class="kaarten">
          {#each definitie.crew as lid}
            <article class="kaart">
              <p class="nummer">{lid.rol || "Crew"}</p>
              <h3>{lid.naam}</h3>
              {#if lid.telefoon}
                <a href={`tel:${lid.telefoon}`}>{lid.telefoon}</a>
              {/if}
              <p class="muted">Status: {statusLabel(lid.status)}.</p>
            </article>
          {/each}
        </div>
      {/if}
      <p class="muted">
        Een tweede presentator opent dezelfde sessie in een eigen venster. De
        sessie staat op dit apparaat, dus beide vensters zien dezelfde stand.
      </p>
    </section>

    <section class="vlak" aria-labelledby="locatie-kop">
      <h2 id="locatie-kop">Locatie en veiligheid</h2>
      <div class="gegevens">
        <div>
          <h4>Locatie</h4>
          <p>{definitie.locatie || "Nog niet ingevuld."}</p>
          {#if definitie.bereikbaarheid}<p class="muted">{definitie.bereikbaarheid}</p>{/if}
          {#if definitie.weer}<p class="muted">Weer: {definitie.weer}</p>{/if}
        </div>
        <div>
          <h4>Afspraken</h4>
          <p>EHBO: {definitie.ehbo || "Nog niet ingevuld."}</p>
          <p>Vergunning: {definitie.vergunning ? "geregeld" : "nog niet geregeld"}.</p>
          <p>Verzekering: {definitie.verzekering ? "geregeld" : "nog niet geregeld"}.</p>
        </div>
      </div>
      <h4>Noodplan</h4>
      <p class="blok">{definitie.noodplan || "Nog niet ingevuld."}</p>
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
      <h2 id="print-kop">Printcentrum</h2>
      <p class="muted">
        Elke print gebruikt het thema van de app. De app opent een printbare
        pagina met snij- en vouwhints.
      </p>
      <div class="printraster">
        {#each PRODUCTIE_PRINT_SOORTEN as soort}
          <button class="printknop" type="button" onclick={() => print(soort)}>
            <strong>{PRINT_LABELS[soort]}</strong>
            <span>
              {soort === "molboekjes"
                ? "A5, één per speler"
                : soort === "pocket"
                  ? "Klein formaat"
                  : "A4"}
            </span>
          </button>
        {/each}
      </div>
      <label class="printnamen">
        <input type="checkbox" bind:checked={printNamen} />
        <span>Namen op de molboekjes</span>
      </label>
      <p class="muted">
        Staat `Privacy => Ja` in je Productie-blok? Dan staan namen standaard
        uit. Je kunt ze hier alsnog aanzetten.
      </p>
    </section>
  {/if}

  {#if tab === "checklist"}
    <section class="vlak" aria-labelledby="taken-kop">
      <h2 id="taken-kop">Taken</h2>
      {#if definitie.taken.length === 0}
        <p class="muted">Nog geen taken. Voeg een Taak-record toe.</p>
      {:else}
        <div class="taken">
          {#each definitie.taken as taak}
            <div class="taak">
              <div>
                <strong>{taak.naam}</strong>
                <p class="muted">
                  {taak.wie || "Nog geen verantwoordelijke"}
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
          <h2 id="afvinken-kop">Afvinken</h2>
          <p class="muted">
            {Object.values(stand.checklist).filter(Boolean).length} van
            {Object.keys(stand.checklist).length} klaar.
          </p>
        </div>
        <button class="knop" type="button" onclick={() => print("checklist")}>
          Print checklist
        </button>
      </div>
      {#if Object.keys(stand.checklist).length === 0}
        <p class="muted">Nog geen checklistpunten.</p>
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
          <h2 id="proef-kop">Generale repetitie</h2>
          <p class="muted">
            Loop de avond droog door. Dezelfde tijden, dezelfde tools, zonder
            spelers.
          </p>
        </div>
        <button class="knop" type="button" onclick={startDeProef}>
          Start de proef
        </button>
      </div>
      <p class="muted">
        {stand.proef.gestartOp
          ? "De proef is gestart."
          : "De proef is nog niet gestart."}
        {proefKlaar(stand) ? "Alles is gedaan." : "Nog niet alles is gedaan."}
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
      <h2 id="terugblik-kop">Terugblik</h2>
      <p class="muted">Vul dit na de avond in. De antwoorden gaan mee in de export.</p>
      <label>
        Wat duurde langer?
        <textarea
          rows="3"
          value={stand.terugblik.duurder}
          onchange={(event) => bewaarTerugblik("duurder", event.currentTarget.value)}
        ></textarea>
      </label>
      <label>
        Wat werkte niet?
        <textarea
          rows="3"
          value={stand.terugblik.werkteNiet}
          onchange={(event) =>
            bewaarTerugblik("werkteNiet", event.currentTarget.value)}
        ></textarea>
      </label>
      <label>
        Wat doe je volgende keer anders?
        <textarea
          rows="3"
          value={stand.terugblik.volgendeKeer}
          onchange={(event) =>
            bewaarTerugblik("volgendeKeer", event.currentTarget.value)}
        ></textarea>
      </label>
      <div class="chips">
        <button class="knop" type="button" onclick={exportLog}>
          Exporteer logboek
        </button>
        <button type="button" onclick={exportTerugblik}>
          Exporteer terugblik
        </button>
      </div>
    </section>

    <section class="vlak" aria-labelledby="papier-kop">
      <h2 id="papier-kop">Papieren groep samenvoegen</h2>
      <p class="muted">
        Een groep zonder verbinding kan op papier verder. Vul het resultaat
        hier in en voeg het later toe aan het logboek.
      </p>
      <div class="velden">
        <label>
          Groep
          <input bind:value={papierGroep} placeholder="Team rood" />
        </label>
        <label>
          Score
          <input type="number" min="0" bind:value={papierScore} />
        </label>
        <label>
          Notitie
          <input bind:value={papierNotitie} placeholder="Papieren test" />
        </label>
      </div>
      <div class="chips">
        <button class="knop" type="button" onclick={voegGroepToe}>
          Voeg groep toe
        </button>
        <button type="button" onclick={voegSamen}>Voeg samen in het logboek</button>
      </div>
      {#if stand.papier.length}
        <ul class="lijst">
          {#each stand.papier as groep}
            <li>
              <strong>{groep.groep}</strong>
              <span>{groep.score} punten{groep.notitie ? ` · ${groep.notitie}` : ""}</span>
            </li>
          {/each}
        </ul>
      {/if}
    </section>

    <section class="vlak" aria-labelledby="log-kop">
      <h2 id="log-kop">Logboek</h2>
      <p class="muted">
        Elke afvinking en taakwissel komt hier. Exporteer het logboek als
        tekstbestand.
      </p>
      <ol class="log">
        {#each stand.log.slice(-20).reverse() as regel}
          <li>{regel.tekst}</li>
        {/each}
      </ol>
      {#if stand.log.length === 0}
        <p class="muted">Nog geen regels.</p>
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
