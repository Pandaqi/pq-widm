import "./app/dev-vlaggen";
import { mount } from "svelte";
import App from "./app/App.svelte";
import { startRouteToepassen } from "./app/router";
import "./app/app.css";
import { laadStartTaal } from "./core/i18n";
import { leesInstellingen } from "./app/instellingen";
import { themaVariabelen } from "./core/thema/css";
import { laadStandaardThema } from "./core/thema/standaard-lader";
import { startThema } from "./core/thema/winkel";

const doel = document.getElementById("app");
if (!doel) {
  throw new Error("De app-container ontbreekt.");
}

// Zet meteen de basisvariabelen neer, zodat er geen flits van een ongestyled
// document is voordat het echte thema geladen is.
for (const [naam, waarde] of Object.entries(
  themaVariabelen(laadStandaardThema()),
)) {
  document.documentElement.style.setProperty(naam, waarde);
}

// De taal hoort bij dit apparaat. Een eerdere keuze gaat voor, anders volgt de
// app de taal van de browser.
await laadStartTaal(leesInstellingen().taal);
await startThema();
startRouteToepassen();

export default mount(App, { target: doel });
