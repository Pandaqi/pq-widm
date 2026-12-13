import { onMount, untrack } from "svelte";
import { IMPORT_ACCEPT } from "../core/bestandsnamen";
import type { WidmSessieBestand } from "../core/formaten/sessie";
import { t } from "../core/i18n";
import { beoordeelJoin, kamerSnapshot, bytesVan, koppelPeer, maakKamer, MAX_BERICHT_BYTES, type Bericht, type Deelnemer, type JoinVerzoek, type Kamer, type KamerDiagnose, type KamerRol, type KamerSnapshot, type LobbyDeelnemer, type Verbindingsstatus, } from "../core/verbinding";
import { apparaatId, bewaarToegelaten, bouwDeelLink, leesToegelaten, zorgKamerId, } from "./kamer-opslag";
import { linkVoor, volgLink } from "./router";
import type { SessieActie } from "./sessie-acties";
import { showSnapshot, type SchermenDefinitie, type SchermenSessie, type ShowSnapshot, type ShowState, } from "../core/schermen";
import { eigenUitslag, executieProjectie, type ExecutieDefinitie, type ExecutiePlan, type ExecutieSessie, type ExecutieState, } from "../core/executie";
import { schermenSessieVanSessie } from "./schermen-sessie";
import { begrensMediaProjectie, isMediaState, leesMediaState, maakMediaProjectie, maakMediaState, MEDIA_PROJECTIE_MAX_BYTES, mediaDefinitieVanWaarden, type MediaProjectie, } from "../core/media";
import { actieveSessie, toolUitSessie } from "./opdrachten-hulp";
import { leesOpdrachtSessie } from "./opdrachten-sessie";
import { bouwMediaPayload, stuurMediaBestanden } from "./media-kamer";
import { berekenUitslag, codeerLosTest, isTestAntwoordGoed, juisteAntwoordTekst, maakLosTest, maakTestProjectie, maakUitslagProjectie, scoreTest, type TestDefinitie, type TestImportUitkomst, type TestSessie, type TestUitslag, } from "../core/test";
import { normaliseer } from "../core/widm/normaliseer";
import { rolUrl } from "./rol";
import TestPaneel from "./TestPaneel.svelte";
import SchermenPaneel from "./SchermenPaneel.svelte";
import ExecutiePaneel from "./ExecutiePaneel.svelte";
import TimerPaneel from "./TimerPaneel.svelte";
import CodePaneel from "./CodePaneel.svelte";
import PortofoonPaneel from "./PortofoonPaneel.svelte";
import MolPaneel from "./MolPaneel.svelte";
import HerinneringenPaneel from "./HerinneringenPaneel.svelte";
import HoofdkwartierPaneel from "./HoofdkwartierPaneel.svelte";
import SpelleiderPaneel from "./SpelleiderPaneel.svelte";
import { stopGeluid } from "./geluid";
import { downloadTekst } from "./pakket-import";
import { spelleiderExecutieStart, spelleiderProjectieVanSessie, spelleiderToolplan, standVanUitslag, type SpelleiderActie, } from "./spelleider-sessie";
import type { NoodstopVorige, SpelleiderDefinitie, SpelleiderSessie, SpelleiderStand, SpelleiderTool, SpelleiderUitslag, } from "../core/spelleider";
import { hoofdkwartierProjectiesVoorSessie, type HoofdkwartierOpnameHerinnering, } from "./hoofdkwartier-sessie";
import type { HoofdkwartierDefinitie, HoofdkwartierInstellingen, HoofdkwartierKanaalStand, HoofdkwartierKanaalToevoer, HoofdkwartierSessie, } from "../core/hoofdkwartier";
import { codeSchermVan } from "./code-scherm";
import { codeProjectie, type CodeDefinitie, type CodeProjectie, type CodeSessie, } from "../core/code";
import type { MolDefinitie, MolGeheimStatus, MolSessie, MolTellerSoort, MolUitslag, } from "../core/mol";
import { molVoorKijker } from "./mol-sessie";
import { portofoonVoorKijker } from "./portofoon-sessie";
import type { SpellenSessie, VrijstellingSoort } from "../core/spellen";
import { spellenProjectieVoorSpeler } from "./spellen-sessie";
import { isPortofoonBijlage, type PortofoonBijlage, type PortofoonDefinitie, type PortofoonProjectie, type PortofoonSessie, type PortofoonUitslag, } from "../core/portofoon";
import { bedienTimer, isTimerActie, magBedienen, timerProjectie, type TimerActie, type TimerDefinitie, type TimerProjectie, type TimerSessie, type TimerState, } from "../core/timer";
import { berichtData, kamerRolLabel, sessieStatusLabel, transportLabel, verbindingsStatusLabel, } from "./verbinding-weergave";
import "./teksten/sessie";
import "./teksten/sessie-en-lader";
import "./teksten/verbinding";
import "./teksten/verbinding-en-lader";
import type { SpelleiderContext } from "./spelleider-context";
export function verwerk(this: SpelleiderContext, bericht: Bericht): void {
    const data = berichtData(bericht);
    if (bericht.soort === "hallo") {
        const verzoek = this.verzoekVan(bericht);
        const huidig = this.sessie;
        if (!verzoek || !huidig)
            return;
        if (verzoek.rol === "speler" && !verzoek.naam) {
            this.verbinding?.stuur("welkom", {
                ok: true,
                vraag: "naam",
                namen: huidig.spelers.map((speler) => speler.naam),
                sessie: this.maakSnapshot(huidig, verzoek.rol === "speler"),
            }, verzoek.peerId);
            return;
        }
        const besluit = beoordeelJoin(verzoek, huidig, [
            ...this.toegelaten,
            ...this.wachtrij.map((item) => ({
                ...item,
                status: "wacht" as const,
            })),
        ]);
        if (besluit.status === "toegelaten") {
            this.keurGoed(verzoek, besluit.speler);
            return;
        }
        if (besluit.status === "wacht") {
            if (!this.wachtrij.some((item) => item.apparaat === verzoek.apparaat)) {
                this.wachtrij = [...this.wachtrij, verzoek];
            }
            this.verbinding?.stuur("welkom", {
                ok: true,
                wacht: true,
                sessie: this.maakSnapshot(huidig, verzoek.rol === "speler"),
            }, verzoek.peerId);
            return;
        }
        this.verbinding?.stuur("welkom", { ok: false, reden: besluit.reden ?? "onbekend" }, verzoek.peerId);
        return;
    }
    if (bericht.soort === "gebeurtenis" && data.actie === "timer:bedien") {
        const deelnemer = this.toegelaten.find((item) => item.peerId === bericht.van);
        const huidig = this.timer;
        if (!deelnemer || deelnemer.rol !== "speler" || !huidig)
            return;
        const definitie = this.timers.find((item) => item.toolId === huidig.toolId);
        const actie = data.bedien;
        if (!definitie || !isTimerActie(actie))
            return;
        if (!magBedienen(definitie, "speler", actie, huidig.state))
            return;
        this.onTimerState(bedienTimer(definitie, huidig.state, actie, Date.now(), deelnemer.naam ?? ""));
        return;
    }
    if (bericht.soort === "intentie") {
        const deelnemer = this.toegelaten.find((item) => item.peerId === bericht.van);
        // Een rolcheck hoeft geen goedgekeurde speler te zijn: de code zelf is
        // de toegang. Het antwoord gaat alleen naar de vrager en noemt geen naam.
        if (data.actie === "mol:rolcheck") {
            const code = typeof data.code === "string" ? data.code.slice(0, 64) : "";
            const uitslag = this.onMolRolcheck(code);
            // `rol` is al gereserveerd door het transport voor de afzender.
            this.verbinding?.stuur("gebeurtenis", uitslag.ok
                ? {
                    actie: "mol:rol",
                    molRol: uitslag.rol,
                    ...(uitslag.molinfo ? { molinfo: uitslag.molinfo } : {}),
                }
                : { actie: "mol:rol", fout: uitslag.code ?? "verkeerd" }, bericht.van);
            return;
        }
        if (!deelnemer)
            return;
        if (deelnemer.rol === "speler" && data.actie === "code:antwoord") {
            const invoer = Array.isArray(data.invoer)
                ? data.invoer
                    .filter((waarde): waarde is string => typeof waarde === "string")
                    .slice(0, 20)
                : [];
            this.onCodeAntwoord(deelnemer.naam ?? "", invoer);
            return;
        }
        if (deelnemer.rol === "speler" && data.actie === "code:verder") {
            this.onCodeVolgende();
            return;
        }
        if (data.actie === "hoofdkwartier:apparaat") {
            const toolId = typeof data.toolId === "string" ? data.toolId : "";
            const kanaalId = typeof data.kanaalId === "string" ? data.kanaalId : "";
            if (!toolId || !kanaalId)
                return;
            const apparaat = deelnemer.apparaat;
            this.onHoofdkwartierApparaat(toolId, apparaat, bericht.van, deelnemer.naam ?? "", kanaalId, data.bron === "scherm" ? "scherm" : "camera", data.video !== false, data.audio === true);
            return;
        }
        if (data.actie === "hoofdkwartier:hartslag") {
            const toolId = typeof data.toolId === "string" ? data.toolId : "";
            const apparaat = deelnemer.apparaat;
            if (toolId)
                this.onHoofdkwartierHartslag(toolId, apparaat);
            return;
        }
        if (data.actie === "hoofdkwartier:weg") {
            const toolId = typeof data.toolId === "string" ? data.toolId : "";
            const apparaat = deelnemer.apparaat;
            if (toolId)
                this.onHoofdkwartierWeg(toolId, apparaat);
            return;
        }
        if (data.actie === "hoofdkwartier:bericht" && deelnemer.naam) {
            const toolId = typeof data.toolId === "string" ? data.toolId : "";
            const kanaalId = typeof data.kanaalId === "string" ? data.kanaalId : "";
            const tekst = typeof data.tekst === "string" ? data.tekst.slice(0, 4000) : "";
            if (toolId && kanaalId) {
                this.onHoofdkwartierBericht(toolId, kanaalId, tekst, deelnemer.naam ?? "", "speler");
            }
            return;
        }
        if (data.actie === "hoofdkwartier:status") {
            const toolId = typeof data.toolId === "string" ? data.toolId : "";
            const apparaat = deelnemer.apparaat;
            const status = typeof data.status === "string" ? data.status.slice(0, 80) : "";
            if (toolId)
                this.onHoofdkwartierApparaatStatus(toolId, apparaat, status);
            return;
        }
        if (deelnemer.rol === "speler" && data.actie === "portofoon:bericht") {
            const tekst = typeof data.tekst === "string" ? data.tekst.slice(0, 600) : "";
            const bijlage = isPortofoonBijlage(data.bijlage)
                ? data.bijlage
                : undefined;
            const uitkomst = this.onPortofoonBericht(deelnemer.naam ?? "", tekst, bijlage);
            if (uitkomst.uitslag !== "ok") {
                this.verbinding?.stuur("gebeurtenis", {
                    actie: "portofoon:uitslag",
                    uitslag: uitkomst.uitslag,
                    ...(uitkomst.wachtMs !== undefined
                        ? { wachtMs: uitkomst.wachtMs }
                        : {}),
                }, bericht.van);
            }
            return;
        }
        if (deelnemer.rol === "speler" && data.actie === "portofoon:verwijder") {
            const id = typeof data.berichtId === "string" ? data.berichtId : "";
            this.onPortofoonVerwijderBericht(deelnemer.naam ?? "", id);
            return;
        }
        if (deelnemer.rol === "speler" && data.actie === "portofoon:gezien") {
            const id = typeof data.berichtId === "string" ? data.berichtId : "";
            this.onPortofoonGezien(deelnemer.naam ?? "", id);
            return;
        }
        if (deelnemer.rol === "speler" && data.actie === "mol:vraag") {
            const tekst = typeof data.tekst === "string" ? data.tekst.slice(0, 600) : "";
            const uitkomst = this.onMolVraag(deelnemer.naam ?? "", tekst);
            if (uitkomst.uitslag !== "ok") {
                this.verbinding?.stuur("gebeurtenis", { actie: "mol:uitslag", uitslag: uitkomst.uitslag }, bericht.van);
            }
            return;
        }
        if (deelnemer.rol === "speler" && data.actie === "mol:hint") {
            const hintId = typeof data.hintId === "string" ? data.hintId : "";
            const uitkomst = this.onMolHint(deelnemer.naam ?? "", hintId);
            if (uitkomst.uitslag !== "ok") {
                this.verbinding?.stuur("gebeurtenis", { actie: "mol:uitslag", uitslag: uitkomst.uitslag }, bericht.van);
            }
            return;
        }
        if (deelnemer.rol === "speler" && data.actie === "mol:geheim") {
            const geheimId = typeof data.geheimId === "string" ? data.geheimId : "";
            this.onMolGeheimMelden(deelnemer.naam ?? "", geheimId);
            return;
        }
        if (data.actie === "test:antwoord" && deelnemer.naam) {
            const antwoorden = data.antwoorden &&
                typeof data.antwoorden === "object" &&
                !Array.isArray(data.antwoorden)
                ? (data.antwoorden as Record<string, unknown>)
                : {};
            const tijd = typeof data.tijd === "number" ? data.tijd : 0;
            const klaar = data.klaar === true;
            this.onTestAntwoord(deelnemer.naam, antwoorden, tijd, klaar);
            if (klaar) {
                this.verbinding?.stuur("gebeurtenis", {
                    actie: "test:ack",
                    speler: deelnemer.naam,
                    ingediend: new Date().toISOString(),
                }, bericht.van);
            }
            if (this.testSessie && this.testSessie.status === "actief") {
                const definitie = this.testen.find((test) => test.toolId === this.testSessie!.toolId);
                if (definitie?.feedback && definitie.onthul === "naElkeVraag") {
                    for (const vraag of definitie.vragen) {
                        const gegeven = antwoorden[vraag.id] as {
                            waarde?: unknown;
                        } | undefined;
                        if (!gegeven || typeof gegeven.waarde !== "string")
                            continue;
                        this.verbinding?.stuur("gebeurtenis", {
                            actie: "test:stand",
                            speler: deelnemer.naam,
                            vraagId: vraag.id,
                            goed: isTestAntwoordGoed(vraag, gegeven.waarde),
                        }, bericht.van);
                    }
                }
            }
            return;
        }
        if (data.actie === "test:troef" && deelnemer.naam) {
            const testActief = this.testSessie?.status === "actief";
            const jokerMetGrootboek = data.troef === "joker" &&
                Boolean(this.mollen.find((item) => item.toolId === this.mol?.toolId)?.hulpmiddelen);
            if (!testActief) {
                if (jokerMetGrootboek) {
                    this.verbinding?.stuur("gebeurtenis", { actie: "test:joker", speler: deelnemer.naam, ok: false }, bericht.van);
                }
                return;
            }
            const vraagId = typeof data.vraagId === "string" ? data.vraagId : "";
            const troef = typeof data.troef === "string" ? data.troef : "";
            const uitSpellen = troef === "pasvraag" ||
                troef === "verdubbelaar" ||
                troef === "inzet" ||
                (troef === "joker" && !jokerMetGrootboek);
            if (uitSpellen) {
                const uitslag = this.onSpellenTroef?.(deelnemer.naam, troef as "joker" | "pasvraag" | "verdubbelaar" | "inzet", vraagId);
                if (!uitslag?.ok) {
                    this.verbinding?.stuur("gebeurtenis", {
                        actie: "test:spellen",
                        speler: deelnemer.naam,
                        soort: troef,
                        ok: false,
                        bericht: uitslag?.bericht ?? t("kernui.spelleider.troefNietBeschikbaar"),
                    }, bericht.van);
                }
                return;
            }
            if (jokerMetGrootboek && !this.onMolTestJoker(deelnemer.naam)) {
                this.verbinding?.stuur("gebeurtenis", { actie: "test:joker", speler: deelnemer.naam, ok: false }, bericht.van);
                return;
            }
            if (data.troef === "antwoordweg" && this.testSessie) {
                const definitie = this.testen.find((test) => test.toolId === this.testSessie!.toolId);
                const vraag = definitie?.vragen.find((item) => item.id === vraagId);
                const optie = vraag?.type === "meerkeuze" && vraag.opties.length >= 3
                    ? vraag.opties.find((item) => !vraag.correct.some((correct) => normaliseer(correct) === normaliseer(item)))
                    : undefined;
                if (optie) {
                    this.verbinding?.stuur("gebeurtenis", {
                        actie: "test:hint",
                        speler: deelnemer.naam,
                        vraagId,
                        optie,
                    }, bericht.van);
                }
            }
            return;
        }
        if (data.actie === "proef") {
            const naam = deelnemer.naam ?? t("verbinding.deelnemer.speler");
            this.proef = t("verbinding.proef.ontvangen", { naam });
            this.verbinding?.stuur("gebeurtenis", { actie: "proef" }, bericht.van);
        }
        return;
    }
    if (bericht.soort === "weg") {
        // Een herlaad stuurt ook een afscheid. Goedgekeurde deelnemers blijven
        // daarom bewaard. De spelleider kan ze zelf verwijderen. Alleen een
        // openstaand verzoek verdwijnt uit de wachtrij.
        this.wachtrij = this.wachtrij.filter((item) => item.peerId !== bericht.van);
    }
}
