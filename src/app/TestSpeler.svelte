<script lang="ts">
  import { onMount } from "svelte";
  import { t } from "../core/i18n";
  import type { Bericht, Kamer, Verbindingsstatus } from "../core/verbinding";
  import type {
    TestProjectie,
    TestTroef,
    TestUitslagProjectie,
  } from "../core/test";
  import { normaliseer } from "../core/widm/normaliseer";
  import TestSpelerStatus from "./TestSpelerStatus.svelte";
  import TestSpelerVraag from "./TestSpelerVraag.svelte";
  import {
    standaardTroeven,
    type TestSpelerAntwoorden,
    type TestSpelerFeedbackRegel,
    type TestSpelerFase,
    type TestSpelerTroeven,
  } from "./test-speler-hulp";
  import {
    leesTestSpelerSnapshot,
    normaliseerTroeven,
    schrijfTestSpelerSnapshot,
  } from "./test-speler-opslag";
  import { maakTestSpelerActies } from "./test-speler-acties";
  import "./teksten/test";
  import "./teksten/test-en-lader";
  import "./teksten/verbinding";
  import "./teksten/verbinding-en-lader";
  import "./styles/test-speler.css";
  import "./styles/test-speler-status.css";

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
  let fase = $state<TestSpelerFase>("intro");
  let opslagFout = $state(false);
  let antwoorden = $state<TestSpelerAntwoorden>({});
  let troeven = $state<TestSpelerTroeven>(standaardTroeven());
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
  let feedbackRegels = $state<TestSpelerFeedbackRegel[]>([]);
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
    return Math.max(0, test.maxTijd - tijd);
  });
  const zichtbaarOnthuld = $derived(test.status === "onthuld" || onthuld);
  const heeftVraag = $derived(Boolean(huidige));
  const eigenUitslag = $derived(
    uitslag?.regels.find(
      (regel) => normaliseer(regel.speler) === normaliseer(naam),
    ),
  );
  function bewaar(): void {
    opslagFout = !schrijfTestSpelerSnapshot(opslagSleutel, {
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
    });
  }
  function laad(): void {
    const opgeslagen = leesTestSpelerSnapshot(opslagSleutel);
    if (!opgeslagen) {
      troeven = standaardTroeven();
      return;
    }
    if (
      opgeslagen.fase === "intro" ||
      opgeslagen.fase === "bezig" ||
      opgeslagen.fase === "klaar"
    ) {
      fase = opgeslagen.fase;
    }
    if (opgeslagen.antwoorden && typeof opgeslagen.antwoorden === "object") {
      antwoorden = opgeslagen.antwoorden;
    }
    troeven = normaliseerTroeven(opgeslagen.troeven);
    if (opgeslagen.hints && typeof opgeslagen.hints === "object") {
      hints = opgeslagen.hints;
    }
    if (opgeslagen.weg && typeof opgeslagen.weg === "object") {
      weg = opgeslagen.weg;
    }
    if (opgeslagen.feedback && typeof opgeslagen.feedback === "object") {
      feedback = opgeslagen.feedback;
    }
    if (Array.isArray(opgeslagen.feedbackRegels)) {
      feedbackRegels = opgeslagen.feedbackRegels;
    }
    if (typeof opgeslagen.index === "number") index = opgeslagen.index;
    if (typeof opgeslagen.startTijd === "number") startTijd = opgeslagen.startTijd;
    if (typeof opgeslagen.tijd === "number") tijd = opgeslagen.tijd;
    if (typeof opgeslagen.ingediend === "string") ingediend = opgeslagen.ingediend;
    if (typeof opgeslagen.nietVerstuurd === "boolean") {
      nietVerstuurd = opgeslagen.nietVerstuurd;
    }
    if (typeof opgeslagen.wachtOpAck === "boolean") {
      wachtOpAck = opgeslagen.wachtOpAck;
    }
    if (typeof opgeslagen.gesloten === "boolean") gesloten = opgeslagen.gesloten;
    if (typeof opgeslagen.onthuld === "boolean") onthuld = opgeslagen.onthuld;
    if (fase === "klaar" && !ingediend) ingediend = new Date().toISOString();
  }
  function planAckControle(): void {
    if (ackTimer) clearTimeout(ackTimer);
    ackTimer = setTimeout(() => {
      ackTimer = null;
      if (!wachtOpAck || fase !== "klaar") return;
      if (ackPogingen >= 3 || !acties.stuurAntwoorden()) {
        wachtOpAck = false;
        nietVerstuurd = true;
        bewaar();
        return;
      }
      ackPogingen += 1;
      planAckControle();
    }, 1800);
  }
  const acties = maakTestSpelerActies({
    test: () => test,
    naam: () => naam,
    status: () => status,
    kamer: () => kamer,
    fase: () => fase,
    zetFase: (waarde) => (fase = waarde),
    antwoorden: () => antwoorden,
    zetAntwoorden: (waarde) => (antwoorden = waarde),
    troeven: () => troeven,
    zetTroeven: (waarde) => (troeven = waarde),
    huidige: () => huidige,
    aantal: () => aantal,
    index: () => index,
    zetIndex: (waarde) => (index = waarde),
    startTijd: () => startTijd,
    zetStartTijd: (waarde) => (startTijd = waarde),
    tijd: () => tijd,
    zetTijd: (waarde) => (tijd = waarde),
    ingediend: () => ingediend,
    zetIngediend: (waarde) => (ingediend = waarde),
    nietVerstuurd: () => nietVerstuurd,
    zetNietVerstuurd: (waarde) => (nietVerstuurd = waarde),
    wachtOpAck: () => wachtOpAck,
    zetWachtOpAck: (waarde) => (wachtOpAck = waarde),
    ackPogingen: () => ackPogingen,
    zetAckPogingen: (waarde) => (ackPogingen = waarde),
    bevestigLeeg: () => bevestigLeeg,
    zetBevestigLeeg: (waarde) => (bevestigLeeg = waarde),
    leegWaarschuwing: () => leegWaarschuwing,
    zetLeegWaarschuwing: (waarde) => (leegWaarschuwing = waarde),
    melding: () => melding,
    zetMelding: (waarde) => (melding = waarde),
    troefTijd: () => troefTijd,
    zichtbareTroeven: () => zichtbareTroeven,
    zichtbareOpties: () => zichtbareOpties,
    beschikbareTroeven: () => beschikbareTroeven,
    jokerAantal: () => jokerAantal,
    antwoord: () => antwoord,
    voortgangTimer: () => voortgangTimer,
    zetVoortgangTimer: (waarde) => (voortgangTimer = waarde),
    bewaar,
    startAckControle: () => acties.startAckControle(),
    planAckControle,
  });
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
        antwoorden = { ...antwoorden, [huidige.id]: { waarde: bestaand.waarde } };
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
    if (test.status === "gesloten") gesloten = true;
    if (test.status === "onthuld") {
      gesloten = true;
      onthuld = true;
    }
    if (kamer) opgeschoond.push(kamer.opBericht(verwerk));

    // Na een herlaad staan de antwoorden lokaal al klaar. Stuur ze meteen
    // opnieuw, zodat de host niet met een oude stand achterblijft.
    if (status === "verbonden") {
      if (fase === "klaar") acties.opnieuw();
      else if (fase === "bezig") acties.stuurAntwoorden(false);
    }

    const timer = setInterval(() => {
      if (fase !== "bezig") return;
      tijd = Math.max(0, Date.now() - startTijd);
      if (test.maxTijd && tijd >= test.maxTijd) {
        melding = t("test.speler.verlopen");
        acties.leverIn();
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
      if (fase === "klaar") acties.opnieuw();
      else if (fase === "bezig") acties.stuurAntwoorden(false);
    }
    vorigeStatus = nu;
  });

  $effect(() => {
    document.documentElement.dataset.testactief = "aan";
    return () => {
      delete document.documentElement.dataset.testactief;
    };
  });</script>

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

  {#if zichtbaarOnthuld ||
  gesloten ||
  test.status === "gesloten" ||
  fase === "klaar" ||
  fase === "intro" ||
  !huidige}
    <TestSpelerStatus
      {test}
      {naam}
      {zichtbaarOnthuld}
      {eigenUitslag}
      {uitslag}
      {feedbackRegels}
      {gesloten}
      {fase}
      {nietVerstuurd}
      {wachtOpAck}
      {melding}
      {kamer}
      {aantal}
      {heeftVraag}
      maakStand={acties.maakStand}
      sessieId={sessie.id}
      pakketNaam={sessie.pakket.naam}
      zetMelding={(tekst) => (melding = tekst)}
      begin={acties.begin}
      opnieuw={acties.opnieuw}
      {gedeeld}
      {onWissel}
      {onAfsluiten}
    />
  {:else if huidige}
    <TestSpelerVraag
      {test}
      {naam}
      {status}
      {kamer}
      {huidige}
      {index}
      {aantal}
      {antwoord}
      {weg}
      {hints}
      {feedback}
      {leegWaarschuwing}
      {zichtbareTroeven}
      {spellenTroeven}
      {beschikbareTroeven}
      {gebruiktTroeven}
      {jokerAantal}
      {troefTijd}
      {resterend}
      {tijd}
      {voortgang}
      {bevestigLeeg}
      kies={acties.kies}
      zetTekst={acties.zetTekst}
      volgende={acties.volgende}
      vorige={acties.vorige}
      vraagInleveren={acties.vraagInleveren}
      leverIn={acties.leverIn}
      gebruikTroef={acties.gebruikTroef}
      heeftTroef={acties.heeftTroef}
      zetBevestigLeeg={(waarde) => (bevestigLeeg = waarde)}
    />
  {/if}
</section>
