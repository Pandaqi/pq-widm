# Biecht

Je wilt de mol één vraag stellen. De mol antwoordt met waar, onwaar of een kort
tekst. De app bewaart het antwoord, maar zegt nooit of de mol liegt. De
spelleider bepaalt vooraf of de mol moet liegen, wisselt of vrij is.

De kortste route: zet een `### Biecht`-blok met één of meer vragen in je pakket,
open de tool, stel een vraag en kies het antwoord.

## Zo gebruik je het

1. Open de tool via **Home**.
2. Kies een vraag of typ zelf een vraag.
3. Druk op **Stel de vraag**.
4. De mol antwoordt met **Waar**, **Onwaar** of een tekst.
5. De app bewaart het antwoord en sluit de vraag.
6. Met **Geen antwoord** sla je de vraag over. Dat kost niets.

De mol wordt nergens genoemd. De app toont geen oordeel en geen score. De
spelleider ziet alleen de vraag en het antwoord.

## Voorbeeld

```text
### Biecht
Naam => De biecht
Modus => WaarOnwaar
Liegen => Wissel
Kosten => 0
Betaal => Gratis
Hint => De mol mag liegen.
MaxVragen => 2

#### Vraag: de sleutel
Vraag => Ligt de sleutel in de kast?
Van => Noor
Onderwerp => De sleutel
Kosten => 0
Betaal => Gratis

#### Vraag: de gang
Vraag => Ben je door de gang gelopen?
Van => Bram
Onderwerp => De gang
```

## Sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | Biecht | Naam van de tool |
| `Modus` | keuze | WaarOnwaar | `WaarOnwaar`, `Tekst` of `Vrij` |
| `Liegen` | keuze | Nee | `Nee`, `Ja`, `Wissel` of `Vrij` |
| `Kosten` | getal | 0 | Prijs van een vraag |
| `Betaal` | keuze | Gratis | `Gratis`, `Punten`, `Geld` of `Joker` |
| `Hint` | tekstblok | leeg | Aanwijzing voor de spelleider |
| `MaxVragen` | getal | 0 | Maximum aantal vragen, 0 is onbeperkt |

### Vraag

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Vraag` | tekstblok | eigenschapsnaam | De vraag |
| `Van` | tekst | leeg | Wie de vraag stelt |
| `Onderwerp` | tekst | leeg | Waar de vraag over gaat |
| `Kosten` | getal | 0 | Prijs van deze vraag |
| `Betaal` | keuze | Gratis | Betaalmiddel van deze vraag |

## Waar, onwaar of tekst

Bij `Modus => WaarOnwaar` zijn er twee knoppen. Een ander antwoord wordt
geweigerd. Bij `Tekst` en `Vrij` is er een invoerveld. Een leeg antwoord telt
niet als antwoord. Gebruik dan **Geen antwoord**.

`Liegen` is alleen voor de spelleider. De app toont de algemene regel, maar niet
of dit antwoord waar of onwaar was. De mol mag tijdens het spel wisselen. De app
beoordeelt het antwoord nooit.

## Kosten en hints

Een vraag kan punten, geld of een joker kosten. De prijs staat op de vraag of op
de tool en is op het scherm zichtbaar. De app controleert de betaling niet zelf
en boekt niets af. Reken handmatig af of gebruik de
[hintwinkel](/tools/hints) voor de spellenstand.

Een biecht kan ook een hint opleveren. De `Hint` staat achter **Spelleider** in
de vraag. Zet hem daarnaast in je draaiboek of in de hintwinkel. De app bewaart
het antwoord, niet de beloning.

## Randgevallen

| Situatie | Wat de app doet |
|----------|-----------------|
| Ongeldig waar/onwaar-antwoord | De app weigert het |
| Leeg antwoord | De app weigert het |
| Geen antwoord | De app bewaart "geen antwoord", zonder straf |
| Maximum bereikt | De app weigert een nieuwe vraag |
| Nieuwe vraag tijdens een open vraag | De oude vraag sluit zonder straf |

## Technische details

De kern staat in `src/core/biecht`. De stand bevat de modus, de antwoorden en de
open vraag. De mol komt niet in de stand, de log of de view. De stand staat in
`sessie.extra.opdrachten.biecht`. De tests staan in
`tests/opdrachten-biecht.test.ts`.
