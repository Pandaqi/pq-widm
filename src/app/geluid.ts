/**
 * Geluid voor de schermen. De plannen komen uit de kern; deze module zet ze om
 * in Web Audio. Er wordt niets van het netwerk gehaald.
 *
 * Een browser start audio pas na een gebruikersactie. Daarom doet `speelCue`
 * niets voordat `ontgrendelGeluid()` is gelukt. De projectie roept dat aan bij
 * de eerste klik, de presentator bij "Geluid testen".
 */
import { maakCuePlan, type CueRuis, type CueToon, type SchermGeluid } from "../core/schermen";
import { maakSpelleiderCuePlan, type SpelleiderCue } from "../core/spelleider";

interface WakeAudioContext {
  state: string;
  currentTime: number;
  destination: AudioDestinationNode;
  resume(): Promise<void>;
  createGain(): GainNode;
  createOscillator(): OscillatorNode;
  createBuffer(channels: number, lengte: number, rate: number): AudioBuffer;
  createBufferSource(): AudioBufferSourceNode;
  sampleRate: number;
}

type AudioContextCtor = new () => WakeAudioContext;

let context: WakeAudioContext | null = null;
let ontgrendeld = false;
let bronnen: AudioScheduledSourceNode[] = [];

function audioContext(): WakeAudioContext | null {
  if (typeof window === "undefined") return null;
  const venster = window as unknown as {
    AudioContext?: AudioContextCtor;
    webkitAudioContext?: AudioContextCtor;
  };
  const Ctor = venster.AudioContext ?? venster.webkitAudioContext;
  if (!Ctor) return null;
  if (!context) context = new Ctor();
  return context;
}

/** Vraagt de browser om audio te mogen starten. Alleen na een klik. */
export async function ontgrendelGeluid(): Promise<boolean> {
  const audio = audioContext();
  if (!audio) return false;
  try {
    if (audio.state === "suspended") await audio.resume();
  } catch {
    return false;
  }
  ontgrendeld = audio.state === "running";
  return ontgrendeld;
}

export function geluidKlaar(): boolean {
  return ontgrendeld;
}

function bewaar(bron: AudioScheduledSourceNode): void {
  bronnen.push(bron);
  bron.addEventListener("ended", () => {
    bronnen = bronnen.filter((item) => item !== bron);
  });
}

/** Speelt één cue. Zonder ontgrendeld geluid gebeurt er niets. */
export function speelCue(cue: SchermGeluid, volume = 0.7): void {
  if (!ontgrendeld) return;
  speelPlan(maakCuePlan(cue), volume);
}

/** Het geluidsbord van de spelleider gebruikt dezelfde motor. */
export function speelSpelleiderCue(cue: SpelleiderCue, volume = 0.7): void {
  if (!ontgrendeld) return;
  speelPlan(maakSpelleiderCuePlan(cue), volume);
}

function speelPlan(
  plan: { tonen: CueToon[]; ruis?: CueRuis },
  volume: number,
): void {
  const audio = audioContext();
  if (!audio) return;

  const begin = audio.currentTime + 0.02;
  const master = audio.createGain();
  master.gain.value = Math.min(1, Math.max(0, volume));
  master.connect(audio.destination);

  for (const toon of plan.tonen) {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = toon.type;
    oscillator.frequency.value = toon.frequentie;
    const start = begin + toon.start;
    const eind = start + toon.duur;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.0001, toon.versterking),
      start + Math.min(0.04, toon.duur / 4),
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, eind);
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start(start);
    oscillator.stop(eind + 0.02);
    bewaar(oscillator);
  }

  if (plan.ruis) {
    const lengte = Math.max(1, Math.floor(plan.ruis.duur * audio.sampleRate));
    const buffer = audio.createBuffer(1, lengte, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < lengte; index += 1) {
      data[index] = (Math.random() * 2 - 1) * 0.6;
    }
    const source = audio.createBufferSource();
    source.buffer = buffer;
    const gain = audio.createGain();
    const start = begin + plan.ruis.start;
    const eind = start + plan.ruis.duur;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(plan.ruis.versterking, start + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.0001, eind);
    source.connect(gain);
    gain.connect(master);
    source.start(start);
    source.stop(eind + 0.02);
    bewaar(source);
  }
}

/** Stopt alles wat nog klinkt, bijvoorbeeld bij het sluiten van het scherm. */
export function stopGeluid(): void {
  for (const bron of bronnen) {
    try {
      bron.stop();
    } catch {
      // Een bron die al klaar is hoeft niet nog eens te stoppen.
    }
  }
  bronnen = [];
}
