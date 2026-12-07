<script lang="ts">
  import { onMount } from "svelte";
  import { IMPORT_ACCEPT } from "../core/bestandsnamen";
  import type { WidmSessieBestand } from "../core/formaten/sessie";
  import { t } from "../core/i18n";
  import {
    beoordeelJoin,
    kamerSnapshot,
    maakKamer,
    type Bericht,
    type Deelnemer,
    type JoinVerzoek,
    type Kamer,
    type KamerDiagnose,
    type KamerRol,
    type LobbyDeelnemer,
    type Transport,
    type Verbindingsstatus,
  } from "../core/verbinding";
  import {
    apparaatId,
    bewaarToegelaten,
    bouwDeelLink,
    leesToegelaten,
    zorgKamerId,
  } from "./kamer-opslag";
  import { linkVoor, volgLink } from "./router";
  import type { SessieActie } from "./sessie-acties";
  import "./teksten/sessie";
  import "./teksten/verbinding";

  interface Props {
    sessie: WidmSessieBestand | null;
    alleenLokaal: boolean;
    onActie: (actie: SessieActie) => void;
    onScherm: () => void;
    onSpeler: () => void;
    onImport: (file: File) => void;
    onKamer: (sessieId: string, kamer: string) => void;
  }

  let {
    sessie,
    alleenLokaal,
    onActie,
    onScherm,
    onSpeler,
    onImport,
    onKamer,
  }: Props = $props();

  const STATUS_SLEUTEL = {
    offline: "verbinding.status.offline",
    zoeken: "verbinding.status.zoeken",
    verbonden: "verbinding.status.verbonden",
    verzwakt: "verbinding.status.verzwakt",
    verbroken: "verbinding.status.verbroken",
    opnieuw: "verbinding.status.opnieuw",
  } as const;

  const SESSIE_SLEUTEL = {
    nieuw: "sessie.status.nieuw",
    lobby: "sessie.status.lobby",
    actief: "sessie.status.actief",
    gepauzeerd: "sessie.status.gepauzeerd",
    afgerond: "sessie.status.afgerond",
    gearchiveerd: "sessie.status.gearchiveerd",
  } as const;

  let kamerId = $state("");
  let actieveId = "";
  let verbinding: Kamer | null = null;
  let opschonen: Array<() => void> = [];
  let status = $state<Verbindingsstatus>("offline");
  let coreDeelnemers = $state<Deelnemer[]>([]);
  let toegelaten = $state<LobbyDeelnemer[]>([]);
  let wachtrij = $state<JoinVerzoek[]>([]);
  let diagnose = $state<KamerDiagnose | null>(null);
  let qr = $state("");
  let deelLink = $state("");
  let gekopieerd = $state("");
  let proef = $state("");
  let bestandInvoer = $state<HTMLInputElement | null>(null);

  let sessieStatus = $derived(
    sessie ? t(SESSIE_SLEUTEL[sessie.status]) : "",
  );
  let statusLabel = $derived(t(STATUS_SLEUTEL[status]));

  $effect(() => {
    const huidig = sessie;
    if (!huidig) {
      if (actieveId) {
        actieveId = "";
        stopKamer();
      }
      return;
    }
    const id = zorgKamerId(huidig.id, huidig.kamer);
    if (huidig.kamer !== id) onKamer(huidig.id, id);
    if (id !== actieveId) {
      actieveId = id;
      startKamer(id);
    }
  });

  $effect(() => {
    if (!sessie || !verbinding) return;
    // Deze velden bepalen wanneer een nieuwe momentopname nodig is.
    void [
      sessie.naam,
      sessie.status,
      sessie.thema,
      sessie.spelers.length,
      sessie.resultaten.length,
    ];
    stuurStand();
  });

  onMount(() => () => stopKamer());

  function startKamer(id: string): void {
    stopKamer();
    kamerId = id;
    deelLink = bouwDeelLink({ naam: "speler" }, "speler", id);
    const kamer = maakKamer({
      id,
      rol: "spelleider",
      apparaat: apparaatId(),
      alleenLokaal,
    });
    verbinding = kamer;
    status = kamer.status();
    diagnose = kamer.diagnose();
    toegelaten = sessie ? leesToegelaten(sessie.id) : [];
    opschonen.push(
      kamer.opStatus((nieuw) => {
        status = nieuw;
        diagnose = kamer.diagnose();
        if (nieuw === "verbonden") setTimeout(stuurStand, 50);
      }),
    );
    opschonen.push(
      kamer.opDeelnemers((lijst) => {
        coreDeelnemers = lijst;
        koppelPeers(lijst);
      }),
    );
    opschonen.push(kamer.opBericht(verwerk));
    void maakQr(id);
  }

  function stopKamer(): void {
    for (const fn of opschonen) fn();
    opschonen = [];
    verbinding?.sluit();
    verbinding = null;
    coreDeelnemers = [];
    toegelaten = [];
    wachtrij = [];
    status = "offline";
    diagnose = null;
    qr = "";
  }

  async function maakQr(id: string): Promise<void> {
    try {
      const { default: QRCode } = await import("qrcode");
      const beeld = await QRCode.toDataURL(deelLink, {
        margin: 1,
        width: 240,
        color: { dark: "#111411", light: "#ffffff" },
      });
      if (kamerId === id) qr = beeld;
    } catch {
      if (kamerId === id) qr = "";
    }
  }

  function dataVan(bericht: Bericht): Record<string, unknown> {
    return bericht.data &&
      typeof bericht.data === "object" &&
      !Array.isArray(bericht.data)
      ? (bericht.data as Record<string, unknown>)
      : {};
  }

  function verzoekVan(bericht: Bericht): JoinVerzoek | null {
    const data = dataVan(bericht);
    if (data.rol !== "speler" && data.rol !== "scherm") return null;
    const rol: KamerRol = data.rol;
    const apparaat =
      typeof data.apparaat === "string" && data.apparaat
        ? data.apparaat
        : bericht.van;
    const transport =
      coreDeelnemers.find((deelnemer) => deelnemer.peerId === bericht.van)
        ?.transport ?? "broadcast";
    return {
      apparaat,
      peerId: bericht.van,
      rol,
      ...(typeof data.naam === "string" && data.naam.trim()
        ? { naam: data.naam.trim() }
        : {}),
      transport,
      tijd: bericht.tijd,
    };
  }

  function verwerk(bericht: Bericht): void {
    const data = dataVan(bericht);
    if (bericht.soort === "hallo") {
      const verzoek = verzoekVan(bericht);
      const huidig = sessie;
      if (!verzoek || !huidig) return;

      if (verzoek.rol === "speler" && !verzoek.naam) {
        verbinding?.stuur(
          "welkom",
          {
            ok: true,
            vraag: "naam",
            namen: huidig.spelers.map((speler) => speler.naam),
            sessie: kamerSnapshot(huidig),
          },
          verzoek.peerId,
        );
        return;
      }

      const besluit = beoordeelJoin(verzoek, huidig, [
        ...toegelaten,
        ...wachtrij.map((item) => ({
          ...item,
          status: "wacht" as const,
        })),
      ]);
      if (besluit.status === "toegelaten") {
        keurGoed(verzoek, besluit.speler);
        return;
      }
      if (besluit.status === "wacht") {
        if (!wachtrij.some((item) => item.apparaat === verzoek.apparaat)) {
          wachtrij = [...wachtrij, verzoek];
        }
        verbinding?.stuur(
          "welkom",
          { ok: true, wacht: true, sessie: kamerSnapshot(huidig) },
          verzoek.peerId,
        );
        return;
      }
      verbinding?.stuur(
        "welkom",
        { ok: false, reden: besluit.reden ?? "onbekend" },
        verzoek.peerId,
      );
      return;
    }

    if (bericht.soort === "intentie") {
      const deelnemer = toegelaten.find(
        (item) => item.peerId === bericht.van,
      );
      if (!deelnemer) return;
      if (data.actie === "proef") {
        const naam = deelnemer.naam ?? t("verbinding.deelnemer.speler");
        proef = t("verbinding.proef.ontvangen", { naam });
        verbinding?.stuur("gebeurtenis", { actie: "proef" }, bericht.van);
      }
      return;
    }

    if (bericht.soort === "weg") {
      // Een herlaad stuurt ook een afscheid. Goedgekeurde deelnemers blijven
      // daarom bewaard. De spelleider kan ze zelf verwijderen. Alleen een
      // openstaand verzoek verdwijnt uit de wachtrij.
      wachtrij = wachtrij.filter((item) => item.peerId !== bericht.van);
    }
  }

  function keurGoed(verzoek: JoinVerzoek, speler?: string): void {
    const deelnemer: LobbyDeelnemer = {
      ...verzoek,
      status: "toegelaten",
      ...(speler ? { naam: speler } : {}),
    };
    toegelaten = [
      ...toegelaten.filter(
        (item) => item.apparaat !== verzoek.apparaat,
      ),
      deelnemer,
    ];
    wachtrij = wachtrij.filter(
      (item) => item.apparaat !== verzoek.apparaat,
    );
    if (sessie) bewaarToegelaten(sessie.id, toegelaten);
    verbinding?.stuur(
      "welkom",
      {
        ok: true,
        speler: speler ?? null,
        sessie: sessie ? kamerSnapshot(sessie) : null,
      },
      verzoek.peerId,
    );
    if (sessie) stuurStand();
  }

  function weiger(verzoek: JoinVerzoek): void {
    verbinding?.stuur(
      "welkom",
      { ok: false, reden: "geweigerd" },
      verzoek.peerId,
    );
    wachtrij = wachtrij.filter(
      (item) => item.apparaat !== verzoek.apparaat,
    );
  }

  function verwijder(deelnemer: LobbyDeelnemer): void {
    verbinding?.stuur("weg", {}, deelnemer.peerId);
    toegelaten = toegelaten.filter(
      (item) => item.apparaat !== deelnemer.apparaat,
    );
    if (sessie) bewaarToegelaten(sessie.id, toegelaten);
  }

  function koppelPeers(lijst: Deelnemer[]): void {
    toegelaten = toegelaten.map((deelnemer) => {
      const match = lijst.find(
        (item) => item.apparaat === deelnemer.apparaat,
      );
      return match
        ? {
            ...deelnemer,
            peerId: match.peerId,
            transport: match.transport,
          }
        : deelnemer;
    });
    wachtrij = wachtrij.map((verzoek) => {
      const match = lijst.find(
        (item) => item.apparaat === verzoek.apparaat,
      );
      return match
        ? {
            ...verzoek,
            peerId: match.peerId,
            transport: match.transport,
          }
        : verzoek;
    });
  }

  function stuurStand(): void {
    if (!sessie || !verbinding) return;
    verbinding.stuur("stand", kamerSnapshot(sessie));
  }

  function rolLabel(rol: KamerRol): string {
    return rol === "scherm"
      ? t("verbinding.deelnemer.scherm")
      : t("verbinding.deelnemer.speler");
  }

  function transportLabel(transport: Transport): string {
    return transport === "trystero"
      ? t("verbinding.transport.trystero")
      : t("verbinding.transport.broadcast");
  }

  async function kopieer(tekst: string, soort: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(tekst);
      gekopieerd = soort;
      setTimeout(() => {
        if (gekopieerd === soort) gekopieerd = "";
      }, 3000);
    } catch {
      gekopieerd = "fout";
    }
  }

  function kopieerDiagnostiek(): void {
    const d = diagnose;
    if (!d) return;
    const tekst =
      `transport=${d.transport.join(",")} status=${d.status} ` +
      `peers=${d.peers} verzonden=${d.verzonden} ` +
      `ontvangen=${d.ontvangen} geweigerd=${d.geweigerd}`;
    void kopieer(tekst, "diagnose");
  }

  function activiteitOpnieuw(): void {
    if (!sessie) return;
    startKamer(zorgKamerId(sessie.id, sessie.kamer));
  }

  function kiesBestand(event: Event): void {
    const invoer = event.currentTarget as HTMLInputElement;
    const bestand = invoer.files?.[0];
    if (bestand) onImport(bestand);
    invoer.value = "";
  }
</script>

<section class="spelleider-pagina" aria-labelledby="lobby-kop">
  <span class="meta">{t("verbinding.meta")}</span>
  <h1 id="lobby-kop">{t("verbinding.titel")}</h1>
  <p class="tool-intro">{t("verbinding.intro")}</p>

  {#if !sessie}
    <section class="kaart" aria-labelledby="geen-sessie-kop">
      <h2 id="geen-sessie-kop">{t("verbinding.geenSessie.titel")}</h2>
      <p>{t("verbinding.geenSessie.tekst")}</p>
      <a
        class="knop"
        href={linkVoor({ naam: "hub" })}
        onclick={(event) => volgLink(event, { naam: "hub" })}
      >{t("verbinding.geenSessie.knop")}</a>
    </section>
  {:else}
    <div class="lobby-status">
      <span class="chip">{t("verbinding.sessie.status", { status: sessieStatus })}</span>
      <span class="chip" class:is-warn={status === "verzwakt" || status === "verbroken"}>
        {statusLabel}
      </span>
      <span class="chip">{sessie.naam}</span>
    </div>

    <div class="lobby-grid">
      <section class="kaart lobby-kamer" aria-labelledby="kamer-kop">
        <span class="meta">{t("verbinding.kamer.titel")}</span>
        <h2 id="kamer-kop">{t("verbinding.kamer.titel")}</h2>
        <p class="kamer-code" aria-label={t("verbinding.kamer.label", { code: kamerId })}>
          {kamerId}
        </p>
        <p>{t("verbinding.kamer.uitleg")}</p>
        {#if qr}
          <img class="qr" src={qr} alt={t("verbinding.qr.alt")} width="240" height="240" />
        {:else}
          <p class="meta">{t("verbinding.qr.fout")}</p>
        {/if}
        <p class="deel-link"><code>{deelLink}</code></p>
        <div class="acties">
          <button class="knop" type="button" onclick={() => kopieer(deelLink, "link")}>
            {t("verbinding.kamer.kopieer")}
          </button>
          <button class="knop" type="button" onclick={onScherm}>
            {t("verbinding.scherm.open")}
          </button>
          <button class="knop" type="button" onclick={onSpeler}>
            {t("verbinding.speler.open")}
          </button>
        </div>
        {#if gekopieerd === "link"}
          <p class="goed" role="status">{t("verbinding.kamer.gekopieerd")}</p>
        {:else if gekopieerd === "fout"}
          <p class="waarschuwing" role="status">{t("verbinding.kamer.kopieerFout")}</p>
        {/if}
      </section>

      <section class="kaart" aria-labelledby="deelnemers-kop">
        <span class="meta">{t("verbinding.deelnemers.titel")}</span>
        <h2 id="deelnemers-kop">{t("verbinding.deelnemers.titel")}</h2>

        {#if wachtrij.length > 0}
          <h3>{t("verbinding.deelnemers.wacht")}</h3>
          <ul class="deelnemers">
            {#each wachtrij as verzoek (verzoek.apparaat)}
              <li class="is-wacht">
                <span class="naam">{verzoek.naam ?? rolLabel(verzoek.rol)}</span>
                <span class="meta">
                  {rolLabel(verzoek.rol)} · {transportLabel(verzoek.transport)}
                </span>
                <span class="deelnemer-acties">
                  <button class="knop knop--primair" type="button" onclick={() => keurGoed(verzoek)}>
                    {t("verbinding.deelnemer.goedkeuren")}
                  </button>
                  <button class="knop" type="button" onclick={() => weiger(verzoek)}>
                    {t("verbinding.deelnemer.weigeren")}
                  </button>
                </span>
              </li>
            {/each}
          </ul>
        {/if}

        {#if toegelaten.length > 0}
          <ul class="deelnemers">
            {#each toegelaten as deelnemer (deelnemer.apparaat)}
              <li>
                <span class="naam">{deelnemer.naam ?? rolLabel(deelnemer.rol)}</span>
                <span class="meta">
                  {rolLabel(deelnemer.rol)} · {transportLabel(deelnemer.transport)}
                </span>
                <span class="deelnemer-acties">
                  <button class="knop" type="button" onclick={() => verwijder(deelnemer)}>
                    {t("verbinding.deelnemer.verwijderen")}
                  </button>
                </span>
              </li>
            {/each}
          </ul>
        {:else}
          <p>{t("verbinding.deelnemers.leeg")}</p>
        {/if}

        {#if proef}
          <p class="goed" role="status">{proef}</p>
        {:else}
          <p class="meta">{t("verbinding.proef.leeg")}</p>
        {/if}
      </section>
    </div>

    <section class="kaart lobby-fallback" aria-labelledby="fallback-kop">
      <span class="meta">{t("verbinding.fallback.titel")}</span>
      <h2 id="fallback-kop">{t("verbinding.fallback.titel")}</h2>
      <p>{t("verbinding.fallback.tekst")}</p>
      <div class="acties">
        <button class="knop" type="button" onclick={() => bestandInvoer?.click()}>
          {t("verbinding.fallback.knop")}
        </button>
        <input
          bind:this={bestandInvoer}
          class="bestand-invoer"
          type="file"
          accept={IMPORT_ACCEPT}
          tabindex="-1"
          aria-hidden="true"
          onchange={kiesBestand}
        />
        {#if sessie.status === "actief"}
          <button class="knop" type="button" onclick={() => onActie("pauzeer")}>
            {t("sessie.paneel.pauzeer")}
          </button>
        {:else if sessie.status === "gepauzeerd"}
          <button class="knop" type="button" onclick={() => onActie("hervat")}>
            {t("sessie.paneel.hervat")}
          </button>
        {/if}
      </div>
    </section>

    <details class="kaart lobby-diagnose">
      <summary>{t("verbinding.diagnose.titel")}</summary>
      {#if diagnose}
        <p>
          {t("verbinding.diagnose.transport", {
            transport:
              diagnose.transport.length > 0
                ? diagnose.transport.map(transportLabel).join(", ")
                : t("verbinding.transport.geen"),
          })}
        </p>
        <p>{t("verbinding.diagnose.peers", { aantal: diagnose.peers })}</p>
        <p>
          {t("verbinding.diagnose.berichten", {
            verzonden: diagnose.verzonden,
            ontvangen: diagnose.ontvangen,
            geweigerd: diagnose.geweigerd,
          })}
        </p>
        {#if diagnose.fouten.length > 0}
          <p class="waarschuwing">
            {t("verbinding.diagnose.fout", { fout: diagnose.fouten.at(-1) ?? "" })}
          </p>
        {/if}
        <div class="acties">
          <button class="knop" type="button" onclick={kopieerDiagnostiek}>
            {t("verbinding.diagnose.kopieer")}
          </button>
          <button class="knop" type="button" onclick={() => activiteitOpnieuw()}>
            {t("verbinding.opnieuw")}
          </button>
        </div>
        {#if gekopieerd === "diagnose"}
          <p class="goed" role="status">{t("verbinding.diagnose.gekopieerd")}</p>
        {/if}
      {:else}
        <p>{t("verbinding.status.offline")}</p>
      {/if}
      <p class="meta">{t("verbinding.privacy")}</p>
    </details>
  {/if}
</section>


<style>
  .spelleider-pagina {
    display: grid;
    gap: 1rem;
    max-inline-size: 68rem;
    min-width: 0;
  }

  .spelleider-pagina h1 {
    margin: 0;
    font-size: clamp(1.8rem, 5vw, 2.8rem);
  }

  .lobby-status {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .chip {
    padding: 0.3rem 0.65rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 999px;
    color: var(--thema-tekst-zwak);
    font-size: 0.82rem;
  }

  .chip.is-warn {
    border-color: var(--thema-waarschuwing);
    color: var(--thema-waarschuwing);
  }

  .lobby-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 21rem), 1fr));
    gap: 1rem;
    align-items: start;
  }

  .lobby-kamer .kamer-code {
    margin: 0;
    font-family: var(--thema-font-cijfers);
    font-size: clamp(2.4rem, 8vw, 4rem);
    letter-spacing: 0.18em;
    line-height: 1.1;
  }

  .qr {
    display: block;
    inline-size: min(240px, 100%);
    block-size: auto;
    padding: 0.5rem;
    border-radius: 0.5rem;
    background: #ffffff;
  }

  .deel-link {
    overflow-wrap: anywhere;
    font-size: 0.78rem;
    color: var(--thema-tekst-zwak);
  }

  .deel-link code {
    font-family: var(--thema-font-cijfers);
  }

  .deelnemers {
    display: grid;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .deelnemers li {
    display: grid;
    gap: 0.25rem;
    padding: 0.65rem 0.75rem;
    border: 1px solid var(--thema-lijn);
    border-radius: 0.5rem;
    background: var(--thema-paneel-2);
  }

  .deelnemers li.is-wacht {
    border-color: var(--thema-waarschuwing);
  }

  .deelnemers .naam {
    font-weight: 700;
    overflow-wrap: anywhere;
  }

  .deelnemer-acties {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .lobby-fallback {
    border-style: dashed;
  }

  .goed {
    margin: 0;
    color: var(--thema-succes);
  }

  .waarschuwing {
    margin: 0;
    color: var(--thema-waarschuwing);
  }

  .lobby-diagnose summary {
    cursor: pointer;
    font-weight: 700;
  }

  @media (max-width: 420px) {
    .lobby-kamer .kamer-code {
      letter-spacing: 0.1em;
    }
  }
</style>
