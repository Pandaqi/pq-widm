// Plain script, not an ES module. The runtime runs it with new Function.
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
  naam: "Hello helper",
  meta: {
    blurb: "A custom tool from package code.",
    familie: "demo",
    rollen: ["spelleider", "speler", "scherm"],
    tags: ["demo", "code"],
  },
  schema: {
    sleutels: {
      Tekst: { type: "tekst", label: "Text" },
    },
    records: {},
  },
  start(ctx) {
    ctx.root.textContent = String(ctx.waarden.Tekst ?? "No text provided.");
    ctx.root.classList.add("hallo-tool");
  },
  stop() {},
  state() {
    return { klaar: true };
  },
  summary() {
    return "Hello helper from code";
  },
  commands: {
    begroet(arg) {
      console.info("[hallo-tool]", arg ?? "hello");
    },
  },
});
