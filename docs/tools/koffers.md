# Koffers

Je wilt spelers laten kiezen uit koffers met geld erin. Eén speler kiest een
koffer, een ander kan hem stelen of ruilen. Dit hulpmiddel houdt bij wie welke
koffer heeft en of hij open is.

De kortste route: zet een `### Koffers`-blok in je pakket, open de tool en maak
je eerste koffers.

## Wanneer gebruik je dit

- **Een opdracht eindigt met een keuze uit koffers.** De groep kiest en de
  inhoud gaat naar de pot.
- **Je wilt verraad uitlokken.** Spelers mogen een gekozen koffer stelen of
  ruilen. Dat levert altijd discussie op.
- **Je speelt een finale.** De laatste koffers bepalen hoeveel geld er nog bij
  komt.

## Zo gebruik je het

1. Open de tool via **Home** of via je pakket.
2. Druk op **Drie koffers maken** voor een snelle set, of vul je eigen koffers
   in het pakket in.
3. Kies een speler en een koffer.
4. Druk op **Kies**, **Open**, **Steel** of **Ruilen**.
5. De status van elke koffer verandert meteen.

De app weigert stelen als niemand de koffer al gekozen heeft.

## Voorbeeld

```text
### Koffers
Naam => De koffers
Munteenheid => euro

#### Koffer: koffer 1
Bedrag => 500
Open => Nee

#### Koffer: koffer 2
Bedrag => 1000
Open => Nee

#### Koffer: koffer 3
Bedrag => 1500
Open => Nee
```

## Sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | Koffers | Naam van het blok in het draaiboek. |
| `Munteenheid` | tekst | `euro` | Het woord achter een bedrag. |

### Koffer

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Bedrag` | getal | `0` | Hoeveel geld er in de koffer zit. |
| `Open` | ja/nee | `Nee` | De koffer begint al open. |

## Technische details

De stand staat in `sessie.extra.spellen`. De motor staat in
`src/core/spellen`. Een koffer kan maar één eigenaar hebben. Stelen verplaatst
de koffer en zet de oude eigenaar op niets.
