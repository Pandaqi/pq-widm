// Gewoon script, geen ES-module. De runtime voert dit uit met new Function.
app.css(`
  .hallo-tool {
    padding: 1.5rem;
    border: 1px solid var(--kleur-rand, #4a4a4a);
    border-radius: 0.75rem;
    background: var(--kleur-paneel, #181818);
  }
`);

app.addTool({
  id: "hallo-tool",
  naam: "Hallo-hulpmiddel",
  meta: {
    blurb: "Een eigen tool uit pakketcode.",
    familie: "demo",
    rollen: ["spelleider", "speler", "scherm"],
    tags: ["demo", "code"],
  },
  schema: {
    sleutels: {
      Tekst: { type: "tekst", label: "Tekst" },
    },
    records: {},
  },
  start(ctx) {
    ctx.root.textContent = String(ctx.waarden.Tekst ?? "Geen tekst meegegeven.");
    ctx.root.classList.add("hallo-tool");
  },
  stop() {},
  state() {
    return { klaar: true };
  },
  summary() {
    return "Hallo-hulpmiddel uit code";
  },
  commands: {
    begroet(arg) {
      console.info("[hallo-tool]", arg ?? "hallo");
    },
  },
});
