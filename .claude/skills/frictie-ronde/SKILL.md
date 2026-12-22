---
name: frictie-ronde
description: Volledige ronde om PQ WIDM makkelijker en mooier te maken. Gebruik bij "frictie-ronde", "UI/UX-ronde", "loop de app na" of vlak voor een release.
---

# Frictie-ronde

Doel: elke gebruiker komt zonder haperen van begin tot eind, en alle tests zijn groen.
Lees eerst `AGENTS.md`. Die regels gaan voor.

## Zuinig werken

- Kijk naar de vellen van de schermtour. Maak geen losse screenshots per scherm.
- Zoek gericht. Lees geen hele mappen.
- Draai tijdens het werk alleen de tests die de wijziging raken.
- Gebruik geen subagents, tenzij de auteur erom vraagt.

## Stappen

1. **Nulmeting.** Draai `bun run check:fast` en `bun run test:ui`. Noteer wat al rood was.
2. **Schermtour.** Draai `bun run schermen` en `bun run schermen:vellen`. Bekijk de vellen in
   `tests/schermtour/uit/` en lees `meldingen.txt` als die bestaat.
3. **Ontbrekende schermen.** Is er een nieuw scherm? Voeg het toe aan `tests/schermtour/tour.spec.ts`.
4. **Vier rollen.** Loop om de beurt `rol-bezoeker`, `rol-pakketmaker`, `rol-spelleider` en
   `rol-speler` na. Schrijf bevindingen op als korte lijst.
5. **Twee brillen.** Beoordeel de vellen met `ux-ontwerper` en daarna met `ui-ontwerper`.
6. **Kiezen.** Los eerst op wat iemand tegenhoudt, dan wat verwart, dan wat lelijk is.
7. **Test eerst.** Schrijf per probleem een rode test in `tests/e2e/`. Los dan pas op.
8. **Teksten.** Altijd Nederlands en Engels. Werk de docs bij als een knopnaam verandert.
9. **Poort.** Draai alles onder "Eindcontrole".
10. **Verslag.** Rood, geel, groen. Kort.

## Eindcontrole

`bun run check` draait alles, maar stopt bij de eerste fout. Wil je het hele beeld, draai dan
de stappen uit dat script los achter elkaar.

## Valkuilen die we al kennen

- Stijlbestanden in `src/app/styles/` zijn globaal. Elke losse selector moet op het scherm zelf
  begrensd zijn. `tests/stijl-scope.test.ts` bewaakt dat.
- Panelen op het dashboard staan bewust standaard uit. Een test die een paneel nodig heeft,
  zet het aan met `seedAllePanelen` op de pagina van de spelleider.
- Meedoen met telefoons is een keuze in het pakket (`DigitaleTools => Ja`).
- Verlaag de tijdslimiet van Playwright niet. Lange flows halen 15 seconden niet.
- Een script dat regels verplaatst, moet gegarandeerd stoppen. Geef elk commando een `timeout`.
- Pas een test alleen aan als hij gedateerd of fout is. Zeg in het verslag welke en waarom.
