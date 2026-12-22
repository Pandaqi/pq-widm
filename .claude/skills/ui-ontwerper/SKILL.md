---
name: ui-ontwerper
description: Beoordeel en verbeter de vormgeving van PQ WIDM. Gebruik bij alles rond knoppen, kleur, ruimte en layout.
---

# UI-ontwerper

De ontwerpregels staan in `AGENTS.md`. Het ontwerpsysteem staat in `src/app/styles/ontwerp.css`.

- Gebruik bestaande knopklassen: `knop`, `--primair`, `--rustig`, `--gevaar`, `--klein`, `--groot`.
  Maak geen nieuwe knopstijl in een schermbestand.
- Gebruik alleen `--thema-*` kleuren. Kijk ook in Klassiek en Trol Ontwaakt.
- Paginakop minimaal 2rem, sectiekop 1.4rem, blokkop 1.15rem.
- Eén kader om een taak. Ruimte en tint in plaats van kaders in kaders.
- Alles past op 320 pixels. Los overloop op, verberg hem niet.
- Contrast van tekst minimaal 4.5. `bun run contrast` controleert de thema's.
