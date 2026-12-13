# Verhoor

Je wilt de mol of een speler een vraag stellen. De ondervraagde antwoordt met
waar, onwaar of een korte tekst. Soms mag die liegen. De app bewaart het
antwoord en spreekt geen oordeel uit.

De kortste route: zet een `### Verhoor`-blok met één of meer vragen in je
pakket, open de tool en stel de eerste vraag.

## Wanneer gebruik je dit

- **De groep ondervraagt de mol.** Eén vraag, één antwoord. De groep moet zelf
  bepalen of het antwoord klopt.
- **Spelers ondervragen elkaar.** Iemand moet antwoorden en mag liegen. De rest
  let op de reactie.
- **Een getuige moet iets bevestigen.** Je stelt een vraag waar alleen waar of
  onwaar op past en bewaart het antwoord.

## Zo gebruik je het

1. Open de tool via **Home** of via je pakket.
2. Kies een vraag of typ zelf een vraag.
3. Druk op **Stel de vraag**.
4. De ondervraagde kiest **Waar**, **Onwaar** of typt een tekst.
5. De app bewaart het antwoord en sluit de vraag.
6. Met **Geen antwoord** sla je de vraag over. Dat kost niets.

De mol wordt nergens genoemd. De app toont geen oordeel en geen score. De
spelleider ziet alleen de vraag en het antwoord.

## Voorbeeld

```text
### Verhoor
Naam => Het verhoor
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
| `Naam` | tekst | Verhoor | Naam van het blok in het draaiboek. |
| `Modus` | keuze | `WaarOnwaar` | `WaarOnwaar`, `Tekst` of `Vrij`. |
| `Liegen` | keuze | `Nee` | `Nee`, `Ja`, `Wissel` of `Vrij`. |
| `Kosten` | getal | `0` | Prijs van een vraag. |
| `Betaal` | keuze | `Gratis` | `Gratis`, `Punten`, `Geld` of `Joker`. |
| `Hint` | tekstblok | leeg | Aanwijzing voor de spelleider. |
| `MaxVragen` | getal | `0` | Maximum aantal vragen, 0 is onbeperkt. |

### Vraag

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Vraag` | tekstblok | naam van de eigenschap | De vraag zelf. |
| `Van` | tekst | leeg | Wie de vraag stelt. |
| `Onderwerp` | tekst | leeg | Waar de vraag over gaat. |
| `Kosten` | getal | `0` | Prijs van deze vraag. |
| `Betaal` | keuze | `Gratis` | Betaalmiddel van deze vraag. |

## Waar, onwaar of tekst

Bij `Modus => WaarOnwaar` zijn er twee knoppen. Een ander antwoord wordt
geweigerd. Bij `Tekst` en `Vrij` is er een invoerveld. Een leeg antwoord telt
niet als antwoord. Gebruik dan **Geen antwoord**.

`Liegen` is alleen voor de spelleider. De app toont de algemene regel, maar niet
of dit antwoord waar of onwaar was. De ondervraagde mag tijdens het spel
wisselen. De app beoordeelt het antwoord nooit.

## Kosten

Een vraag kan punten, geld of een joker kosten. De prijs staat op de vraag of op
de tool en is op het scherm zichtbaar. De app controleert de betaling niet zelf
en boekt niets af. Reken handmatig af of gebruik de
[hintwinkel](/tools/hints) voor de spellenstand.

## Technische details

De kern staat in `src/core/biecht`. De stand bevat de modus, de antwoorden en de
open vraag. De mol komt niet in de stand, de log of de view. De stand staat in
`sessie.extra.opdrachten.verhoor`. De tests staan in
`tests/opdrachten-biecht.test.ts`.
