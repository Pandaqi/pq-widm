/**
 * Vertaalde meta van een ingebouwde tool. De meta.ts houdt het id, de rollen
 * en de vlaggen. De woorden komen uit de actieve taal.
 */
import { t, type BerichtSleutel } from "../core/i18n";
import { toolMetaTeksten } from "./teksten";
import "./teksten-en-lader";

function heeft(sleutel: string): sleutel is BerichtSleutel {
  return Object.prototype.hasOwnProperty.call(toolMetaTeksten, sleutel);
}

function lees(id: string, veld: "naam" | "blurb" | "familie" | "tags"): string {
  const sleutel = `tool.${id}.${veld}`;
  return heeft(sleutel) ? t(sleutel) : "";
}

export function toolNaam(id: string): string {
  return lees(id, "naam") || id;
}

export function toolBlurb(id: string): string {
  return lees(id, "blurb");
}

export function toolFamilie(id: string): string {
  return lees(id, "familie");
}

export function toolTags(id: string): string[] {
  const waarde = lees(id, "tags");
  return waarde
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}
