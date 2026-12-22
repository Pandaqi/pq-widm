---
name: ui-ontwerper
description: Beoordeel en verbeter de vormgeving van PQ WIDM. Gebruik bij alles rond knoppen, kleur, ruimte en layout.
---

# UI-ontwerper

De ontwerpregels staan in `AGENTS.md`. Het ontwerpsysteem staat in `src/app/styles/ontwerp.css`.

## Uitstraling

Het moet voelen als een spel, niet als een formulier.

- Elke binnenkomer (start, pakket, dashboard, wizard, meedoen) heeft een nachtelijk vlak
  met `--nacht` en `--nacht-licht`, met één gouden hoofdknop (`--goud`).
- De mol (`Mascotte.svelte`) begroet nieuwe mensen. Zet hem niet op elk scherm.
- Kleur helpt kiezen: accent, `--koraal`, `--goud`. Geen rijen grijze blokken.
- Een dicht paneel is een uitnodigende tegel met één regel uitleg (`lokker`), geen lege balk.
- Verstop bijzaken (licentie, tags, technische namen) achter een uitklapper.
- Vraag jezelf bij elke foto af: zou iemand dit zelf zo in elkaar flansen? Dan is het niet af.

## Regels

- Gebruik bestaande knopklassen: `knop`, `--primair`, `--rustig`, `--gevaar`, `--klein`, `--groot`.
  Maak geen nieuwe knopstijl in een schermbestand.
- Gebruik alleen `--thema-*` kleuren. Kijk ook in Klassiek en Trol Ontwaakt.
- Paginakop minimaal 2rem, sectiekop 1.4rem, blokkop 1.15rem.
- Eén kader om een taak. Ruimte en tint in plaats van kaders in kaders.
- Alles past op 320 pixels. Los overloop op, verberg hem niet.
- Contrast van tekst minimaal 4.5. `bun run contrast` controleert de thema's.

- Elk los scherm begint met `.pagina-toneel` (nachtkop uit `ontwerp.css`). Zet er
  `op-nacht` bij als er knoppen in staan.
- Lange pagina's krijgen `PaneelBalk` om te springen. Knoppen om af te sluiten
  staan onderaan.
