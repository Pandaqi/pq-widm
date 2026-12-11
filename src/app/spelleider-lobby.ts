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
export function keurGoed(this: SpelleiderContext, verzoek: JoinVerzoek, speler?: string): void {
    const deelnemer: LobbyDeelnemer = {
        ...verzoek,
        status: "toegelaten",
        ...(speler ? { naam: speler } : {}),
    };
    this.toegelaten = [
        ...this.toegelaten.filter((item) => item.apparaat !== verzoek.apparaat),
        deelnemer,
    ];
    this.wachtrij = this.wachtrij.filter((item) => item.apparaat !== verzoek.apparaat);
    this.voorkeurPeers.set(verzoek.apparaat, verzoek.peerId);
    if (this.sessie && !bewaarToegelaten(this.sessie.id, this.toegelaten)) {
        this.toonSpelleiderMelding(t("kernui.spelleider.lobbyNietBewaard"));
    }
    this.verbinding?.stuur("welkom", {
        ok: true,
        speler: speler ?? null,
        sessie: this.sessie ? this.maakSnapshot(this.sessie, deelnemer.rol === "speler") : null,
    }, verzoek.peerId);
    if (speler)
        this.onPortofoonLid(speler);
    if (this.sessie)
        this.stuurStand();
    if (deelnemer.rol === "scherm" && this.verbinding && this.mediaProjectie) {
        void stuurMediaBestanden(this.verbinding, this.mediaProjectie, verzoek.peerId, this.mediaSetVoor(verzoek.peerId));
    }
}
export function weiger(this: SpelleiderContext, verzoek: JoinVerzoek): void {
    this.verbinding?.stuur("welkom", { ok: false, reden: "geweigerd" }, verzoek.peerId);
    this.wachtrij = this.wachtrij.filter((item) => item.apparaat !== verzoek.apparaat);
}
export function verwijder(this: SpelleiderContext, deelnemer: LobbyDeelnemer): void {
    if (deelnemer.naam)
        this.onPortofoonVerwijderLid(deelnemer.naam);
    this.mediaGestuurd.delete(deelnemer.peerId);
    this.verbinding?.stuur("weg", {}, deelnemer.peerId);
    this.toegelaten = this.toegelaten.filter((item) => item.apparaat !== deelnemer.apparaat);
    this.voorkeurPeers.delete(deelnemer.apparaat);
    if (this.sessie && !bewaarToegelaten(this.sessie.id, this.toegelaten)) {
        this.toonSpelleiderMelding(t("kernui.spelleider.lobbyWijzigingNietBewaard"));
    }
}
export function koppelPeers(this: SpelleiderContext, lijst: Deelnemer[]): void {
    // Een herlaad laat de oude peer nog even staan. De goedgekeurde peer
    // houdt voorrang, ook als hij nog niet in de lijst staat. Zo kaapt de
    // oude peer de stand niet en gaat hij nooit naar een dode verbinding.
    this.toegelaten = this.toegelaten.map((deelnemer) => {
        const match = koppelPeer(lijst, deelnemer.apparaat, deelnemer.peerId, this.voorkeurPeers.get(deelnemer.apparaat) ?? "");
        if (match && match.peerId !== deelnemer.peerId) {
            this.voorkeurPeers.set(deelnemer.apparaat, match.peerId);
        }
        return match ? { ...deelnemer, ...match } : deelnemer;
    });
    this.wachtrij = this.wachtrij.map((verzoek) => {
        const match = koppelPeer(lijst, verzoek.apparaat, verzoek.peerId);
        return match ? { ...verzoek, ...match } : verzoek;
    });
}
