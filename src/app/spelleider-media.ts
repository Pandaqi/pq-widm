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
export async function syncMedia(this: SpelleiderContext): Promise<void> {
    if (this.mediaSynchroniseert)
        return;
    if (!this.sessie || !this.verbinding)
        return;
    this.mediaSynchroniseert = true;
    try {
        const vers = actieveSessie();
        if (!vers || vers.id !== this.sessie.id)
            return;
        const bron = toolUitSessie(vers, "media");
        const bewaard = leesOpdrachtSessie(vers, "media", isMediaState);
        if (!bron || !bewaard) {
            this.stopMediaProjectie();
            return;
        }
        const definitie = mediaDefinitieVanWaarden(bron.waarden, bron.records, {
            toolId: "media",
            naam: "Media",
        });
        const stand = leesMediaState(maakMediaState(definitie), bewaard.state);
        const toon = stand.wachtOpStart ||
            stand.bezig ||
            stand.zwart ||
            stand.actief !== null;
        if (!toon) {
            this.stopMediaProjectie();
            return;
        }
        if (this.mediaProjectie?.stand.revisie === stand.revisie)
            return;
        const installatieId = vers.pakket.installatieId;
        const { fotomuur, bestanden } = await bouwMediaPayload(vers, definitie);
        this.mediaProjectie = begrensMediaProjectie(maakMediaProjectie(definitie, stand, {
            ...(installatieId ? { installatieId } : {}),
            ...(vers.pakket.codeHash
                ? { pakketId: vers.pakket.codeHash }
                : {}),
            fotomuur,
            bestanden,
        }));
        this.stuurStand(true);
        this.stuurMediaBestandenNaarSchermen();
    }
    finally {
        this.mediaSynchroniseert = false;
    }
}
export function stopMediaProjectie(this: SpelleiderContext): void {
    if (!this.mediaProjectie)
        return;
    this.mediaProjectie = undefined;
    this.mediaGestuurd.clear();
    this.stuurStand(true);
}
export function mediaSetVoor(this: SpelleiderContext, peerId: string): Set<string> {
    let gedaan = this.mediaGestuurd.get(peerId);
    if (!gedaan) {
        gedaan = new Set<string>();
        this.mediaGestuurd.set(peerId, gedaan);
    }
    return gedaan;
}
export function stuurMediaBestandenNaarSchermen(this: SpelleiderContext): void {
    const projectie = this.mediaProjectie;
    const kamer = this.verbinding;
    if (!projectie || !kamer)
        return;
    for (const deelnemer of this.toegelaten) {
        if (deelnemer.rol !== "scherm")
            continue;
        void stuurMediaBestanden(kamer, projectie, deelnemer.peerId, this.mediaSetVoor(deelnemer.peerId));
    }
}
