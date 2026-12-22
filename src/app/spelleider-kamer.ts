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
export function startKamer(
    this: SpelleiderContext,
    id: string,
    alleenDitApparaat = false,
): void {
    this.stopKamer();
    this.kamerId = id;
    this.deelLink = bouwDeelLink({ naam: "speler" }, "speler", id);
    const kamer = maakKamer({
        id,
        rol: "spelleider",
        apparaat: apparaatId(),
        alleenLokaal: alleenDitApparaat || this.alleenLokaal,
    });
    this.verbinding = kamer;
    this.status = kamer.status();
    this.diagnose = kamer.diagnose();
    this.toegelaten = this.sessie ? leesToegelaten(this.sessie.id) : [];
    this.opschonen.push(kamer.opStatus((nieuw) => {
        this.status = nieuw;
        this.diagnose = kamer.diagnose();
        if (nieuw === "verbonden")
            setTimeout(() => this.stuurStand(), 50);
    }));
    this.opschonen.push(kamer.opDeelnemers((lijst) => {
        this.coreDeelnemers = lijst;
        this.koppelPeers(lijst);
    }));
    this.opschonen.push(kamer.opBericht(this.verwerk));
    void this.maakQr(id);
}
export function stopKamer(this: SpelleiderContext): void {
    for (const fn of this.opschonen)
        fn();
    this.opschonen = [];
    this.verbinding?.sluit();
    this.verbinding = null;
    this.coreDeelnemers = [];
    this.toegelaten = [];
    this.wachtrij = [];
    this.voorkeurPeers.clear();
    this.status = "offline";
    this.diagnose = null;
    this.qr = "";
}
export async function maakQr(this: SpelleiderContext, id: string): Promise<void> {
    try {
        const { default: QRCode } = await import("qrcode");
        const beeld = await QRCode.toDataURL(this.deelLink, {
            margin: 1,
            width: 240,
            color: { dark: "#111411", light: "#ffffff" },
        });
        if (this.kamerId === id)
            this.qr = beeld;
    }
    catch {
        if (this.kamerId === id)
            this.qr = "";
    }
}
export function verzoekVan(this: SpelleiderContext, bericht: Bericht): JoinVerzoek | null {
    const data = berichtData(bericht);
    if (data.rol !== "speler" && data.rol !== "scherm")
        return null;
    const rol: KamerRol = data.rol;
    const apparaat = typeof data.apparaat === "string" && data.apparaat
        ? data.apparaat
        : bericht.van;
    const transport = this.coreDeelnemers.find((deelnemer) => deelnemer.peerId === bericht.van)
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
