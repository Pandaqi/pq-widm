# ADR-0004 · Opslag en de sessiegrens

- **Status:** Geaccepteerd
- **Datum:** 2026-12-06
- **Bewijs:** M01 (opslagadapter en shell), M04 (sessieopslag)
- **Gerelateerd:** [ADR-0002](./0002-toolcontract-en-package-runtime.md), [M04](../roadmap/04-app-en-sessies.md)

## Context

De M01-shell kan pakketten importeren en tools starten, maar heeft nog geen
sessiemodel. De roadmap beschrijft sessies in M04: spelers, mol, opdrachten,
resultaten, autosave, herstel na refresh en export/import. Als M01 al een
halve sessieopslag introduceert, ontstaan er twee waarheden en wordt een
codepakket na een reload zonder nieuwe vertrouwensvraag uitgevoerd.

Tegelijk moet de shell nu al veilig met opslag kunnen omgaan. Pakketcode krijgt
`ctx.opslag` en mag zelf lezen en schrijven; de app moet daar niet aan
vastlopen als `localStorage` ontbreekt of vol is.

## Beslissingen

### 1. De shell bewaart geen sessie in M01

M01 levert de architectuur en de shell. Een refresh of een gesloten tab
verwijdert de in-memory pakketten; dat is bewust en staat als M04-werk in de
roadmap. Er is nog geen sessie-id, geen autosave en geen herstel van
pakketcode. Daardoor kan een codepakket nooit stil opnieuw starten zonder de
trustvraag.

M04 voegde het echte sessiemodel toe: pakkettekst, installatie-id, spelers,
toolstatussen, resultaten en autosave. Een codepakket zonder lokale
installatie waarschuwt en vraagt om dezelfde `.widm-pakket` opnieuw te
importeren.

### 2. Opslag is een smalle adapter

`maakBrowserOpslag()` implements `Opslag` met drie operaties: `lees`,
`schrijf` en `verwijder`. De adapter:

- gebruikt `localStorage` als die beschikbaar is;
- vangt quota- en privacyfouten af en laat de app doorwerken;
- doet geen JSON- of sessiebeleid; dat hoort bij de caller;
- is voor tests vervangbaar door de in-memory adapter uit `tests/helpers.ts`.

De prefix is `pqwidm:v1:`. Een volgende schemaversie krijgt een nieuwe prefix
en een expliciete migratie; oude sleutels worden niet stil geherinterpreteerd.

### 3. Pakketcode en vertrouwen blijven gescheiden

De opslag bewaart geen code ten behoeve van automatisch herstel in M01. Als
M04 een pakket uit een sessie herstelt, moet de code nog steeds langs de
trustgrens of aantoonbaar dezelfde, al geaccepteerde codehash hebben. De
opslagadapter is geen beveiligingsgrens en de codehash is geen
handtekening.

## Gevolgen

- De M01-acceptatie bevat geen sessieherstel meer; dat criterium is verplaatst
  naar M04 en staat daar als echte gebruikersflow.
- De app werkt zonder `localStorage`; alleen de duurzaamheid van
  pakketcode-instellingen vervalt.
- Er is één opslagcontract voor ingebouwde tools en pakketten.
- Bij M04 is er een aparte sessieopslag gekomen in
  `src/app/sessie-opslag.ts`. Die leest en schrijft `localStorage` rechtstreeks,
  omdat de sessie synchroon vóór de eerste render nodig is. De prefix
  `pqwidm:v1:` blijft gelijk.

## Niet gekozen

- **Nu al een minimale sessie in M01**: te weinig domeinmodel en te veel
  kans op een tweede, afwijkende opslag.
- **Pakketcode automatisch uit `localStorage` herstarten**: doorbreekt de
  trustgrens na een reload.
- **IndexedDB in M01**: thema-assets en grotere sessies zijn pas in M03/M04
  nodig; de kleine adapter houdt de shell eenvoudig.
