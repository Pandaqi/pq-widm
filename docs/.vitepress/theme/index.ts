import DefaultTheme from "vitepress/theme";
import ToolIconen from "./ToolIconen.vue";
import "./cheatsheet.css";
import "./pq.css";

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component("ToolIconen", ToolIconen);
  },
};
