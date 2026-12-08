# Foto

Je wilt dat spelers foto's maken en insturen. De spelleider bekijkt ze in een
galerij, geeft een cijfer of kiest één winnaar. Alles blijft op het apparaat.

De kortste route: zet een `### Foto`-blok in je pakket, open de tool, kies een
speler en een opdracht en stuur een foto in. De galerij verschijnt eronder.

## Zo gebruik je het

1. Open de tool via **Home**.
2. Kies de speler en de opdracht.
3. Kies een foto. De app controleert het type en de grootte.
4. Bekijk de foto in de galerij.
5. Geef een cijfer van 1 tot 5, of kies **Kies als winnaar**.
6. Met **Verwijder** haal je een inzending weg. De bytes gaan ook weg.

De galerij toont alleen wat er lokaal is ingestuurd. Er gaat niets naar een
server.

## Voorbeeld

```text
### Foto
Naam => Fotoreportage
Opdracht => Maak drie foto's die samen het verhaal van de avond vertellen.
Beoordeling => Beide
MaxInzendingen => 20
MaxGrootte => 20
ToonNamen => Ja

#### Opdracht: de deur
Tekst => Maak een foto van de deur waar je als eerste binnenkwam.
Punten => 2
Voor => Iedereen
Verplicht => Ja

#### Opdracht: het detail
Tekst => Maak een foto van een detail dat niemand anders ziet.
Punten => 1
```

## Sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | Foto | Naam van de opdracht |
| `Opdracht` | tekstblok | leeg | Algemene uitleg |
| `Beoordeling` | keuze | Cijfers | `Cijfers`, `Winnaar` of `Beide` |
| `MaxInzendingen` | getal | 100 | Maximaal aantal inzendingen |
| `MaxGrootte` | getal | 20 | Maximale grootte in MB, hooguit 20 |
| `ToonNamen` | ja/nee | Ja | Toon de naam van de speler |

### Opdracht

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Tekst` | tekstblok | leeg | Wat de speler moet maken |
| `Punten` | getal | 1 | Punten voor de opdracht |
| `Voor` | tekst | Iedereen | Wie de opdracht mag doen. Alleen die speler kan insturen |
| `Verplicht` | ja/nee | Nee | Moet de speler meedoen |

## Wie mag insturen

`Voor` is een spelersnaam of `Iedereen`. Staat er een naam, dan kan alleen die
speler een foto voor die opdracht insturen. De app weigert een andere speler en
noemt de naam die wel mag. De keuzelijst toont alleen de opdrachten die bij de
gekozen speler horen. Een onbekende opdracht wordt geweigerd, ook als er maar
één opdracht in het pakket staat.

## Beoordelen

Met `Beoordeling => Cijfers` zie je alleen de cijfers. Met `Winnaar` zie je
alleen de knop voor de winnaar. Met `Beide` zie je allebei. Eén inzending is de
winnaar. Kies je een andere, dan gaat de kroon naar die inzending.

Een cijfer is een heel getal van 1 tot 5. De app bewaart het cijfer bij de
inzending. De gemiddelde score staat in de samenvatting van de kern.

## Grenzen en privacy

- Een foto mag maximaal 20 MB zijn. Stel je in het pakket meer in, dan gebruikt
  de app toch 20 MB.
- Er mogen maximaal 100 inzendingen in de galerij.
- De app bewaart de bytes in IndexedDB, niet in de sessie. De sessie bevat
  alleen de metadata: speler, opdracht, bestandsnaam, type, grootte en tijd.
- Verwijderen haalt de metadata en de bytes weg.
- Zonder toestemming van de speler wordt er niets gedeeld. De host kan een
  inzending altijd verwijderen.

## Randgevallen

| Situatie | Wat de app doet |
|----------|-----------------|
| Verkeerd bestandstype | De app vraagt om een foto |
| Bestand groter dan de limiet | De app noemt de limiet in MB |
| Galerij vol | De app weigert nieuwe inzendingen |
| Speler leeg | De app vraagt eerst om een speler |
| Opdracht voor iemand anders | De app noemt de speler die wel mag |
| Onbekende opdracht | De app weigert de inzending |
| Opslag geweigerd | De app meldt dat bewaren niet lukt |

## Technische details

De kern staat in `src/core/inzending` en deelt de code met de video-tool. De
bytes staan in de IndexedDB-database `pqwidm-inzendingen:v1`, store
`inzendingen`. De metadata staat in `sessie.extra.opdrachten.foto`. De tests
staan in `tests/opdrachten-inzending.test.ts`.
