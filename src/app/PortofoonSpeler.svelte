<script lang="ts">
  import "./styles/portofoon-speler.css";
  import { t } from "../core/i18n";
  import {
    MAX_BERICHT_TEKENS,
    VERWIJDER_VENSTER_MS,
    type PortofoonBijlage,
    type PortofoonProjectie,
  } from "../core/portofoon";
  import { MEDIA_MAX_BYTES, mediaSoort } from "../core/media";
  import type { Verbindingsstatus } from "../core/verbinding";
  import { afleverTekst, tijd } from "./portofoon-speler-hulp";
  import "../tools/portofoon/teksten";

  interface Props {
    projectie: PortofoonProjectie;
    status: Verbindingsstatus;
    melding?: string;
    onStuur: (tekst: string, bijlage?: PortofoonBijlage) => void;
    onVerwijder: (id: string) => void;
    onGezien: (id: string) => void;
  }

  let {
    projectie,
    status,
    melding = "",
    onStuur,
    onVerwijder,
    onGezien,
  }: Props = $props();

  const MELDINGEN_SLEUTEL = "pqwidm:v1:portofoon-meldingen";

  let concept = $state("");
  let bijlage = $state<PortofoonBijlage | null>(null);
  let bijlageAlt = $state("");
  let bestandFout = $state("");
  let wachtOpAantal = $state<number | null>(null);
  let wachtendeTekst = $state("");
  let wachtendeBijlage = $state("");
  let wachtTimer: ReturnType<typeof setTimeout> | null = null;
  let wachtrij = $state<Array<{ tekst: string; tijd: number }>>([]);
  let nu = $state(Date.now());
  let live = $state("");
  let laatsteId = "";
  let laatsteGezienId = "";
  let meldingenAan = $state(false);
  let meldingStatus = $state("");

  const verbonden = $derived(status !== "offline" && status !== "verbroken");
  const gesloten = $derived(projectie.status === "gesloten");
  const gedempt = $derived(projectie.jij?.gedempt === true);
  const maxBereikt = $derived(projectie.jij?.magNog === 0);
  const zonderKanaal = $derived(
    projectie.kanaalActief && projectie.kanaalNaam === null,
  );
  const jij = $derived(projectie.jij);
  const tekens = $derived([...concept].length);
  const laatsteEigen = $derived(
    [...projectie.berichten].reverse().find((bericht) => bericht.eigen),
  );
  const kanSturen = $derived(
    !gesloten &&
      !gedempt &&
      !zonderKanaal &&
      !maxBereikt &&
      wachtOpAantal === null &&
      (concept.trim().length > 0 || bijlage !== null) &&
      tekens <= MAX_BERICHT_TEKENS &&
      (!bijlage || bijlageAlt.trim().length > 0),
  );
  const eersteEerder = $derived(
    projectie.berichten.findIndex((bericht) => bericht.eerder),
  );

  $effect(() => {
    const id = window.setInterval(() => {
      nu = Date.now();
    }, 15000);
    return () => window.clearInterval(id);
  });

  $effect(() => {
    const laatste = projectie.berichten.at(-1);
    if (!laatste || laatste.id === laatsteId) return;
    laatsteId = laatste.id;
    live = laatste.eigen
      ? t("portofoon.speler.eigenBericht")
      : `${laatste.van ?? t("portofoon.speler.anoniem")}: ${laatste.tekst}`;
    if (meldingenAan && document.hidden && !laatste.eigen) {
      try {
        new Notification(t("portofoon.speler.titel"), {
          body: laatste.van
            ? `${laatste.van}: ${laatste.tekst}`
            : laatste.tekst,
          tag: "pq-widm-portofoon",
        });
      } catch {
        // Een browser zonder meldingen slaat dit gewoon over.
      }
    }
  });

  $effect(() => {
    const laatste = projectie.berichten.at(-1);
    if (!laatste || laatste.id === laatsteGezienId) return;
    laatsteGezienId = laatste.id;
    onGezien(laatste.id);
  });

  $effect(() => {
    if (wachtOpAantal === null) return;
    if ((jij?.aantal ?? 0) >= wachtOpAantal) {
      if (concept.trim() === wachtendeTekst.trim()) concept = "";
      if (wachtendeBijlage) {
        bijlage = null;
        bijlageAlt = "";
      }
      wachtendeTekst = "";
      wachtendeBijlage = "";
      wachtOpAantal = null;
      if (wachtTimer) clearTimeout(wachtTimer);
      wachtTimer = null;
    }
  });

  $effect(() => {
    if (melding) {
      wachtOpAantal = null;
      wachtendeTekst = "";
      wachtendeBijlage = "";
      if (wachtTimer) clearTimeout(wachtTimer);
      wachtTimer = null;
    }
  });

  $effect(() => {
    try {
      meldingenAan =
        localStorage.getItem(MELDINGEN_SLEUTEL) === "1" &&
        typeof Notification !== "undefined" &&
        Notification.permission === "granted";
    } catch {
      meldingenAan = false;
    }
  });

  $effect(() => {
    if (!verbonden || wachtrij.length === 0 || wachtOpAantal !== null) {
      return;
    }
    const timer = setTimeout(() => {
      const volgende = wachtrij[0];
      if (!volgende) return;
      wachtrij = wachtrij.slice(1);
      wachtendeTekst = volgende.tekst;
      wachtOpAantal = (jij?.aantal ?? 0) + 1;
      onStuur(volgende.tekst);
      startWachtTimer();
    }, 350);
    return () => clearTimeout(timer);
  });

  $effect(
    () => () => {
      if (wachtTimer) clearTimeout(wachtTimer);
      wachtTimer = null;
    },
  );

  function startWachtTimer(): void {
    if (wachtTimer) clearTimeout(wachtTimer);
    wachtTimer = setTimeout(() => {
      wachtOpAantal = null;
      wachtendeTekst = "";
      wachtTimer = null;
      live = t("portofoon.speler.geenBevestiging");
    }, 8000);
  }
  function kiesBestand(event: Event): void {
    bestandFout = "";
    const input = event.currentTarget as HTMLInputElement;
    const bestand = input.files?.[0];
    input.value = "";
    if (!bestand) return;
    const soort = mediaSoort(bestand.name);
    if (!soort || soort === "ondertitel") {
      bestandFout = t("kernui.portofoon.bestand.soort");
      return;
    }
    if (soort === "beeld" && !projectie.afbeeldingen) {
      bestandFout = t("kernui.portofoon.bestand.fotosUit");
      return;
    }
    if (soort === "video" && !projectie.video) {
      bestandFout = t("kernui.portofoon.bestand.videosUit");
      return;
    }
    if (soort === "audio" && !projectie.audio) {
      bestandFout = t("kernui.portofoon.bestand.audioUit");
      return;
    }
    if (bestand.size <= 0) {
      bestandFout = t("kernui.portofoon.bestand.leeg");
      return;
    }
    if (bestand.size > MEDIA_MAX_BYTES) {
      bestandFout = t("kernui.portofoon.bestand.teGroot");
      return;
    }
    bijlage = {
      bestandsnaam: bestand.name,
      type: bestand.type || "",
      bytes: bestand.size,
      alt: "",
    };
    bijlageAlt = "";
  }
  function wisBestand(): void {
    bijlage = null;
    bijlageAlt = "";
    bestandFout = "";
  }
  function verstuur(): void {
    if (bijlage && !bijlageAlt.trim()) {
      live = t("kernui.portofoon.bestand.beschrijvingNodig");
      return;
    }
    if (!kanSturen) {
      if (concept.trim().length === 0 && !bijlage) {
        live = t("portofoon.speler.leeg");
      }
      return;
    }
    if (!verbonden) {
      if (bijlage) {
        live = t("kernui.portofoon.bestand.nietVerbonden");
        return;
      }
      wachtrij = [
        ...wachtrij.slice(-9),
        { tekst: concept.trim(), tijd: Date.now() },
      ];
      concept = "";
      live = t("portofoon.speler.inWachtrij");
      return;
    }
    const tekst = concept.trim();
    const mee = bijlage ? { ...bijlage, alt: bijlageAlt.trim() } : undefined;
    wachtendeTekst = tekst;
    wachtendeBijlage = mee?.bestandsnaam ?? "";
    wachtOpAantal = (jij?.aantal ?? 0) + 1;
    onStuur(tekst, mee);
    startWachtTimer();
  }
  async function wisselMeldingen(): Promise<void> {
    if (typeof Notification === "undefined") return;
    try {
      if (Notification.permission !== "granted") {
        const keuze = await Notification.requestPermission();
        if (keuze !== "granted") {
          meldingStatus = t("portofoon.speler.meldingenGeweigerd");
          return;
        }
      }
      meldingenAan = !meldingenAan;
      localStorage.setItem(MELDINGEN_SLEUTEL, meldingenAan ? "1" : "0");
      meldingStatus = "";
    } catch {
      meldingStatus = t("portofoon.speler.meldingenGeweigerd");
    }
  }
  function toets(event: KeyboardEvent): void {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      verstuur();
    }
  }
  function magVerwijderen(id: string, waarde: number): boolean {
    return (
      !gesloten &&
      laatsteEigen?.id === id &&
      nu - waarde <= VERWIJDER_VENSTER_MS
    );
  }
</script>

<section class="portofoon-speler" aria-labelledby="portofoon-speler-kop">
  <div class="kop">
    <span class="meta">{t("portofoon.meta")}</span>
    <h2 id="portofoon-speler-kop">{t("portofoon.speler.titel")}</h2>
    {#if jij}
      <p class="jij">
        <span class="stip" style:--kleur={jij.kleur} aria-hidden="true">{jij.symbool}</span>
        <strong>{t("portofoon.speler.jij")}</strong>
        {#if projectie.anoniem}
          <span class="meta">{t("portofoon.paneel.anoniem")}</span>
        {/if}
      </p>
    {/if}
    {#if projectie.kanaalNaam}
      <p class="kanaal">
        {t("portofoon.speler.kanaal", { naam: projectie.kanaalNaam })}
      </p>
    {:else if projectie.kanaalActief}
      <p class="waarschuwing" role="status">
        {t("portofoon.speler.geenKanaal")}
      </p>
    {/if}
    {#if projectie.maxBerichten > 0 && jij && jij.magNog !== null}
      <p class="teller">
        {jij.magNog === 1
          ? t("portofoon.speler.nogEen")
          : t("portofoon.speler.nog", { aantal: jij.magNog })}
      </p>
    {/if}
    {#if typeof Notification !== "undefined"}
      <button
        class="knop melding-knop"
        type="button"
        onclick={wisselMeldingen}
      >{meldingenAan
        ? t("portofoon.speler.meldingenUit")
        : t("portofoon.speler.meldingenAan")}</button>
    {/if}
    {#if meldingStatus}
      <p class="meta" role="status">{meldingStatus}</p>
    {/if}
  </div>

  {#if gedempt}
    <p class="waarschuwing" role="status">{t("portofoon.speler.gedempt")}</p>
  {:else if gesloten}
    <p class="waarschuwing" role="status">{t("portofoon.speler.gesloten")}</p>
  {:else if !verbonden}
    <p class="waarschuwing" role="status">{t("portofoon.speler.offline")}</p>
  {:else if maxBereikt}
    <p class="waarschuwing" role="status">{t("portofoon.speler.op")}</p>
  {/if}

  {#if melding}
    <p class="melding" role="status">{melding}</p>
  {/if}

  {#if wachtrij.length > 0}
    <p class="melding" role="status">
      {t("portofoon.speler.wachtrij", { aantal: wachtrij.length })}
    </p>
  {/if}

  {#if projectie.berichten.length === 0 && !wachtendeTekst}
    <p class="leeg">{t("portofoon.speler.niks")}</p>
  {:else}
    <ol class="berichten" aria-label={t("portofoon.speler.titel")}>
      {#each projectie.berichten as bericht, index (bericht.id)}
        {#if bericht.eerder && index === eersteEerder}
          <li class="scheiding" aria-hidden="true">
            <span>{t("portofoon.speler.eerder")}</span>
          </li>
        {/if}
        <li
          class="bericht"
          class:eigen={bericht.eigen}
          class:systeem={bericht.soort === "systeem"}
        >
          {#if bericht.soort === "systeem"}
            <p class="systeemtekst">{bericht.tekst}</p>
          {:else}
            <span
              class="stip"
              style:--kleur={bericht.kleur ?? "var(--thema-tekst-zwak)"}
              aria-hidden="true">{bericht.symbool ?? "•"}</span>
            <div class="bubbel">
              <p class="berichtkop">
                <span class="naam">
                  {bericht.eigen
                    ? t("portofoon.speler.jij")
                    : (bericht.van ?? t("portofoon.speler.anoniem"))}
                </span>
                <time datetime={new Date(bericht.tijd).toISOString()}>{tijd(bericht.tijd)}</time>
                {#if bericht.eigen}
                  <span class="status">{afleverTekst(bericht)}</span>
                {/if}
                {#if magVerwijderen(bericht.id, bericht.tijd)}
                  <button
                    class="verwijder"
                    type="button"
                    aria-label={t("portofoon.speler.verwijder")}
                    onclick={() => onVerwijder(bericht.id)}
                  >×</button>
                {/if}
              </p>
              {#if bericht.tekst}<p class="tekst">{bericht.tekst}</p>{/if}
              {#if bericht.bijlage}
                <p class="bijlage">
                  <span class="bijlage-label">{t("kernui.portofoon.bestand.label")}</span>
                  <strong>{bericht.bijlage.bestandsnaam}</strong>
                  <span>{Math.max(1, Math.ceil(bericht.bijlage.bytes / 1024))} kB</span>
                  <span>{bericht.bijlage.alt}</span>
                </p>
              {/if}
            </div>
          {/if}
        </li>
      {/each}
      {#if wachtendeTekst}
        <li class="bericht eigen wachtend">
          <div class="bubbel">
            <p class="berichtkop">
              <span class="naam">{t("portofoon.speler.jij")}</span>
              <span class="status">{t("portofoon.speler.verzonden")}</span>
            </p>
            {#if wachtendeTekst}<p class="tekst">{wachtendeTekst}</p>{/if}
            {#if wachtendeBijlage}
              <p class="bijlage">
                {t("kernui.portofoon.bestand.met", { naam: wachtendeBijlage })}
              </p>
            {/if}
          </div>
        </li>
      {/if}
    </ol>
  {/if}

  <p class="live" role="status" aria-live="polite">{live}</p>

  {#if !gesloten}
    <form
      class="invoer"
      onsubmit={(event) => {
        event.preventDefault();
        verstuur();
      }}
    >
      <label for="portofoon-invoer">{t("portofoon.speler.placeholder")}</label>
      <textarea
        id="portofoon-invoer"
        bind:value={concept}
        rows="2"
        maxlength={MAX_BERICHT_TEKENS}
        placeholder={t("portofoon.speler.placeholder")}
        disabled={gedempt || maxBereikt || zonderKanaal}
        onkeydown={toets}
      ></textarea>
      {#if projectie.afbeeldingen || projectie.video || projectie.audio}
        <div class="bestand">
          <label class="knop bestand-knop">
            {t("kernui.portofoon.bestand.kiezen")}
            <input
              class="visueel-verborgen"
              type="file"
              accept={[
                projectie.afbeeldingen ? "image/*" : "",
                projectie.video ? "video/*" : "",
                projectie.audio ? "audio/*" : "",
              ]
                .filter(Boolean)
                .join(",")}
              onchange={kiesBestand}
              disabled={gedempt || maxBereikt || zonderKanaal || !verbonden}
            />
          </label>
          {#if bijlage}
            <div class="bestand-kaart">
              <p>
                <strong>{bijlage.bestandsnaam}</strong>
                <span>{Math.max(1, Math.ceil(bijlage.bytes / 1024))} kB</span>
              </p>
              <label for="portofoon-bijlage-alt">
                {t("kernui.portofoon.bestand.beschrijving")}
              </label>
              <input
                id="portofoon-bijlage-alt"
                bind:value={bijlageAlt}
                maxlength="200"
                placeholder={t("kernui.portofoon.bestand.voorbeeld")}
              />
              <button class="knop" type="button" onclick={wisBestand}>
                {t("kernui.portofoon.bestand.weghalen")}
              </button>
            </div>
          {/if}
          {#if bestandFout}
            <p class="bestand-fout" role="alert">{bestandFout}</p>
          {/if}
        </div>
      {/if}
      <div class="invoer-rij">
        <span class="tegenteller" class:bijna={tekens > MAX_BERICHT_TEKENS - 50}>
          {tekens}/{MAX_BERICHT_TEKENS}
        </span>
        <button class="knop knop--primair" type="submit" disabled={!kanSturen}>
          {t("portofoon.speler.stuur")}
        </button>
      </div>
    </form>
  {/if}
</section>
