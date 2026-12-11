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
export function spelleiderTool(this: SpelleiderContext, toolId: string): SpelleiderTool | undefined {
    for (const item of this.spelleiderDefinitie?.draaiboek ?? []) {
        const tool = item.tools.find((kandidaat) => kandidaat.id === toolId);
        if (tool)
            return tool;
    }
    return undefined;
}
/**
 * Start de eerste tool van een opdracht. De executie doet niet mee: die
 * vraagt eerst om een afvaller en een plan in het eigen paneel.
 */
export function startSpelleiderTool(this: SpelleiderContext, toolId: string): void {
    const tool = this.spelleiderTool(toolId);
    if (!tool)
        return;
    switch (tool.type) {
        case "timer":
            if (this.timer?.toolId !== toolId)
                this.onTimerStart(toolId);
            break;
        case "code":
            if (this.code?.toolId !== toolId)
                this.onCodeStart(toolId);
            break;
        case "schermen":
            if (this.schermenSessie?.toolId !== toolId)
                this.onSchermenStart(toolId);
            break;
        case "test": {
            if (this.testSessie?.toolId !== toolId) {
                const testDefinitie = this.testen.find((item) => item.toolId === toolId);
                if (testDefinitie)
                    this.onTestStart(testDefinitie);
            }
            break;
        }
        case "mol":
            if (this.mol?.toolId !== toolId)
                this.onMolStart(toolId);
            break;
        case "portofoon":
            if (this.portofoon?.toolId !== toolId)
                this.onPortofoonStart(toolId);
            break;
        case "hoofdkwartier":
            if (!this.hoofdkwartierSessies.some((sessie) => sessie.toolId === toolId)) {
                this.onHoofdkwartierStart(toolId);
            }
            break;
        case "executie":
            this.startExecutieTool(toolId);
            break;
    }
}
/**
 * De executie start alleen met een veilig plan. Bij een gedeelde stand of
 * een handmatige bron wijst de melding naar het executiepaneel, zodat Start
 * nooit stil niets doet.
 */
export function startExecutieTool(this: SpelleiderContext, toolId: string): void {
    const definitie = this.executies.find((item) => item.toolId === toolId);
    if (!definitie)
        return;
    const start = spelleiderExecutieStart(definitie, this.testUitslag, this.sessie?.spelers.map((speler) => speler.naam) ?? [], this.sessie?.mol, this.vrijstellingen);
    if (!start) {
        this.toonSpelleiderMelding(t("spelleider.paneel.executieKies"));
        document
            .querySelector(".executie-paneel")
            ?.scrollIntoView({ block: "start" });
        return;
    }
    this.onExecutieStart(toolId, start.plan, start.veilig);
}
export function toonSpelleiderMelding(this: SpelleiderContext, tekst: string): void {
    this.spelleiderMelding = tekst;
    if (this.spelleiderMeldingTimer)
        clearTimeout(this.spelleiderMeldingTimer);
    this.spelleiderMeldingTimer = setTimeout(() => {
        this.spelleiderMelding = "";
    }, 8000);
}
/** Sluit de tool van een opdracht, maar alleen als die ook echt loopt. */
export function stopSpelleiderTool(this: SpelleiderContext, toolId: string): void {
    const tool = this.spelleiderTool(toolId);
    if (!tool)
        return;
    switch (tool.type) {
        case "timer":
            if (this.timer?.toolId === toolId)
                this.onTimerStop();
            break;
        case "code":
            if (this.code?.toolId === toolId)
                this.onCodeStop();
            break;
        case "schermen":
            if (this.schermenSessie?.toolId === toolId)
                this.onSchermenStop();
            break;
        case "test":
            if (this.testSessie?.toolId === toolId)
                this.onTestSluit();
            break;
        case "mol":
            if (this.mol?.toolId === toolId)
                this.onMolStop();
            break;
        case "portofoon":
            if (this.portofoon?.toolId === toolId)
                this.onPortofoonStop();
            break;
        case "hoofdkwartier":
            this.onHoofdkwartierStop(toolId);
            break;
        case "executie":
            if (this.executie?.toolId === toolId)
                this.onExecutieStop();
            break;
    }
}
/** Het draaiboek bedient niet alleen de stand, maar ook de tools erachter. */
export function spelleiderActie(this: SpelleiderContext, actie: SpelleiderActie): {
    uitslag: SpelleiderUitslag;
    bericht?: string;
    volgende?: string | null;
} {
    const vorige = this.spelleider?.state.actief ?? null;
    const uitkomst = this.onSpelleiderActie(actie);
    if (uitkomst.uitslag !== "ok")
        return uitkomst;
    const plan = spelleiderToolplan(this.spelleiderDefinitie, vorige, actie, uitkomst.volgende ?? null);
    for (const toolId of plan.stoppen)
        this.stopSpelleiderTool(toolId);
    if (plan.starten)
        this.startSpelleiderTool(plan.starten);
    return uitkomst;
}
/** De noodknop zet scherm, this.timer en geluid in één keer stil. */
export function spelleiderNoodstop(this: SpelleiderContext): void {
    const vorige: NoodstopVorige = {
        zwart: this.schermenSessie?.state.zwart ?? false,
        pauze: this.schermenSessie?.state.pauze ?? false,
        geluidAan: this.spelleider?.state.geluidAan ?? true,
        timerLoopt: this.timer?.state.status === "loopt",
        projectie: this.spelleider?.state.projectie ?? null,
    };
    if (this.schermenSessie) {
        this.onSchermenState({
            ...this.schermenSessie.state,
            zwart: true,
            revisie: this.schermenSessie.state.revisie + 1,
        });
    }
    const actieveTimer = this.timer;
    if (actieveTimer && vorige.timerLoopt) {
        const definitie = this.timers.find((item) => item.toolId === actieveTimer.toolId);
        if (definitie) {
            this.onTimerState(bedienTimer(definitie, actieveTimer.state, "pauze", Date.now(), "spelleider"));
        }
    }
    stopGeluid();
    this.onSpelleiderActie({ soort: "noodstop", vorige });
}
export function spelleiderHerstel(this: SpelleiderContext): void {
    const vorige = this.spelleider?.state.noodstop?.vorige;
    const uitkomst = this.onSpelleiderActie({ soort: "herstel" });
    if (uitkomst.uitslag !== "ok" || !vorige)
        return;
    if (this.schermenSessie) {
        this.onSchermenState({
            ...this.schermenSessie.state,
            zwart: vorige.zwart,
            pauze: vorige.pauze,
            revisie: this.schermenSessie.state.revisie + 1,
        });
    }
    const actieveTimer = this.timer;
    if (actieveTimer && vorige.timerLoopt) {
        const definitie = this.timers.find((item) => item.toolId === actieveTimer.toolId);
        if (definitie) {
            this.onTimerState(bedienTimer(definitie, actieveTimer.state, "start", Date.now(), "spelleider"));
        }
    }
}
export function spelleiderLogExport(this: SpelleiderContext, tekst: string): void {
    if (!this.sessie)
        return;
    downloadTekst(tekst, `log-${this.sessie.naam}`, "tekst");
}
export function kopieerDiagnostiek(this: SpelleiderContext): void {
    const d = this.diagnose;
    if (!d)
        return;
    const tekst = `transport=${d.transport.join(",")} status=${d.status} ` +
        `peers=${d.peers} verzonden=${d.verzonden} ` +
        `ontvangen=${d.ontvangen} geweigerd=${d.geweigerd}`;
    void this.kopieer(tekst, "diagnose");
}
export function activiteitOpnieuw(this: SpelleiderContext): void {
    if (!this.sessie)
        return;
    this.startKamer(zorgKamerId(this.sessie.id, this.sessie.kamer));
}
export function kiesBestand(this: SpelleiderContext, event: Event): void {
    const invoer = event.currentTarget as HTMLInputElement;
    const bestand = invoer.files?.[0];
    if (bestand)
        this.onImport(bestand);
    invoer.value = "";
}
