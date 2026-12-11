<script lang="ts">
  import "./teksten/spel-ui-lader";
  import { untrack } from "svelte";
  import type { WidmRecord } from "../core/widm";
  import {
    exporteerMolboekje,
    finaleSamenvatting,
    heeftMolboekjePin,
    leesMolboekjeState,
    maakMolboekjeState,
    mijnBoekje,
    molboekjeDefinitieVanWaarden,
    molboekjePinKlopt,
    molboekjeSamenvatting,
    noteerVerdachte,
    resetMolboekjePin,
    stelMolboekjePinIn,
    type MolboekjeState,
  } from "../core/molboekje";
  import {
    bewaarMolboekjeState,
    molboekjeSessieVanSessie,
  } from "./molboekje-sessie";
  import {
    actieveSessie,
    bewaarSessie,
    bronVoor,
    hostcodeUitSessie,
  } from "./opdrachten-hulp";
  import MolboekjeHost from "./MolboekjeHost.svelte";
  import Paneel from "./Paneel.svelte";
  import { verwijderHostcode } from "./hostcode";
  import { t } from "../core/i18n";

  interface Props {
    waarden?: Record<string, unknown>;
    records?: readonly WidmRecord[];
  }

  let { waarden = {}, records = [] }: Props = $props();

  const eersteSessie = actieveSessie();
  const vasteHostcode = hostcodeUitSessie(eersteSessie) ?? "";
  let sessie = $state(eersteSessie);
  const spelers =
    eersteSessie?.spelers.map((speler) => speler.naam) ??
    [1, 2, 3].map((nummer) => t("spel.knop.speler", { nummer }));
  const bron = untrack(() => bronVoor(eersteSessie, "molboekje", waarden, records));
  const definitie = molboekjeDefinitieVanWaarden(bron.waarden, bron.records, {
    toolId: "molboekje",
    naam: "Molboekje",
    spelers,
  });
  const basis = maakMolboekjeState(definitie, spelers);
  const bewaard = eersteSessie
    ? molboekjeSessieVanSessie(eersteSessie)
    : undefined;
  let stand = $state<MolboekjeState>(
    bewaard ? leesMolboekjeState(basis, bewaard.state) : basis,
  );

  let vasthouder = $state(
    spelers[0] ?? t("spel.knop.speler", { nummer: 1 }),
  );
  let ronde = $state(1);
  let verdachte = $state(
    spelers.find((naam) => naam !== vasthouder) ?? spelers[0] ?? "",
  );
  let reden = $state("");
  let melding = $state("");
  let exportTekst = $state("");
  let modus = $state<"speler" | "spelleider">("speler");
  let ontgrendeld = $state<string | null>(null);
  let pin = $state("");
  let pinHerhaal = $state("");
  let pinMelding = $state("");
  let hostPin = $state("");
  let hostPinVoor = $state(spelers[0] ?? "");
  let hostMelding = $state("");
  let hostOntgrendeld = $state(false);

  let notities = $derived(mijnBoekje(stand, vasthouder));
  let samenvatting = $derived(molboekjeSamenvatting(stand));
  let finale = $derived(finaleSamenvatting(stand));
  let andereSpelers = $derived(
    spelers.filter((naam) => naam !== vasthouder),
  );
  let samenvattingZichtbaar = $derived.by(() => {
    if (definitie.samenvatting !== "Slim") return samenvatting.verdachten;
    const top = samenvatting.verdachten[0]?.aantal ?? 0;
    return top > 0
      ? samenvatting.verdachten.filter((verdachte) => verdachte.aantal === top)
      : [];
  });
  let perSpeler = $derived(
    Object.entries(stand.boekjes).map(([naam, notities]) => ({
      naam,
      aantal: notities.length,
    })),
  );
  let heeftPin = $derived(heeftMolboekjePin(stand, vasthouder));
  let isOntgrendeld = $derived(ontgrendeld === vasthouder);

  function bewaarState(nieuw: MolboekjeState): void {
    stand = nieuw;
    if (!sessie) return;
    sessie = bewaarMolboekjeState(sessie, nieuw);
    bewaarSessie(sessie);
  }

  function kiesVasthouder(naam: string): void {
    vasthouder = naam;
    verdachte = spelers.find((speler) => speler !== naam) ?? "";
    reden = "";
    exportTekst = "";
    ontgrendeld = null;
    pin = "";
    pinHerhaal = "";
    pinMelding = "";
  }

  function openBoekje(): void {
    if (isOntgrendeld) return;
    if (heeftPin) {
      if (!molboekjePinKlopt(stand, vasthouder, pin)) {
        pinMelding = t("spel.molboekje.pin.fout");
        return;
      }
      ontgrendeld = vasthouder;
      pin = "";
      pinMelding = "";
      return;
    }
    if (pin !== pinHerhaal) {
      pinMelding = t("spel.molboekje.pin.ongelijk");
      return;
    }
    const uitkomst = stelMolboekjePinIn(stand, vasthouder, pin, Date.now());
    if (!uitkomst.ok) {
      pinMelding = uitkomst.bericht ?? t("spel.molboekje.pin.instellen.fout");
      return;
    }
    ontgrendeld = vasthouder;
    pin = "";
    pinHerhaal = "";
    pinMelding = "";
    bewaarState(uitkomst.state);
    melding = t("spel.molboekje.geopend");
  }

  function stelPinVoor(): void {
    const uitkomst = stelMolboekjePinIn(
      stand,
      hostPinVoor,
      hostPin,
      Date.now(),
    );
    if (!uitkomst.ok) {
      hostMelding = uitkomst.bericht ?? t("spel.molboekje.pin.instellen.fout");
      return;
    }
    bewaarState(uitkomst.state);
    hostPin = "";
    hostMelding = t("spel.molboekje.host.pin.gezet", { naam: hostPinVoor });
  }

  function wijzigHostcode(): void {
    if (
      typeof window !== "undefined" &&
      !window.confirm(t("spel.molboekje.hostcode.confirm"))
    ) {
      return;
    }
    verwijderHostcode();
    hostOntgrendeld = false;
  }

  function resetPinVoor(naam: string): void {
    if (
      typeof window !== "undefined" &&
      !window.confirm(t("spel.molboekje.pin.reset.confirm", { naam }))
    ) {
      return;
    }
    const uitkomst = resetMolboekjePin(stand, naam, Date.now());
    if (!uitkomst.ok) {
      hostMelding = uitkomst.bericht ?? t("spel.molboekje.pin.reset.fout");
      return;
    }
    if (vasthouder === naam) ontgrendeld = null;
    bewaarState(uitkomst.state);
    hostMelding = t("spel.molboekje.pin.reset.klaar", { naam });
  }

  function bewaarNotitie(): void {
    if (!isOntgrendeld) {
      melding = t("spel.molboekje.notitie.open");
      return;
    }
    const uitkomst = noteerVerdachte(
      stand,
      definitie,
      vasthouder,
      verdachte,
      ronde,
      reden,
      Date.now(),
    );
    if (!uitkomst.ok) {
      melding = uitkomst.bericht ?? t("spel.molboekje.notitie.fout");
      return;
    }
    melding = t("spel.molboekje.notitie.bewaard");
    reden = "";
    bewaarState(uitkomst.state);
  }

  function exporteer(): void {
    if (!isOntgrendeld) {
      melding = t("spel.molboekje.notitie.open");
      return;
    }
    const tekst = exporteerMolboekje(stand, vasthouder);
    exportTekst = tekst;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(tekst).catch(() => {
        // De tekst staat ook op het scherm.
      });
    }
  }

  function kiesModus(nieuw: "speler" | "spelleider"): void {
    modus = nieuw;
    melding = "";
    exportTekst = "";
    ontgrendeld = null;
    pin = "";
    pinHerhaal = "";
    pinMelding = "";
    hostPin = "";
    hostMelding = "";
    hostOntgrendeld = false;
  }
  import "./styles/molboekje-view.css";
</script>

<section class="opdracht">
  <header class="kop">
    <div>
      <p class="meta">{t("spel.molboekje.meta")}</p>
      <h1>{definitie.naam}</h1>
      <p>{t("spel.molboekje.intro")}</p>
    </div>
  </header>

  <nav class="modus" aria-label={t("spel.molboekje.kies.rol")}>
    <button
      class="modus-knop"
      class:gekozen={modus === "speler"}
      type="button"
      aria-pressed={modus === "speler"}
      onclick={() => kiesModus("speler")}
    >{t("spel.molboekje.speler")}</button>
    <button
      class="modus-knop"
      class:gekozen={modus === "spelleider"}
      type="button"
      aria-pressed={modus === "spelleider"}
      onclick={() => kiesModus("spelleider")}
    >{t("spel.molboekje.spelleider")}</button>
  </nav>

  {#if modus === "speler"}
  <Paneel klasse="paneel" titel={t("spel.molboekje.vanwie")}>
    <div class="spelers">
      {#each spelers as naam (naam)}
        <button
          class="speler"
          class:gekozen={naam === vasthouder}
          type="button"
          onclick={() => kiesVasthouder(naam)}
        >{naam}</button>
      {/each}
    </div>
    <p class="meta">
      {t("spel.molboekje.geef.telefoon", { naam: vasthouder })}
    </p>
  </Paneel>

  {#if !isOntgrendeld}
    <Paneel
      klasse="paneel"
      titel={heeftPin
        ? t("spel.molboekje.open.titel")
        : t("spel.molboekje.kies.pin.titel")}
    >
      <p class="meta">
        {heeftPin
          ? t("spel.molboekje.open.uitleg", { naam: vasthouder })
          : t("spel.molboekje.kies.pin.uitleg", { naam: vasthouder })}
      </p>
      <div class="formulier">
        <label class="veld">
          <span>{t("spel.molboekje.pincode")}</span>
          <input
            type="password"
            inputmode="numeric"
            autocomplete="off"
            maxlength="4"
            bind:value={pin}
            onkeydown={(event) => {
              if (event.key === "Enter") openBoekje();
            }}
          />
        </label>
        {#if !heeftPin}
          <label class="veld">
            <span>{t("spel.molboekje.herhaal")}</span>
            <input
              type="password"
              inputmode="numeric"
              autocomplete="off"
              maxlength="4"
              bind:value={pinHerhaal}
              onkeydown={(event) => {
                if (event.key === "Enter") openBoekje();
              }}
            />
          </label>
        {/if}
      </div>
      <div class="acties">
        <button class="knop knop--primair" type="button" onclick={openBoekje}>
          {t("spel.molboekje.open.knop")}
        </button>
      </div>
      {#if pinMelding}
        <p class="melding" role="status">{pinMelding}</p>
      {/if}
    </Paneel>
  {:else}
    <Paneel
      klasse="paneel"
      titel={t("spel.molboekje.notitie.titel", { naam: vasthouder })}
    >
    <div class="formulier">
      <label class="veld">
        <span>{t("spel.molboekje.ronde")}</span>
        <select bind:value={ronde}>
          {#each definitie.rondes as item, index (item.id)}
            <option value={index + 1}>{item.naam}</option>
          {/each}
        </select>
      </label>
      <label class="veld">
        <span>{t("spel.molboekje.verdenk")}</span>
        <select bind:value={verdachte}>
          {#each andereSpelers as naam (naam)}
            <option value={naam}>{naam}</option>
          {/each}
        </select>
      </label>
      {#if definitie.reden}
        <label class="veld veld--breed">
          <span>{t("spel.molboekje.waarom")}</span>
          <input
            type="text"
            bind:value={reden}
            maxlength="500"
            placeholder={t("spel.molboekje.waarom.placeholder")}
            onkeydown={(event) => {
              if (event.key === "Enter") bewaarNotitie();
            }}
          />
        </label>
      {/if}
    </div>
    <div class="acties">
      <button class="knop knop--primair" type="button" onclick={bewaarNotitie}>
        {t("spel.molboekje.bewaar")}
      </button>
    </div>
    {#if melding}
      <p class="melding" role="status">{melding}</p>
    {/if}
  </Paneel>

  <Paneel klasse="paneel" titel={t("spel.molboekje.notities.titel")}>
    {#if notities.length === 0}
      <p>{t("spel.molboekje.notities.leeg")}</p>
    {:else}
      <ol class="lijst">
        {#each notities as notitie (notitie.id)}
          <li>
            <span class="ronde">{t("spel.molboekje.ronde.kort", { nummer: notitie.ronde })}</span>
            <strong>{notitie.verdachte}</strong>
            {#if notitie.reden}<span>{notitie.reden}</span>{/if}
          </li>
        {/each}
      </ol>
    {/if}
    {#if definitie.export}
      <div class="acties">
        <button class="knop" type="button" onclick={exporteer}>
          {t("spel.molboekje.export")}
        </button>
      </div>
      {#if exportTekst}
        <pre class="export">{exportTekst}</pre>
      {/if}
          {/if}
    </Paneel>
  {/if}

  {:else}
    <MolboekjeHost
      {vasteHostcode}
      bind:hostOntgrendeld
      bind:hostPin
      bind:hostPinVoor
      {hostMelding}
      {spelers}
      {stand}
      {definitie}
      {samenvatting}
      {samenvattingZichtbaar}
      {perSpeler}
      {finale}
      onVergrendel={() => (hostOntgrendeld = false)}
      onWijzigHostcode={wijzigHostcode}
      onStelPin={stelPinVoor}
      onResetPin={resetPinVoor}
    />
  {/if}
</section>
