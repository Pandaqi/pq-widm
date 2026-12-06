import { mount } from "svelte";
import App from "./app/App.svelte";
import "./app/app.css";

const doel = document.getElementById("app");
if (!doel) {
  throw new Error("De app-container ontbreekt.");
}

export default mount(App, { target: doel });
