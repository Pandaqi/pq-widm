import { mount } from "svelte";
import App from "./app/App.svelte";
import "./app/app.css";
import { laadStandaardTaal } from "./core/i18n";

const doel = document.getElementById("app");
if (!doel) {
  throw new Error("De app-container ontbreekt.");
}

await laadStandaardTaal();

export default mount(App, { target: doel });
