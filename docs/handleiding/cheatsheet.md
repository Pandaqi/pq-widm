---
pageClass: cheatsheet-pagina
title: Cheatsheet
description: De basis van het .widm-formaat op één A4.
---

# Cheatsheet

Print deze pagina op A4. Je hebt dan de vier niveaus, de basisregel, lijsten,
tekstblokken en de belangrijkste sneltoetsen bij de hand.

![QR-code naar de online handleiding](/cheatsheet-qr.svg)

Scan de code voor de volledige handleiding. Zonder scanner typ je het adres
`https://pandaqi.github.io/pq-widm/`.

## De vier niveaus

| Niveau | Schrijf je zo | Waarvoor |
|--------|---------------|----------|
| 1 | `# Pakket`, `# Spelers`, `# Mol`, `# Opdrachten` | Een sectie |
| 2 | `## Tiamo`, `## De avond` | Een speler of opdracht |
| 3 | `### Timer`, `### Test` | Een tool |
| 4 | `#### Slot: hek`, `#### Vraag` | Een eigenschap |

Een kop is alleen een naam. Zet er geen `=>` in.

## De basisregel

```text
Sleutel => Waarde
Naam => De avond van Tiamo
Duur => 20m
```

Een regel met `=>` is een instelling. De sleutel staat links, de waarde rechts.
Een nieuwe regel begint een nieuwe instelling.

## Lijsten

```text
Spelers => Tiamo | Noor | Bram
Fases => 5m | 10m | 5m
```

Een pijp scheidt de onderdelen. Wil je een letterlijke pijp in de tekst, schrijf
dan `\|`.

## Tekstblokken

```text
Intro => De groep staat klaar bij de deur. | De klok loopt zodra de eerste speler beweegt.
```

Zet de tekst direct achter de pijl. Een `\n` of een ` | ` met spaties eromheen
begint een nieuwe regel. Je mag de tekst ook op de volgende regels zetten en
twee spaties laten inspringen. Een `>` direct na de pijl werkt nog steeds.

## Veelgebruikte sleutels

| Sleutel | Voorbeeld | Betekenis |
|---------|-----------|-----------|
| `Naam` | `Naam => hoofdklok` | Naam van de tool |
| `Duur` | `Duur => 20m` | Tijd, als `90s`, `5m`, `1u` of kaal in minuten |
| `AantalSpelers` | `AantalSpelers => 6` | Controle op het aantal namen |
| `Thema` | `Thema => basis` | Aanbeveling voor het thema |
| `Correct` | `Correct => Noor` | Het juiste antwoord |
| `Code` | `Code => 4711` | De code van een slot |
| `Pogingen` | `Pogingen => 3` | Aantal kansen, nul is onbeperkt |
| `Volgorde` | `Volgorde => welkom \| test` | Volgorde van eigenschappen of scènes |

## Sneltoetsen

| Toets | Wat het doet |
|-------|--------------|
| `Spatie` | Volgende scène of volgende kandidaat |
| `Pijl links` | Vorige scène |
| `B` | Zwart beeld aan of uit |
| `P` | Pauze in de schermen of de executie |
| `Ctrl + .` | Stop de executie |
| `1` tot `7` | Geluidsbord van de spelleider |

Sneltoetsen doen niets terwijl je in een tekstvak typt.

## Controleer je tekst

1. Open de app op [widm.pandaqi.com](https://widm.pandaqi.com) en kies
   **Editor**.
2. Kijk naar de meldingen aan de rechterkant.
3. Los de rode fouten op. Waarschuwingen mag je laten staan.
4. Kies **Download .widm**.

De volledige uitleg staat in de [handleiding](/handleiding/) en in de
[toolreferentie](/tools/referentie).
