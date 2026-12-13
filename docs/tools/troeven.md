# Troeven

Je wilt spelers jokers, vrijstellingen, pasvragen of verdubbelaars geven. Dit
hulpmiddel houdt per speler bij wat die heeft. Je hoeft alleen aan te zetten wat
je gebruikt. De rest blijft onzichtbaar.

De kortste route: zet een `### Troeven`-blok in je pakket, kies de soorten die
meedoen en geef de eerste joker uit.

## Wanneer gebruik je dit

- **Een opdracht levert een joker op.** Je geeft de winnaar één joker en de
  speler ziet hem meteen bij de test.
- **Iemand verdient een vrijstelling.** Je kiest Groen, Zwart of Groep en de
  speler is bij de volgende executie beschermd.
- **Je wilt een test spannender maken.** Je zet pasvragen en verdubbelaars aan,
  zodat spelers iets kunnen inzetten op een vraag.

## Zo gebruik je het

1. Open de tool via **Home** of via je pakket.
2. Zet de soorten aan die je gebruikt.
3. Kies bij **Bezit** een speler.
4. Gebruik **+1** en **-1** om jokers, pasvragen of verdubbelaars te tellen.
5. Geef een vrijstelling met de knoppen Groen, Zwart en Groep.
6. Laat een speler een troef inzetten bij **Inzet**. Kies de speler, de vraag en
   het antwoord.

De app weigert een stand onder nul. Een troef die je uitgeeft, komt in het
sessielogboek. Zo kun je later terugzoeken wie wat kreeg.

## Voorbeeld

```text
### Troeven
Naam => Troeven
Jokers => Ja
Vrijstellingen => Groen | Zwart | Groep
Pasvragen => Ja
Verdubbelaars => Ja
Inzet => 100

#### Joker: de eerste joker
Aantal => 1
Waarde => 1 punt
Verhandelbaar => Ja

#### Vrijstelling: de groene kaart
Soort => Groen
Voor => Noor
Verloopt => Ja
```

## Sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | Troeven | Naam van het blok in het draaiboek. |
| `Jokers` | ja/nee | `Nee` | Jokers verdienen en inzetten. |
| `Vrijstellingen` | lijst | leeg | `Groen`, `Zwart` en `Groep`, gescheiden door een pijp. |
| `Pasvragen` | ja/nee | `Nee` | Een testvraag mogen overslaan. |
| `Verdubbelaars` | ja/nee | `Nee` | Punten op één vraag verdubbelen. |
| `Inzet` | getal | `0` | Standaardbedrag voor een inzet op één testvraag. Nul is uit. |

### Joker

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Aantal` | getal | `1` | Hoeveel jokers er van deze soort bestaan. |
| `Waarde` | tekst | `1 punt` | Wat een joker waard is. |
| `Verhandelbaar` | ja/nee | `Nee` | Spelers mogen deze joker verkopen. |

### Vrijstelling

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Soort` | keuze | `Groen` | `Groen`, `Zwart` of `Groep`. |
| `Voor` | tekst | leeg | De speler of het team dat de vrijstelling bezit. |
| `Verloopt` | ja/nee | `Ja` | De vrijstelling vervalt na één ronde. |

## De drie vrijstellingen

- **Groen** maakt de speler zelf veilig.
- **Zwart** laat de speler iemand anders aanwijzen als afvaller.
- **Groep** beschermt een heel team.

## Technische details

De stand staat in `sessie.extra.spellen`. De motor staat in
`src/core/spellen`. De test en de executie lezen dezelfde stand. Een troef die
een speler inzet, wordt daarom meteen van zijn bezit afgeboekt.
