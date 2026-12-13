# Speurtocht

Je wilt een groep langs een paar plekken sturen. Bij elke plek hoort een code,
een QR-kaart of een locatie. De app houdt bij wat er gehaald is en geeft pas
daarna het volgende checkpoint vrij.

De kortste route: zet een `### Speurtocht`-blok met twee of meer checkpoints in
je pakket, open de tool en typ de code van het eerste checkpoint. Zonder camera
of GPS werkt de code altijd.

## Wanneer gebruik je dit

- **Een buitenroute met QR-codes.** Spelers scannen elke kaart en krijgen de
  volgende aanwijzing.
- **Een GPS-tocht.** De app controleert of spelers bij het checkpoint staan.
- **Een puzzeltocht binnen.** Elke locatie heeft een code en de groep vult ze
  in een vaste volgorde in.

## Zo gebruik je het

1. Open de tool via **Home**.
2. Lees de tekst van het huidige checkpoint.
3. Typ de code en druk op **Controleer**.
4. Of druk op **Gebruik mijn locatie** als je GPS wilt gebruiken. De code blijft
   nodig.
5. Of druk op **Scan QR** en houd een QR-kaart voor de camera.
6. Vraagt het checkpoint om een foto, kies dan eerst een foto als bewijs. De
   foto wordt lokaal bewaard en bij **Gehaald** getoond.
7. De spelleider kan een checkpoint met **Geef vrij** handmatig openen. Dat kan
   ook als er nog geen foto is.
8. Na het laatste checkpoint zegt de app dat de route klaar is.

De voortgang staat bovenaan. De app bewaart alleen welk checkpoint gehaald is en
hoe, niet je hele route.

## Voorbeeld

```text
### Speurtocht
Naam => Zoektocht
Start => 52.0907, 5.1214
Eind => 52.0931, 5.1288
Radius => 30
Modus => QR
HintKosten => 1
Timer => 45m
Kaart => Ja
Volgorde => start | markt | brug | finish

#### Checkpoint: start
Locatie => 52.0907, 5.1214
Code => 4711
Tekst => Zoek het bord met de jaartallen.
Hint => Bij de kerk.
HintKosten => 1
Foto => Nee

#### Checkpoint: markt
Locatie => 52.0912, 5.1230
Code => 1932
Tekst => Tel de kramen aan de noordkant.
Hint => De oudste kraam heeft een uithangbord.

#### Checkpoint: brug
Locatie => 52.0920, 5.1250
Code => Brug-42
Tekst => Onder de brug hangt een kaartje.
Foto => Ja

#### Checkpoint: finish
Locatie => 52.0931, 5.1288
Code => 0000
Tekst => Je bent er. Meld je bij de spelleider.
Foto => Ja
```

## Sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | Speurtocht | Naam op het scherm |
| `Start` | coördinaat | leeg | Beginpunt, als `52.0907, 5.1214` |
| `Eind` | coördinaat | leeg | Eindpunt |
| `Radius` | getal | 25 | Toegestane afstand in meters |
| `Volgorde` | lijst | bestandsvolgorde | Checkpoints in deze volgorde |
| `Modus` | keuze | QR | `QR`, `GPS`, `Code` of `Foto` |
| `HintKosten` | getal | 0 | Standaardprijs van een hint |
| `Timer` | duur | leeg | Totale tijd, bijvoorbeeld `45m` |
| `Kaart` | ja/nee | Nee | Toon de coördinaten van het checkpoint |

### Checkpoint

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Locatie` | coördinaat | leeg | Plek van het checkpoint |
| `Code` | tekst | leeg | De code die de speler invult |
| `Tekst` | tekstblok | leeg | Opdracht voor de speler |
| `Hint` | tekstblok | leeg | Aanwijzing die je kunt kopen |
| `HintKosten` | getal | toolwaarde | Prijs van deze hint |
| `Foto` | ja/nee | Nee | Vraag een foto als bewijs |

## QR, GPS en code

De modus is een gemak, geen slot. Een checkpoint met een code kun je altijd met
de hand invoeren. Dat is de fallback als de camera of de locatie niet werkt.

- **QR** opent de camera en zoekt een QR-code. De waarde van de QR is de code.
  Werkt de camera niet, dan typt de speler de code over.
- **GPS** vraagt om toestemming. De locatie moet binnen `Radius` vallen. Daarna
  moet de code nog steeds kloppen. Zonder toestemming blijft de code werken.
- **Code** toont alleen het invoerveld.
- **Foto** vraagt bij elk checkpoint een foto als bewijs. De speler kiest een
  foto van zijn telefoon of camera. De foto mag hooguit 20 MB zijn. De bytes
  gaan naar IndexedDB, de sleutel staat bij het checkpoint in de stand. De
  foto-tool is niet nodig.

De volgorde is leidend. Een checkpoint dat nog niet aan de beurt is, geeft een
melding. De spelleider kan die regel met **Geef vrij** omzeilen.

## Hints

Een checkpoint met een `Hint` krijgt een knop **Hint**. De hint verschijnt en de
prijs wordt in het log gezet. De app houdt per checkpoint bij of de hint al
gekocht is. Voor betalen met punten, geld of een joker gebruik je de
[hintwinkel](/tools/hints), want die kent de spellenstand.

## Randgevallen

| Situatie | Wat de app doet |
|----------|-----------------|
| Geen camera | De code-invoer blijft open |
| Locatie geweigerd | De code blijft werken |
| Buiten de radius | De app noemt de afstand en vraagt om de code |
| Verkeerde code | Het checkpoint blijft open |
| Checkpoint te vroeg | De app noemt het checkpoint dat eerst moet |
| Foto vergeten | De app vraagt om een foto als bewijs |

## Technische details

De kern staat in `src/core/speurtocht`. `parseCoordinaat` leest punten met een
punt of een komma als decimaalteken. `afstandMeters` gebruikt de
haversine-formule. `keurCheckpointGoed` is puur en geeft een nieuwe stand terug.
De view bewaart de stand in `sessie.extra.opdrachten.speurtocht`.

De app bewaart geen volledige route. Alleen `gehaald` met een tijd, de manier
waarop en eventueel de sleutel van het fotobewijs. De bytes staan in dezelfde
IndexedDB-store als de foto- en videotool. Een kapotte stand valt terug op een
lege stand. De tests staan in
`tests/opdrachten-speurtocht.test.ts` en `tests/opdrachten-formaat.test.ts`.
