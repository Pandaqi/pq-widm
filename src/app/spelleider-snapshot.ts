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
export function maakSnapshot(this: SpelleiderContext, huidig: WidmSessieBestand, voorSpeler = false, kijker = "", apparaat = ""): KamerSnapshot {
    const testSessie = this.testSessie;
    const timer = this.timer;
    const code = this.code;
    const portofoon = this.portofoon;
    const test = testSessie ? this.testen.find((item) => item.toolId === testSessie!.toolId)
        : undefined;
    const projectie = testSessie && test
        ? maakTestProjectie(test, testSessie, kijker ? spellenProjectieVoorSpeler(huidig, kijker) : undefined)
        : undefined;
    const klaar = testSessie ? huidig.spelers.filter((speler) => testSessie.antwoorden[speler.naam]?.klaar).length
        : undefined;
    const uitslag = this.uitslagProjectie;
    const schermenStand = schermenSessieVanSessie(huidig);
    const schermenDefinitie = schermenStand
        ? this.schermen.find((item) => item.toolId === schermenStand.toolId)
        : undefined;
    const show = schermenStand && schermenDefinitie
        ? showSnapshot(schermenDefinitie, schermenStand.state, this.geluidVolume)
        : undefined;
    const timerDefinitie = timer ? this.timers.find((item) => item.toolId === timer!.toolId)
        : undefined;
    const timerBeeld: TimerProjectie | undefined = timer && timerDefinitie
        ? timerProjectie(timerDefinitie, timer.state, Date.now(), {
            voorSpeler,
        })
        : undefined;
    const codeDefinitie = code ? this.codes.find((item) => item.toolId === code.toolId)
        : undefined;
    const codeBeeld: CodeProjectie | undefined = code && codeDefinitie ? codeProjectie(codeDefinitie, code.state) : undefined;
    const chatDefinitie = portofoon ? this.portofoons.find((item) => item.toolId === portofoon.toolId)
        : undefined;
    const portofoonBeeld: PortofoonProjectie | undefined = voorSpeler && kijker ? portofoonVoorKijker(huidig, kijker) : undefined;
    const codeScène = voorSpeler
        ? undefined
        : codeSchermVan(this.codes, code, this.schermen);
    const codeScherm: ShowSnapshot | undefined = code && codeScène
        ? {
            versie: 1,
            id: `code:${code.toolId}`,
            naam: codeScène.scène.naam,
            scene: codeScène.scène,
            volgende: null,
            zwart: false,
            pauze: false,
            automatisch: false,
            sinds: 0,
            wachtTot: null,
            revisie: codeScène.nummer,
            geluidAan: true,
            volume: this.geluidVolume,
        }
        : undefined;
    const hqProjecties = voorSpeler && apparaat
        ? hoofdkwartierProjectiesVoorSessie(huidig, apparaat)
        : [];
    const molBeeld = voorSpeler && kijker ? molVoorKijker(huidig, kijker) : undefined;
    const media = voorSpeler ? undefined : this.mediaProjectie;
    const bouw = (gekozen: MediaProjectie | undefined): KamerSnapshot => kamerSnapshot(huidig, {
        test: projectie,
        uitslag,
        testKlaar: klaar,
        testExecutie: Boolean(testSessie?.executie),
        show,
        executie: this.executieBeeld,
        timer: timerBeeld,
        code: codeBeeld,
        codeScherm,
        portofoon: portofoonBeeld,
        hoofdkwartier: hqProjecties,
        mol: molBeeld ?? undefined,
        spelleider: spelleiderProjectieVanSessie(huidig, this.spelleiderStand) ?? undefined,
        media: gekozen,
    });
    let snapshot = bouw(media);
    if (media) {
        let budget = MEDIA_PROJECTIE_MAX_BYTES;
        while (bytesVan(snapshot) > MAX_BERICHT_BYTES - 2048 &&
            budget > 4096) {
            budget = Math.floor(budget / 2);
            snapshot = bouw(begrensMediaProjectie(media, budget));
        }
    }
    return snapshot;
}
export function stuurStand(this: SpelleiderContext, alleenScherm = false): void {
    if (!this.sessie || !this.verbinding)
        return;
    for (const deelnemer of this.toegelaten) {
        if (alleenScherm && deelnemer.rol !== "scherm")
            continue;
        const snapshot = this.maakSnapshot(this.sessie, deelnemer.rol === "speler", deelnemer.naam ?? "", deelnemer.apparaat);
        this.verbinding.stuur("stand", snapshot, deelnemer.peerId);
    }
}
export async function kopieer(this: SpelleiderContext, tekst: string, soort: string): Promise<void> {
    try {
        await navigator.clipboard.writeText(tekst);
        this.gekopieerd = soort;
        setTimeout(() => {
            if (this.gekopieerd === soort)
                this.gekopieerd = "";
        }, 3000);
    }
    catch {
        this.gekopieerd = "fout";
    }
}
