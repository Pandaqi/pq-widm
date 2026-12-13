# Bommen

Je wilt een tikkende bom met een geldbedrag eraan. De klok loopt af. Gaat hij
af, dan kost dat de groep geld. Dit hulpmiddel bedient de klok en het bedrag.

De kortste route: zet een `### Bommen`-blok in je pakket, open de tool en start
de eerste bom.

## Wanneer gebruik je dit

- **Een opdracht moet snel.** De bom tikt en de groep moet samenwerken voordat
  de tijd om is.
- **Je wilt een risico toevoegen.** Bij elke tik gaat er tijd af. Hoe langer ze
  wachten, hoe duurder het wordt.
- **Je speelt een saboteur in de hand.** De mol kan de bom laten aflopen zonder
  dat iemand het doorheeft.

## Zo gebruik je het

1. Open de tool via **Home** of via je pakket.
2. Kies een bom of maak een nieuwe.
3. Druk op **Start**. De klok loopt.
4. Met **Tik 10 seconden** gaat de tijd tien seconden omlaag.
5. Met **Stop** zet je de bom stil voordat hij afgaat.
6. Als de bom afgaat, gaat het geld van de pot af en staat het in het log.

Een zichtbare bom laat de klok aan de spelers zien. Een verborgen bom telt
stilletjes door. De spelleider ziet altijd de stand.

## Voorbeeld

```text
### Bommen
Naam => De bom
Munteenheid => euro

#### Bom: de rode knop
Tijd => 60s
Geld => 250
Zichtbaar => Ja
```

## Sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | Bommen | Naam van het blok in het draaiboek. |
| `Munteenheid` | tekst | `euro` | Het woord achter een bedrag. |

### Bom

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Tijd` | duur | `60s` | Hoe lang de bom loopt. |
| `Geld` | getal | `0` | Geld dat bij ontploffing uit de pot gaat. |
| `Zichtbaar` | ja/nee | `Nee` | Spelers zien de aftellende klok. |

## Technische details

De stand staat in `sessie.extra.spellen`. De motor staat in
`src/core/spellen`. Het bedrag gaat van de pot af. De bom stopt vanzelf als de
tijd op is.
