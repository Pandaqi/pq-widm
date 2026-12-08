# Timer

Je wilt een timer op een groot scherm zetten, bijvoorbeeld een laptop, tv of
beamer. Zo werkt het.

## Zo gebruik je de timer

1. Open **Timer** in de navigatie.
2. Kies 5, 10, 20 of 30 minuten.
3. Druk op **Start**.
4. Druk op **Pauze** als de tijd even stil moet.
5. Druk op **Reset** om terug te gaan naar de gekozen duur.

De grote klok telt af. De balk eronder laat zien hoeveel tijd er nog over is.

![De timer met de knoppen voor starten, pauzeren en tijd bijgeven](/screenshots/timer.png)

*De timer in het spelleiderpaneel.*

## Duur uit een pakket

Als je een pakket met een timer hebt geopend, neemt de timer de duur van die
opdracht als beginwaarde. Voorbeeld:

```text
# Opdrachten
## Het gemeentehuis
### Timer
Naam => hoofdklok
Duur => 20m
Waarschuwing => 2m
```

De timer opent dan op 20 minuten. Een preset of **Reset** gebruikt daarna de
gekozen duur.

Je kunt ook fasen, een waarschuwing, een alarm en een spelvorm meekrijgen. Een
timer met drie fasen ziet er zo uit:

```text
### Timer
Fases => 5m | 10m | 5m
FaseNamen => Verkenning | Uitvoering | Eindspurt
```

De volledige lijst met sleutels staat in de [timerreferentie](/tools/timer).

## Op een tweede scherm

Open de spelleider en zoek het blok **De timer**. Met **Projectie openen** zet
je de klok op het grote scherm. De bediening blijft op je eigen apparaat.

Spelers zien dezelfde klok op hun telefoon. Met `Interactief` bepaal je of ze
mogen stoppen of meer. Met `Verborgen` houd je de cijfers bij hen weg.

Kies je voor `Modus => Knop`, dan krijgt elke speler een knop om als eerste te
drukken. Kies je voor `Modus => Veiling`, dan kan elke speler bieden en groeit
de klok met elk bod. Met **Vergrendel** zet je die knoppen stil.

## De stand blijft bewaard

De timer hoort bij de sessie. Je mag de pagina herladen of even naar een ander
tabblad gaan. Als je terugkomt, staat de klok meteen weer goed. Na een stop
blijft de start en de stop in het sessielog staan.

## Wat later komt

- Meerdere timers tegelijk naast elkaar.
- Een gesproken tijdwaarschuwing.
- Seconden als bezit, met de spelsystemen van M20.

## Technische details

- De timer bewaart tijdstempels, geen opgetelde seconden. Daardoor klopt de
  klok na een slapende tab en na een herlaad.
- De klok heeft `aria-live="polite"`, zodat een schermlezer wijzigingen kan
  aankondigen.
- De projectie telt zelf verder vanaf `klokOp`, dus er gaat geen bericht per
  seconde over de verbinding.
- De losse toolpagina is `#/tool/timer`. De sessietimer staat in de spelleider
  en op de schermroute.
- De timer hoort bij M09. De presentatie hoort bij M07 en de synchronisatie bij M05.

## Verder lezen

- [Snelstart](/handleiding/snelstart)
- [Roadmap M09: Timer](/roadmap/09-timer)
