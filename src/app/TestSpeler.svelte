<script lang="ts">
  import { onMount } from "svelte";
  import { t } from "../core/i18n";
  import type {
    Bericht,
    Kamer,
    Verbindingsstatus,
  } from "../core/verbinding";
  import {
    maakOfflineResultaat,
    type TestProjectie,
    type TestSpelerStand,
    type TestTroef,
    type TestUitslagProjectie,
  } from "../core/test";
  import { legeTestStand } from "../core/test";
  import { serialiseerResultaatBestand } from "../core/formaten/resultaat";
  import { downloadTekst } from "./pakket-import";
  import { normaliseer } from "../core/widm/normaliseer";
  import { standaardOpslag } from "./opslag-lagen";
  import Icoon from "./Icoon.svelte";
  import "./teksten/test";
  import "./teksten/test-en-lader";
  import "./teksten/verbinding";
  import "./teksten/verbinding-en-lader";

  interface Props {
    test: TestProjectie;
    sessie: { id: string; pakket: { naam: string } };
    status: Verbindingsstatus;
    kamer: Kamer | null;
    speler: string;
    gedeeld?: boolean;
    uitslag?: TestUitslagProjectie;
    /** Jokers uit het molgrootboek. Onbekend betekent: geen molsessie. */
    jokers?: number;
    onWissel?: () => void;
    onAfsluiten?: () => void;
  }

  let {
    test,
    sessie,
    status,
    kamer,
    speler,
    gedeeld = false,
    uitslag,
    jokers,
    onWissel,
    onAfsluiten,
  }: Props = $props();

  const naam = $derived(speler);
  const opslagSleutel = $derived(
    `widm-test-v2-${sessie.id}-${test.id}-${normaliseer(naam)}`,
  );

  type Fase = "intro" | "bezig" | "klaar";

  interface FeedbackRegel {
    vraagId: string;
    vraag: string;
    jouw: string;
    goed: boolean;
    correct?: string;
    uitleg?: string;
  }

  let fase = $state<Fase>("intro");
  let opslagFout = $state(false);
  let antwoorden = $state<
    Record<string, { waarde: string; troef?: TestTroef }>
  >({});
  let troeven = $state<Record<TestTroef, number>>({
    joker: 0,
    antwoordweg: 0,
    tijd: 0,
    overslaan: 0,
    pasvraag: 0,
    verdubbelaar: 0,
    inzet: 0,
  });
  let hints = $state<Record<string, string>>({});
  let weg = $state<Record<string, string[]>>({});
  let feedback = $state<Record<string, boolean>>({});
  let index = $state(0);
  let startTijd = $state(Date.now());
  let tijd = $state(0);
  let ingediend = $state<string | undefined>();
  let nietVerstuurd = $state(false);
  let gesloten = $state(false);
  let onthuld = $state(false);
  let melding = $state("");
  let leegWaarschuwing = $state(false);
  let bevestigLeeg = $state(false);
  let opgeschoond: Array<() => void> = [];
  let voortgangTimer: ReturnType<typeof setTimeout> | null = null;
  let feedbackRegels = $state<FeedbackRegel[]>([]);
  let vorigeStatus: Verbindingsstatus | null = null;
  let wachtOpAck = $state(false);
  let ackTimer: ReturnType<typeof setTimeout> | null = null;
  let ackPogingen = 0;

  const vragen = $derived(test.vragen);
  const aantal = $derived(vragen.length);
  const troefTijd = $derived(test.troefTijd ?? 30_000);
  const huidige = $derived(vragen[Math.min(index, aantal - 1)]);
  const gebruiktTroeven = $derived(
    Object.values(troeven).reduce((totaal, aantal) => totaal + aantal, 0),
  );
  const beschikbareTroeven = $derived(
    Math.max(0, test.troefPerSpeler - gebruiktTroeven),
  );
  const spellenTroeven = $derived.by((): TestTroef[] => {
    const bezit = test.spellen;
    if (!bezit) return [];
    const lijst: TestTroef[] = [];
    if (bezit.jokers > 0) lijst.push("joker");
    if (bezit.pasvragen > 0) lijst.push("pasvraag");
    if (bezit.verdubbelaars > 0) lijst.push("verdubbelaar");
    if (bezit.inzet > 0 && bezit.geld >= bezit.inzet) lijst.push("inzet");
    return lijst;
  });
  const jokerAantal = $derived(
    jokers === undefined && test.spellen === undefined
      ? undefined
      : (jokers ?? 0) + (test.spellen?.jokers ?? 0),
  );
  const zichtbareTroeven = $derived(
    [
      ...test.troeven.filter(
        (troef) => troef !== "antwoordweg" || Boolean(kamer),
      ),
      ...spellenTroeven,
    ].filter((troef, index, lijst) => lijst.indexOf(troef) === index),
  );
  const zichtbareOpties = $derived(
    huidige
      ? huidige.opties.filter(
          (optie) => !(weg[huidige.id] ?? []).includes(optie),
        )
      : [],
  );
  const antwoord = $derived(
    huidige ? (antwoorden[huidige.id] ?? { waarde: "" }) : { waarde: "" },
  );
  const voortgang = $derived(
    aantal > 0 ? Math.round(((index + 1) / aantal) * 100) : 0,
  );
  const resterend = $derived.by(() => {
    if (!test.maxTijd) return null;
    const over = test.maxTijd - tijd;
    return Math.max(0, over);
  });
  const zichtbaarOnthuld = $derived(test.status === "onthuld" || onthuld);
  const eigenUitslag = $derived(
    uitslag?.regels.find(
      (regel) => normaliseer(regel.speler) === normaliseer(naam),
    ),
  );

  const TYPE_SLEUTEL = {
    meerkeuze: "test.type.meerkeuze",
    tekst: "test.type.tekst",
    getal: "test.type.getal",
    waarne: "test.type.waarne",
  } as const;

  const TROEF_SLEUTEL = {
    joker: "test.speler.joker",
    antwoordweg: "test.speler.antwoordweg",
    tijd: "test.speler.tijd",
    overslaan: "test.speler.overslaan",
    pasvraag: "test.speler.pasvraag",
    verdubbelaar: "test.speler.verdubbelaar",
    inzet: "test.speler.inzet",
  } as const;

  function tweede(n: number): string {
    return String(n).padStart(2, "0");
  }

  function klok(ms: number): string {
    const totaal = Math.max(0, Math.floor(ms / 1000));
    const minuten = Math.floor(totaal / 60);
    return `${minuten}:${tweede(totaal % 60)}`;
  }

  function bewaar(): void {
    const gelukt = standaardOpslag().schrijf(
      opslagSleutel,
      JSON.stringify({
        fase,
        antwoorden,
        troeven,
        hints,
        weg,
        feedback,
        feedbackRegels,
        index,
        startTijd,
        tijd,
        ingediend,
        nietVerstuurd,
        wachtOpAck,
        gesloten,
        onthuld,
      }),
    );
    opslagFout = !gelukt;
  }

  function laad(): void {
    try {
      const ruw = standaardOpslag().lees(opslagSleutel);
      if (!ruw) {
        troeven = standaardTroeven();
        return;
      }
      const opgeslagen = JSON.parse(ruw) as Record<string, unknown>;
      if (opgeslagen.fase === "intro" || opgeslagen.fase === "bezig" || opgeslagen.fase === "klaar") {
        fase = opgeslagen.fase;
      }
      if (opgeslagen.antwoorden && typeof opgeslagen.antwoorden === "object") {
        antwoorden = opgeslagen.antwoorden as typeof antwoorden;
      }
      if (opgeslagen.troeven && typeof opgeslagen.troeven === "object") {
        troeven = { ...standaardTroeven(), ...(opgeslagen.troeven as typeof troeven) };
      } else {
        troeven = standaardTroeven();
      }
      if (opgeslagen.hints && typeof opgeslagen.hints === "object") {
        hints = opgeslagen.hints as typeof hints;
      }
      if (opgeslagen.weg && typeof opgeslagen.weg === "object") {
        weg = opgeslagen.weg as typeof weg;
      }
      if (opgeslagen.feedback && typeof opgeslagen.feedback === "object") {
        feedback = opgeslagen.feedback as typeof feedback;
      }
      if (Array.isArray(opgeslagen.feedbackRegels)) {
        feedbackRegels = opgeslagen.feedbackRegels as FeedbackRegel[];
      }
      if (typeof opgeslagen.index === "number") index = opgeslagen.index;
      if (typeof opgeslagen.startTijd === "number") startTijd = opgeslagen.startTijd;
      if (typeof opgeslagen.tijd === "number") tijd = opgeslagen.tijd;
      if (typeof opgeslagen.ingediend === "string") ingediend = opgeslagen.ingediend;
      if (typeof opgeslagen.nietVerstuurd === "boolean") nietVerstuurd = opgeslagen.nietVerstuurd;
      if (typeof opgeslagen.wachtOpAck === "boolean") wachtOpAck = opgeslagen.wachtOpAck;
      if (typeof opgeslagen.gesloten === "boolean") gesloten = opgeslagen.gesloten;
      if (typeof opgeslagen.onthuld === "boolean") onthuld = opgeslagen.onthuld;
      if (fase === "klaar" && !ingediend) ingediend = new Date().toISOString();
    } catch {
      troeven = standaardTroeven();
    }
  }

  function standaardTroeven(): Record<TestTroef, number> {
    return {
      joker: 0,
      antwoordweg: 0,
      tijd: 0,
      overslaan: 0,
      pasvraag: 0,
      verdubbelaar: 0,
      inzet: 0,
    };
  }

  function begin(): void {
    if (fase !== "intro") return;
    fase = "bezig";
    startTijd = Date.now();
    tijd = 0;
    bewaar();
  }

  function kies(waarde: string): void {
    if (!huidige) return;
    antwoorden = {
      ...antwoorden,
      [huidige.id]: { ...(antwoorden[huidige.id] ?? {}), waarde },
    };
    leegWaarschuwing = false;
    bewaar();
    stuurVoortgang();
  }

  function zetTekst(waarde: string): void {
    kies(waarde);
  }

  function heeftTroef(troef: TestTroef): boolean {
    if (!huidige) return false;
    return antwoorden[huidige.id]?.troef === troef;
  }

  function gebruikTroef(troef: TestTroef): void {
    const uitSpellen =
      troef === "pasvraag" || troef === "verdubbelaar" || troef === "inzet";
    if (
      !huidige ||
      heeftTroef(troef) ||
      !zichtbareTroeven.includes(troef) ||
      (!uitSpellen &&
        !(troef === "joker" && !test.troeven.includes("joker")) &&
        beschikbareTroeven <= 0)
    ) {
      return;
    }
    if (antwoorden[huidige.id]?.troef) return;
    if (troef === "joker" && jokerAantal !== undefined && jokerAantal < 1) {
      melding = t("test.speler.joker.geen");
      return;
    }
    if (troef === "pasvraag" && (test.spellen?.pasvragen ?? 0) < 1) {
      melding = t("test.speler.spellen.geen");
      return;
    }
    if (troef === "verdubbelaar" && (test.spellen?.verdubbelaars ?? 0) < 1) {
      melding = t("test.speler.spellen.geen");
      return;
    }
    if (
      troef === "inzet" &&
      (!test.spellen ||
        test.spellen.inzet <= 0 ||
        test.spellen.geld < test.spellen.inzet)
    ) {
      melding = t("test.speler.inzet.geen");
      return;
    }

    melding = "";
    if (troef === "antwoordweg") {
      if (huidige.type !== "meerkeuze") {
        melding = t("test.speler.antwoordweg.alleenMeerkeuze");
        return;
      }
      if (zichtbareOpties.length < 3) {
        melding = t("test.speler.antwoordweg.teWeinig");
        return;
      }
      if (status !== "verbonden") {
        melding = t("test.speler.offline");
        return;
      }
    }
    if (troef === "tijd") {
      if (!test.maxTijd) {
        melding = t("test.speler.tijd.geenTijd");
        return;
      }
      startTijd += troefTijd;
      tijd = Math.max(0, Date.now() - startTijd);
    }

    const bestaand = antwoorden[huidige.id];
    antwoorden = {
      ...antwoorden,
      [huidige.id]: {
        waarde:
          troef === "overslaan"
            ? ""
            : (bestaand?.waarde ?? ""),
        troef,
      },
    };
    if (
      !uitSpellen &&
      !(troef === "joker" && !test.troeven.includes("joker"))
    ) {
      troeven = { ...troeven, [troef]: troeven[troef] + 1 };
    }
    bewaar();
    stuurTroef(troef);
    stuurVoortgang();
  }

  function stuurTroef(troef: TestTroef): void {
    if (!huidige || !kamer || status !== "verbonden") {
      return;
    }
    kamer.stuur("intentie", {
      actie: "test:troef",
      speler: naam,
      vraagId: huidige.id,
      troef,
    });
  }

  function volgende(): void {
    if (!huidige) return;
    const magLeeg =
      antwoorden[huidige.id]?.troef === "overslaan" ||
      antwoorden[huidige.id]?.troef === "pasvraag";
    if (!antwoord.waarde.trim() && !magLeeg) {
      leegWaarschuwing = true;
      return;
    }
    if (index < aantal - 1) {
      index += 1;
      leegWaarschuwing = false;
      bewaar();
    }
  }

  function vorige(): void {
    if (index > 0) {
      index -= 1;
      leegWaarschuwing = false;
      bewaar();
    }
  }

  function vraagInleveren(): void {
    const leeg = vragen.some((vraag) => {
      const troef = antwoorden[vraag.id]?.troef;
      return (
        !(antwoorden[vraag.id]?.waarde ?? "").trim() &&
        troef !== "overslaan" &&
        troef !== "pasvraag"
      );
    });
    if (leeg) {
      bevestigLeeg = true;
      return;
    }
    leverIn();
  }

  function leverIn(): void {
    if (fase === "klaar") return;
    if (voortgangTimer) clearTimeout(voortgangTimer);
    voortgangTimer = null;
    tijd = Math.max(0, Date.now() - startTijd);
    fase = "klaar";
    ingediend = new Date().toISOString();
    bevestigLeeg = false;
    const verstuurd = stuurAntwoorden();
    if (verstuurd) startAckControle();
    else {
      nietVerstuurd = true;
      wachtOpAck = false;
    }
    bewaar();
  }

  function maakStand(afgerond = fase === "klaar"): TestSpelerStand {
    return {
      antwoorden: Object.fromEntries(
        vragen.map((vraag) => [
          vraag.id,
          {
            waarde: antwoorden[vraag.id]?.waarde ?? "",
            tijd: 0,
            ...(antwoorden[vraag.id]?.troef
              ? { troef: antwoorden[vraag.id]?.troef }
              : {}),
          },
        ]),
      ),
      klaar: afgerond,
      ...(ingediend ? { ingediend } : {}),
      tijd,
      troeven: { ...troeven },
      hints: {},
    };
  }

  function stuurAntwoorden(afgerond = true): boolean {
    if (!kamer || status !== "verbonden") return false;
    const stand = maakStand(afgerond);
    kamer.stuur("intentie", {
      actie: "test:antwoord",
      speler: naam,
      antwoorden: stand.antwoorden,
      tijd: stand.tijd,
      klaar: afgerond,
      ingediend: stand.ingediend,
    });
    return true;
  }

  function stuurVoortgang(): void {
    if (fase !== "bezig") return;
    if (voortgangTimer) clearTimeout(voortgangTimer);
    voortgangTimer = setTimeout(() => {
      voortgangTimer = null;
      if (fase !== "bezig") return;
      if (stuurAntwoorden(false)) nietVerstuurd = false;
      else nietVerstuurd = true;
    }, 450);
  }

  function opnieuw(): void {
    const verstuurd = stuurAntwoorden();
    nietVerstuurd = !verstuurd;
    wachtOpAck = verstuurd;
    if (verstuurd) startAckControle();
    bewaar();
  }

  function startAckControle(): void {
    wachtOpAck = true;
    ackPogingen = 1;
    planAckControle();
    bewaar();
  }

  function planAckControle(): void {
    if (ackTimer) clearTimeout(ackTimer);
    ackTimer = setTimeout(() => {
      ackTimer = null;
      if (!wachtOpAck || fase !== "klaar") return;
      if (ackPogingen >= 3 || !stuurAntwoorden()) {
        wachtOpAck = false;
        nietVerstuurd = true;
        bewaar();
        return;
      }
      ackPogingen += 1;
      planAckControle();
    }, 1800);
  }

  function download(): void {
    const bestand = maakOfflineResultaat(
      test,
      sessie.id,
      sessie.pakket.naam,
      naam,
      maakStand(),
    );
    downloadTekst(serialiseerResultaatBestand(bestand), naam, "resultaat");
    melding = t("test.speler.download.klaar");
  }

  function labelVoorType(): string {
    if (!huidige) return "";
    return t(TYPE_SLEUTEL[huidige.type]);
  }

  function troefLabel(troef: TestTroef): string {
    return t(TROEF_SLEUTEL[troef]);
  }

  function verwerk(bericht: Bericht): void {
    if (bericht.soort !== "gebeurtenis") return;
    if (!bericht.data || typeof bericht.data !== "object") return;
    const data = bericht.data as Record<string, unknown>;
    if (data.speler && normaliseer(String(data.speler)) !== normaliseer(naam)) {
      return;
    }
    if (data.actie === "test:start") {
      if (fase === "intro") fase = "bezig";
      return;
    }
    if (data.actie === "test:ack") {
      if (typeof data.ingediend === "string") ingediend = data.ingediend;
      nietVerstuurd = false;
      wachtOpAck = false;
      ackPogingen = 0;
      if (ackTimer) clearTimeout(ackTimer);
      ackTimer = null;
      bewaar();
      return;
    }
    if (data.actie === "test:joker" && data.ok === false && huidige) {
      const bestaand = antwoorden[huidige.id];
      if (bestaand?.troef === "joker") {
        antwoorden = {
          ...antwoorden,
          [huidige.id]: { waarde: bestaand.waarde },
        };
        troeven = { ...troeven, joker: Math.max(0, troeven.joker - 1) };
      }
      melding = t("test.speler.joker.geen");
      bewaar();
      return;
    }
    if (data.actie === "test:spellen" && data.ok === false && huidige) {
      const bestaand = antwoorden[huidige.id];
      if (bestaand && bestaand.troef === data.soort) {
        antwoorden = {
          ...antwoorden,
          [huidige.id]: { waarde: bestaand.waarde },
        };
      }
      melding = t("test.speler.spellen.geen");
      bewaar();
      return;
    }
    if (data.actie === "test:gesloten") {
      gesloten = true;
      bewaar();
      return;
    }
    if (data.actie === "test:onthuld") {
      onthuld = true;
      bewaar();
      return;
    }
    if (data.actie === "test:feedback" && Array.isArray(data.antwoorden)) {
      feedbackRegels = data.antwoorden
        .filter(
          (regel): regel is Record<string, unknown> =>
            !!regel && typeof regel === "object" && !Array.isArray(regel),
        )
        .map((regel) => ({
          vraagId: String(regel.vraagId ?? ""),
          vraag: String(regel.vraag ?? ""),
          jouw: String(regel.jouw ?? ""),
          goed: regel.goed === true,
          ...(typeof regel.correct === "string"
            ? { correct: regel.correct }
            : {}),
          ...(typeof regel.uitleg === "string" && regel.uitleg
            ? { uitleg: regel.uitleg }
            : {}),
        }));
      bewaar();
      return;
    }
    if (data.actie === "test:hint" && typeof data.vraagId === "string") {
      if (typeof data.optie === "string") {
        weg = {
          ...weg,
          [data.vraagId]: [...(weg[data.vraagId] ?? []), data.optie],
        };
      }
      if (typeof data.tekst === "string" && data.tekst) {
        hints = { ...hints, [data.vraagId]: data.tekst };
      }
      bewaar();
      return;
    }
    if (
      data.actie === "test:stand" &&
      typeof data.vraagId === "string" &&
      typeof data.goed === "boolean"
    ) {
      feedback = { ...feedback, [data.vraagId]: data.goed };
      bewaar();
    }
  }

  onMount(() => {
    laad();
    if (test.troeven.length && !standaardOpslag().lees(opslagSleutel)) {
      troeven = standaardTroeven();
    }
    if (test.status === "gesloten") gesloten = true;
    if (test.status === "onthuld") {
      gesloten = true;
      onthuld = true;
    }
    if (kamer) opgeschoond.push(kamer.opBericht(verwerk));

    // Na een herlaad staan de antwoorden lokaal al klaar. Stuur ze meteen
    // opnieuw, zodat de host niet met een oude stand achterblijft.
    if (status === "verbonden") {
      if (fase === "klaar") opnieuw();
      else if (fase === "bezig") stuurAntwoorden(false);
    }

    const timer = setInterval(() => {
      if (fase !== "bezig") return;
      tijd = Math.max(0, Date.now() - startTijd);
      if (test.maxTijd && tijd >= test.maxTijd) {
        melding = t("test.speler.verlopen");
        leverIn();
      }
    }, 1000);

    return () => {
      clearInterval(timer);
      if (voortgangTimer) clearTimeout(voortgangTimer);
      if (ackTimer) clearTimeout(ackTimer);
      for (const stop of opgeschoond) stop();
      opgeschoond = [];
    };
  });

  $effect(() => {
    if (fase !== "intro") bewaar();
  });

  $effect(() => {
    const nu = status;
    if (vorigeStatus === null) {
      vorigeStatus = nu;
      return;
    }
    if (vorigeStatus !== "verbonden" && nu === "verbonden" && kamer) {
      if (fase === "klaar") opnieuw();
      else if (fase === "bezig") stuurAntwoorden(false);
    }
    vorigeStatus = nu;
  });

  $effect(() => {
    document.documentElement.dataset.testactief = "aan";
    return () => {
      delete document.documentElement.dataset.testactief;
    };
  });
</script>

<section
  class="test-speler"
  class:scherm-vraag={fase === "bezig"}
  aria-label={t("test.speler.titel")}
>
  {#if opslagFout}
    <p class="opslag-waarschuwing" role="alert">
      {t("test.speler.opslagfout")}
    </p>
  {/if}

  {#if zichtbaarOnthuld}
    <div class="paneel uitkomst">
      <p class="boven">Test · resultaat</p>
      <h2>{t("test.speler.resultaat.titel")}</h2>
      {#if eigenUitslag}
        <div class="score-grid">
          <div>
            <strong>{eigenUitslag.score}</strong>
            <span>{t("test.uitslag.score")}</span>
          </div>
          <div>
            <strong>{eigenUitslag.rang}</strong>
            <span>{t("test.uitslag.rang")}</span>
          </div>
          {#if test.onthul !== "nooit"}
          <div>
            <strong>{eigenUitslag.goed}</strong>
            <span>{t("test.uitslag.goed")}</span>
          </div>
          <div>
            <strong>{eigenUitslag.fout}</strong>
            <span>{t("test.uitslag.fout")}</span>
          </div>
          {/if}
        </div>
      {:else}
        <p class="zacht">{t("test.speler.resultaat.wacht")}</p>
      {/if}
      {#if uitslag?.regels.length}
        <section class="resultaatblok ranglijst-speler" aria-labelledby="speler-ranglijst">
          <div class="resultaat-kop">
            <span class="resultaat-icoon"><Icoon naam="trofee" maat={20} /></span>
            <h3 id="speler-ranglijst">{t("test.uitslag.ranglijst")}</h3>
          </div>
          <ol>
            {#each uitslag.regels as regel (regel.speler)}
              <li class:ik={normaliseer(regel.speler) === normaliseer(naam)}>
                <span class="rang">{regel.rang}</span>
                <span class="naam">{regel.speler}</span>
                <span class="score">{regel.score}</span>
              </li>
            {/each}
          </ol>
        </section>
      {/if}
      {#if feedbackRegels.length && test.onthul !== "nooit"}
        <section class="resultaatblok feedback-lijst" aria-labelledby="speler-feedback">
          <div class="resultaat-kop">
            <span class="resultaat-icoon"><Icoon naam="vraag" maat={20} /></span>
            <h3 id="speler-feedback">{t("test.speler.resultaat.feedback")}</h3>
          </div>
          {#each feedbackRegels as regel (regel.vraagId)}
            <div class="feedback-rij" class:goed={regel.goed}>
              <div class="feedback-kop">
                <span class="feedback-icoon">
                  <Icoon naam={regel.goed ? "check" : "kruis"} maat={16} />
                </span>
                <strong>{regel.goed ? t("test.speler.correct") : t("test.speler.onjuist")}</strong>
                <span>{regel.vraag}</span>
              </div>
              {#if !regel.goed}
                <p class="feedback-detail">
                  {t("test.speler.resultaat.jouwAntwoord", { antwoord: regel.jouw || "-" })}
                </p>
                {#if regel.correct}
                  <p class="feedback-detail">
                    {t("test.speler.resultaat.goedAntwoord")}: {regel.correct}
                  </p>
                {/if}
              {/if}
              {#if regel.uitleg}
                <p class="feedback-detail">{regel.uitleg}</p>
              {/if}
            </div>
          {/each}
        </section>
      {/if}
      <div class="klaar-acties">
        <button class="knop stil" onclick={download}>
          <Icoon naam="download" maat={18} />
          {t("test.speler.download")}
        </button>
        {#if gedeeld && onWissel}
          <button class="knop" onclick={onWissel}>{t("test.speler.wissel")}</button>
        {/if}
        {#if onAfsluiten}
          <button class="knop" onclick={onAfsluiten}>
            <Icoon naam="link" maat={17} />
            {t("test.speler.terug")}
          </button>
        {/if}
      </div>
    </div>
  {:else if gesloten || test.status === "gesloten"}
    <div class="paneel klaar">
      <p class="boven">Test · {naam}</p>
      <h2>{t("test.gesloten.titel")}</h2>
      <p class="zacht">{t("test.speler.gesloten")}</p>
      <button class="knop stil" onclick={download}>
        <Icoon naam="download" maat={18} />
        {t("test.speler.download")}
      </button>
      {#if gedeeld && onWissel}
        <button class="knop" onclick={onWissel}>{t("test.speler.wissel")}</button>
      {/if}
      {#if onAfsluiten}
        <button class="knop" onclick={onAfsluiten}>
          <Icoon naam="link" maat={17} />
          {t("test.speler.terug")}
        </button>
      {/if}
    </div>
  {:else if fase === "klaar"}
    <div class="paneel klaar">
      <p class="boven">Test · {naam}</p>
      <div class="vink" aria-hidden="true">✓</div>
      <h2>{t("test.speler.klaar.titel")}</h2>
      <p class="zacht">{t("test.speler.klaar.tekst")}</p>
      {#if nietVerstuurd}
        {#if kamer}
          <p class="waarschuwing">{t("test.speler.klaar.nietVerstuurd")}</p>
          <button class="knop" onclick={opnieuw}>{t("test.speler.opnieuw")}</button>
        {:else}
          <p class="zacht">{t("test.speler.losKlaar")}</p>
        {/if}
      {:else if wachtOpAck}
        <p class="zacht">{t("test.speler.wachtBevestiging")}</p>
      {:else}
        <p class="ok">{t("test.speler.verstuurd")}</p>
      {/if}
      <button class="knop stil" onclick={download}>
        <Icoon naam="download" maat={18} />
        {t("test.speler.download")}
      </button>
      {#if gedeeld && onWissel}
        <button class="knop" onclick={onWissel}>{t("test.speler.wissel")}</button>
        <p class="zacht klein">{t("test.speler.gedeeld")}</p>
      {/if}
      {#if melding}<p class="zacht klein">{melding}</p>{/if}
    </div>
  {:else if fase === "intro"}
    <div class="paneel intro">
      <p class="boven">Test · {naam}</p>
      <h2>{test.naam}</h2>
      <p>{t("test.speler.intro")}</p>
      <div class="kenmerken">
        <span>{t("test.config.vragen", { aantal })}</span>
        {#if test.maxTijd}
          <span>{t("test.config.tijd", { tijd: klok(test.maxTijd) })}</span>
        {/if}
        {#if test.troeven.length}
          <span>{t("test.config.troeven", { aantal: test.troefPerSpeler })}</span>
        {/if}
      </div>
      {#if test.status === "actief"}
        <button class="knop groot" onclick={begin}>{t("test.speler.start")}</button>
      {:else}
        <p class="zacht">{t("test.speler.geenTest")}</p>
      {/if}
    </div>
  {:else if !huidige}
    <div class="paneel">
      <p>{t("test.geenTest.tekst")}</p>
    </div>
  {:else}
    <div class="vraag-inhoud">
      <header class="kop">
      <div>
        <p class="boven">{test.naam}</p>
        <p class="vraag-teller">
          {t("test.speler.vraag", { nummer: index + 1, aantal })}
        </p>
      </div>
      <div class="timer" class:bijna={resterend !== null && resterend < 60_000}>
        <span class="timer-label">{t("test.speler.timer")}</span>
        <strong>{klok(test.maxTijd ? resterend ?? 0 : tijd)}</strong>
      </div>
    </header>

    <div class="voortgang" aria-hidden="true">
      <span style={`width: ${voortgang}%`}></span>
    </div>

    <div class="paneel vraag">
      <p class="type">{labelVoorType()}</p>
      <h2>{huidige.tekst}</h2>
      {#if huidige.type === "meerkeuze"}
        <div class="opties" role="group" aria-label={t("test.speler.kiesAntwoord")}>
          {#each huidige.opties as optie (optie)}
            {#if !(weg[huidige.id] ?? []).includes(optie)}
              <button
                class="optie"
                class:gekozen={antwoord.waarde === optie}
                aria-pressed={antwoord.waarde === optie}
                onclick={() => kies(optie)}
              >
                <span class="letter">{optie.slice(0, 1)}</span>
                <span>{optie}</span>
              </button>
            {/if}
          {/each}
        </div>
      {:else if huidige.type === "waarne"}
        <div class="waarne" role="group" aria-label={t("test.speler.kiesAntwoord")}>
          <button
            class="optie"
            class:gekozen={antwoord.waarde === "waar"}
            aria-pressed={antwoord.waarde === "waar"}
            onclick={() => kies("waar")}
          >
            {t("test.speler.waar")}
          </button>
          <button
            class="optie"
            class:gekozen={antwoord.waarde === "niet waar"}
            aria-pressed={antwoord.waarde === "niet waar"}
            onclick={() => kies("niet waar")}
          >
            {t("test.speler.nietWaar")}
          </button>
        </div>
      {:else if huidige.type === "getal"}
        <input
          class="invoer getal"
          type="number"
          inputmode="decimal"
          step="any"
          aria-label={t("test.speler.getal")}
          placeholder={t("test.speler.getal")}
          value={antwoord.waarde}
          oninput={(event) => zetTekst(event.currentTarget.value)}
        />
      {:else}
        <textarea
          class="invoer tekst"
          rows="3"
          aria-label={t("test.speler.typAntwoord")}
          placeholder={t("test.speler.typAntwoord")}
          value={antwoord.waarde}
          oninput={(event) => zetTekst(event.currentTarget.value)}
        ></textarea>
      {/if}

      {#if hints[huidige.id]}
        <p class="hint">{hints[huidige.id]}</p>
      {/if}
      {#if feedback[huidige.id] !== undefined}
        <p class="feedback" class:goed={feedback[huidige.id]}>
          {feedback[huidige.id] ? t("test.speler.correct") : t("test.speler.onjuist")}
        </p>
      {/if}
      {#if leegWaarschuwing}
        <p class="waarschuwing">{t("test.speler.leeg")}</p>
        <button class="knop stil klein" onclick={volgende}>
          {t("test.speler.tochVerder")}
        </button>
      {/if}
    </div>

    {#if zichtbareTroeven.length && (test.troefPerSpeler > 0 || spellenTroeven.length > 0)}
      <div class="troefblok" role="group" aria-label={t("test.speler.troevenTitel")}>
        <p class="troef-kop">
          <span>{t("test.speler.troevenTitel")}</span>
          <span>
            {#if test.troefPerSpeler <= 0}
              {t("test.speler.troevenTitel")}
            {:else if beschikbareTroeven > 0}
              {t("test.speler.troevenOver", {
                aantal: beschikbareTroeven,
                totaal: test.troefPerSpeler,
              })}
            {:else}
              {t("test.speler.troefOp", {
                aantal: gebruiktTroeven,
                totaal: test.troefPerSpeler,
              })}
            {/if}
          </span>
        </p>
        <div class="troeven">
          {#each zichtbareTroeven as troef (troef)}
            <button
              class="troef"
              class:actief={heeftTroef(troef)}
              aria-pressed={heeftTroef(troef)}
              disabled={beschikbareTroeven <= 0 ||
                heeftTroef(troef) ||
                Boolean(antwoord.troef) ||
                (troef === "tijd" && !test.maxTijd) ||
                (troef === "joker" &&
                  jokerAantal !== undefined &&
                  jokerAantal < 1) ||
                (troef === "pasvraag" && (test.spellen?.pasvragen ?? 0) < 1) ||
                (troef === "verdubbelaar" &&
                  (test.spellen?.verdubbelaars ?? 0) < 1) ||
                (troef === "inzet" &&
                  (!test.spellen ||
                    test.spellen.inzet <= 0 ||
                    test.spellen.geld < test.spellen.inzet)) ||
                (troef === "antwoordweg" && zichtbareOpties.length < 3)}
              onclick={() => gebruikTroef(troef)}
              title={troef === "joker"
                ? t("test.speler.joker.uitleg", { punten: test.jokerPunten })
                : troef === "antwoordweg"
                  ? t("test.speler.antwoordweg.uitleg")
                  : troef === "tijd"
                    ? t("test.speler.tijd.uitleg", { seconden: troefTijd / 1000 })
                    : troef === "pasvraag"
                      ? t("test.speler.pasvraag.uitleg")
                      : troef === "verdubbelaar"
                        ? t("test.speler.verdubbelaar.uitleg")
                        : troef === "inzet"
                          ? t("test.speler.inzet.uitleg", {
                              bedrag: test.spellen?.inzet ?? 0,
                            })
                          : t("test.speler.overslaan.uitleg")}
            >
              <Icoon
                naam={troef === "joker"
                  ? "joker"
                  : troef === "antwoordweg"
                    ? "oog"
                    : troef === "tijd"
                      ? "klok"
                      : troef === "pasvraag"
                        ? "overslaan"
                        : "joker"}
                maat={16}
              />
              <span>{troefLabel(troef)}</span>
              {#if heeftTroef(troef)}
                <span class="telling" aria-hidden="true">✓</span>
              {/if}
            </button>
          {/each}
        </div>
        {#if jokerAantal === 0}
          <p class="zacht">{t("test.speler.joker.op")}</p>
        {/if}
      </div>
    {/if}

    {#if kamer}
      <p class="status" class:niet={status !== "verbonden"}>
        {status === "verbonden" ? t("test.speler.opgeslagen") : t("test.speler.offline")}
      </p>
    {:else}
      <p class="status">{t("test.speler.losOpgeslagen")}</p>
      {/if}
    </div>

    <div class="navigatie">
      {#if test.terug && index > 0}
        <button class="knop stil" onclick={vorige}>{t("test.speler.vorige")}</button>
      {/if}
      {#if index < aantal - 1}
        <button class="knop" onclick={volgende}>{t("test.speler.volgende")}</button>
      {:else}
        <button class="knop inleveren" onclick={vraagInleveren}>
          {t("test.speler.inleveren")}
        </button>
      {/if}
    </div>

    {#if bevestigLeeg}
      <div class="bevestig">
        <p>{t("test.speler.leeg")}</p>
        <div class="bevestig-acties">
          <button class="knop stil" onclick={() => (bevestigLeeg = false)}>
            {t("test.speler.annuleer")}
          </button>
          <button class="knop" onclick={leverIn}>
            {t("test.speler.inleveren")}
          </button>
        </div>
      </div>
    {/if}
  {/if}
</section>

<style>
  .test-speler {
    display: flex;
    flex-direction: column;
    gap: clamp(1.75rem, 4vw, 2.25rem);
    width: 100%;
    max-width: 48rem;
    margin: 0 auto;
    min-height: 100dvh;
    padding: calc(1.1rem + env(safe-area-inset-top))
      clamp(1rem, 4vw, 1.75rem)
      calc(2rem + env(safe-area-inset-bottom));
  }

  .opslag-waarschuwing {
    margin: 0;
    padding: 0.85rem 1rem;
    border-left: 3px solid #a33b2e;
    background: #fdeceb;
    color: #511b14;
    border-radius: 0.4rem;
  }

  .vraag-inhoud {
    display: contents;
  }

  .paneel {
    background: var(--thema-paneel, #fff);
    border: 1px solid var(--thema-lijn, #e2e1dd);
    border-radius: 1rem;
    padding: clamp(1.35rem, 4.5vw, 2rem);
    box-shadow: 0 1px 2px rgb(0 0 0 / 4%);
  }

  .boven {
    margin: 0 0 0.55rem;
    color: var(--thema-accent, #1d5c4d);
    font-size: 0.74rem;
    font-weight: 800;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  h2 {
    margin: 0 0 1.25rem;
    font-size: clamp(1.7rem, 5.5vw, 2.25rem);
    font-weight: 800;
    line-height: 1.12;
    letter-spacing: -0.03em;
  }

  .zacht {
    color: var(--thema-tekst-zwak, #6f6d66);
  }

  .klein {
    font-size: 0.85rem;
  }

  .kenmerken {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1.15rem;
    margin: 1.5rem 0 1.75rem;
    color: var(--thema-tekst-zwak, #6f6d66);
    font-size: 0.86rem;
  }

  .kenmerken span {
    padding: 0;
  }

  .kenmerken span:not(:first-child)::before {
    content: "·";
    margin-right: 0.65rem;
  }

  .knop {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.55rem;
    min-height: 3rem;
    background: var(--thema-accent, #1d5c4d);
    color: var(--thema-accent-tekst);
    border: 0;
    border-radius: 0.8rem;
    padding: 0.8rem 1.15rem;
    font: inherit;
    font-weight: 750;
    cursor: pointer;
  }

  .knop:hover {
    filter: brightness(1.06);
  }

  .knop:disabled {
    opacity: 0.55;
    cursor: default;
  }

  .knop.groot {
    width: 100%;
    min-height: 3.4rem;
    padding: 1rem;
    font-size: 1.05rem;
  }

  .knop.stil {
    background: var(--thema-paneel-2, #f3f1ec);
    color: var(--thema-tekst);
    border: 1px solid var(--thema-lijn, #d8d6cf);
  }

  .knop.inleveren {
    background: var(--thema-accent, #1d5c4d);
  }

  .kop {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1.25rem;
    padding: 0 0.3rem;
  }

  .vraag-teller {
    margin: 0;
    font-size: 1.05rem;
    font-weight: 750;
  }

  .timer {
    text-align: right;
    background: transparent;
    padding: 0;
    min-width: 5rem;
  }

  .timer strong {
    font-size: 1.35rem;
    font-variant-numeric: tabular-nums;
  }

  .timer.bijna {
    color: var(--thema-gevaar);
  }

  .timer-label {
    display: block;
    color: var(--thema-tekst-zwak, #6f6d66);
    font-size: 0.66rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .voortgang {
    height: 0.5rem;
    background: var(--thema-paneel-2, #eeece6);
    border-radius: 999px;
    overflow: hidden;
  }

  .voortgang span {
    display: block;
    height: 100%;
    background: var(--thema-accent, #1d5c4d);
    transition: width 180ms ease;
  }

  .type {
    margin: 0 0 0.55rem;
    color: var(--thema-accent, #1d5c4d);
    font-size: 0.74rem;
    font-weight: 800;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  .opties,
  .waarne {
    display: grid;
    gap: 0.75rem;
    margin-top: 1.5rem;
  }

  .waarne {
    grid-template-columns: 1fr 1fr;
  }

  .optie {
    display: flex;
    align-items: center;
    gap: 0.9rem;
    width: 100%;
    min-width: 0;
    text-align: left;
    background: var(--thema-paneel-2, #f7f5f0);
    border: 1px solid transparent;
    border-radius: 0.9rem;
    padding: 1rem 1.1rem;
    font: inherit;
    line-height: 1.4;
    overflow-wrap: anywhere;
    cursor: pointer;
  }

  .optie:hover {
    background: color-mix(in srgb, var(--thema-accent) 10%, var(--thema-paneel-2));
  }

  .optie.gekozen {
    border-color: var(--thema-accent, #1d5c4d);
    background: var(--thema-accent-zacht);
  }

  .letter {
    display: grid;
    flex: none;
    place-items: center;
    width: 2rem;
    height: 2rem;
    border-radius: 999px;
    background: var(--thema-accent-zacht);
    border: 0;
    color: var(--thema-accent, #1d5c4d);
    font-size: 0.8rem;
    font-weight: 800;
    text-transform: uppercase;
  }

  .invoer {
    width: 100%;
    box-sizing: border-box;
    margin-top: 1.35rem;
    border: 1px solid var(--thema-lijn, #d8d6cf);
    border-radius: 0.8rem;
    padding: 1rem;
    font: inherit;
    background: var(--thema-paneel, #fff);
  }

  .invoer:focus {
    outline: 2px solid var(--thema-accent, #1d5c4d);
    outline-offset: 1px;
  }

  .hint,
  .feedback {
    margin: 1.1rem 0 0;
    font-size: 0.9rem;
    color: var(--thema-tekst-zwak, #6f6d66);
  }

  .feedback.goed {
    color: var(--thema-succes);
    font-weight: 650;
  }

  .waarschuwing {
    margin: 0.8rem 0 0;
    color: var(--thema-gevaar);
    font-size: 0.9rem;
  }

  .troefblok {
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
  }

  .troef-kop {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.45rem 1rem;
    margin: 0;
    color: var(--thema-tekst-zwak, #6f6d66);
    font-size: 0.82rem;
  }

  .troeven {
    display: flex;
    flex-wrap: wrap;
    gap: 0.7rem;
  }

  .troef {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    min-height: 2.75rem;
    border: 0;
    background: var(--thema-paneel-2, #f3f1ec);
    border-radius: 0.75rem;
    padding: 0.55rem 0.9rem;
    font: inherit;
    font-size: 0.88rem;
    font-weight: 650;
    cursor: pointer;
  }

  .troef.actief {
    background: var(--thema-accent-zacht);
  }

  .troef:disabled {
    opacity: 0.4;
    cursor: default;
  }

  .telling {
    display: grid;
    place-items: center;
    min-width: 1.1rem;
    height: 1.1rem;
    border-radius: 999px;
    background: var(--thema-paneel-2, #eeece6);
    font-size: 0.7rem;
    font-weight: 700;
  }

  .navigatie {
    display: flex;
    justify-content: space-between;
    gap: 0.8rem;
  }

  .navigatie .knop {
    flex: 1;
    min-height: 3.2rem;
  }

  .status {
    margin: 0.25rem 0 0;
    color: var(--thema-tekst-zwak, #6f6d66);
    font-size: 0.8rem;
    text-align: center;
  }

  .status.niet {
    color: var(--thema-gevaar);
  }

  .bevestig {
    position: fixed;
    inset: auto 0 0;
    z-index: 20;
    background: var(--thema-paneel, #fff);
    border-top: 1px solid var(--thema-lijn, #ddd);
    padding: 1rem 1rem calc(1rem + env(safe-area-inset-bottom));
    box-shadow: 0 -8px 30px rgb(0 0 0 / 12%);
  }

  .bevestig p {
    margin: 0 0 0.6rem;
  }

  .bevestig-acties {
    display: flex;
    gap: 0.6rem;
  }

  .bevestig-acties .knop {
    flex: 1;
  }

  .score-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(7rem, 1fr));
    gap: 0.85rem;
    margin: 1.5rem 0 1.75rem;
  }

  .score-grid div {
    background: var(--thema-paneel-2, #f7f5f0);
    border-radius: 0.85rem;
    padding: 1rem 1.1rem;
    text-align: left;
  }

  .score-grid strong {
    display: block;
    font-size: clamp(2rem, 6vw, 2.6rem);
    font-weight: 800;
    line-height: 1.1;
  }

  .score-grid span {
    color: var(--thema-tekst-zwak, #6f6d66);
    font-size: 0.68rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .resultaatblok {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    margin-top: 1.75rem;
    background: var(--thema-paneel-2, #f7f5f0);
    border-radius: 0.9rem;
    padding: clamp(1.1rem, 4vw, 1.5rem);
  }

  .resultaat-kop {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .resultaat-kop h3 {
    margin: 0;
    font-size: 1.35rem;
    font-weight: 800;
  }

  .resultaat-icoon {
    display: grid;
    flex: none;
    place-items: center;
    width: 2.4rem;
    height: 2.4rem;
    border-radius: 0.7rem;
    background: var(--thema-accent-zacht);
    color: var(--thema-accent, #1d5c4d);
  }

  .ranglijst-speler ol {
    display: grid;
    gap: 0.35rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .ranglijst-speler li {
    display: grid;
    grid-template-columns: 1.5rem 1fr auto;
    gap: 0.65rem;
    padding: 0.7rem 0.75rem;
    border-radius: 0.6rem;
    font-size: 0.92rem;
  }

  .ranglijst-speler li.ik {
    background: var(--thema-accent-zacht);
    font-weight: 700;
  }

  .ranglijst-speler .rang,
  .ranglijst-speler .score {
    font-variant-numeric: tabular-nums;
    text-align: right;
  }

  .ranglijst-speler .naam {
    overflow-wrap: anywhere;
  }

  .feedback-lijst {
    gap: 1rem;
  }

  .feedback-rij {
    background: color-mix(in srgb, var(--thema-gevaar) 12%, var(--thema-paneel));
    border-radius: 0.75rem;
    padding: 0.9rem 1rem;
    overflow-wrap: anywhere;
  }

  .feedback-rij.goed {
    background: color-mix(in srgb, var(--thema-succes) 12%, var(--thema-paneel));
  }

  .feedback-kop {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  .feedback-kop strong {
    font-size: 0.78rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .feedback-kop > span:last-child {
    flex: 1 1 12rem;
    min-width: 0;
  }

  .feedback-icoon {
    display: grid;
    flex: none;
    place-items: center;
    width: 1.8rem;
    height: 1.8rem;
    border-radius: 999px;
    background: color-mix(in srgb, var(--thema-gevaar) 18%, transparent);
    color: var(--thema-gevaar);
  }

  .feedback-rij.goed .feedback-icoon {
    background: color-mix(in srgb, var(--thema-succes) 18%, transparent);
    color: var(--thema-succes);
  }

  .feedback-detail {
    margin: 0.3rem 0 0;
    color: var(--thema-tekst-zwak, #6f6d66);
    font-size: 0.85rem;
  }

  .vink {
    display: grid;
    place-items: center;
    width: 3rem;
    height: 3rem;
    border-radius: 999px;
    background: var(--thema-accent-zacht);
    color: var(--thema-accent);
    font-size: 1.5rem;
    font-weight: 700;
    margin: 0.2rem 0 0.8rem;
  }

  .ok {
    color: var(--thema-succes);
    font-weight: 650;
  }

  .klaar-acties {
    display: grid;
    gap: 0.75rem;
    margin-top: 1.75rem;
  }

  @media (max-height: 50rem) {
    .test-speler.scherm-vraag {
      height: 100dvh;
      min-height: 0;
      gap: 1rem;
      padding-bottom: calc(1rem + env(safe-area-inset-bottom));
      overflow: hidden;
    }

    .vraag-inhoud {
      display: flex;
      flex: 1 1 auto;
      flex-direction: column;
      gap: 1.25rem;
      min-height: 0;
      padding-right: 0.25rem;
      overflow-y: auto;
      overscroll-behavior: contain;
      scrollbar-gutter: stable;
    }

    .navigatie {
      flex: none;
      padding-top: 0.7rem;
      border-top: 1px solid var(--thema-lijn, #ddd);
    }

    .navigatie .knop {
      min-height: 3rem;
    }
  }

  @media (min-width: 40rem) {
    .paneel {
      padding: 2rem;
    }

    h2 {
      font-size: 2.25rem;
    }
  }

  @media (max-width: 26rem) {
    .waarne {
      grid-template-columns: 1fr;
    }

    .navigatie {
      flex-direction: column-reverse;
    }
  }
</style>
