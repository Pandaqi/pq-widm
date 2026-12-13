# Inzendingen

Je wilt dat spelers foto's, video's of audio inzenden en dat jij ze beoordeelt.
Dit ene hulpmiddel doet alle drie. Je kiest in het pakket wat er mag. De rest
blijft verborgen.

De kortste route: zet een `### Inzendingen`-blok in je pakket, kies de soort en
open de tool. Spelers kiezen een bestand en jij beoordeelt het in de galerij.

## Wanneer gebruik je dit

- **Een fotoreportage.** Spelers maken drie foto's van de avond. Jij geeft elk
  beeld een cijfer of kiest de mooiste.
- **Een korte video-opdracht.** Iedereen filmt een scène van tien seconden. De
  beste inzending levert punten op.
- **Een audiofragment.** Spelers nemen een stem, een geluid of een boodschap op.
  Denk aan een telefoongesprek dat ze moeten naspelen.

Je kunt ook alles door elkaar toestaan. Kies dan `Soort => Alles`.

## Zo gebruik je het

1. Open de tool via **Home** of via je pakket.
2. Kies de speler en de opdracht.
3. Kies een bestand. De app controleert het type, de grootte en de duur.
4. Bekijk de inzending in de galerij.
5. Geef een cijfer van 1 tot 5, of kies **Kies als winnaar**.
6. Met **Verwijder** haal je een inzending weg. De bytes gaan ook weg.

Met `Voor` in een opdracht kies je één speler of team. Alleen die speler ziet de
opdracht en kan iets insturen.

De galerij toont alleen wat er lokaal is ingestuurd. Er gaat niets naar een
server.

## Voorbeeld

```text
### Inzendingen
Naam => De inzendingen
Soort => Foto en video
Opdracht => Maak een beeld dat het verhaal van de avond vertelt.
Beoordeling => Beide
MaxInzendingen => 20
MaxGrootte => 10
ToonNamen => Ja
MaxDuur => 20s

#### Opdracht: de deur
Tekst => Maak een foto van de deur waar je als eerste binnenkwam.
Punten => 2
Voor => Iedereen
Verplicht => Ja
```

## Sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | Inzendingen | Naam van het blok in het draaiboek. |
| `Soort` | keuze | `Alles` | `Foto`, `Video`, `Audio`, `Foto en video` of `Alles`. |
| `Opdracht` | tekstblok | leeg | De uitleg die spelers op hun scherm zien. |
| `Beoordeling` | keuze | `Cijfers` | `Cijfers`, `Winnaar` of `Beide`. |
| `MaxInzendingen` | getal | `100` | Hoeveel inzendingen er in totaal mogen. Maximaal 100. |
| `MaxGrootte` | getal | `20` | Maximale grootte per inzending in MB. Maximaal 20. |
| `ToonNamen` | ja/nee | `Ja` | Iedereen ziet wie een inzending maakte. |
| `MaxDuur` | duur | `30s` | Maximale lengte van een video of audio-opname. |

### Opdracht

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Tekst` | tekstblok | leeg | Wat spelers moeten maken. |
| `Punten` | getal | `1` | Punten voor een goede inzending. |
| `Voor` | tekst | `Iedereen` | Wie de opdracht krijgt. |
| `Verplicht` | ja/nee | `Nee` | Niemand mag verder voordat deze inzending binnen is. |

## Soorten door elkaar

Met `Soort => Foto en video` mogen spelers een foto of een video kiezen. Met
`Soort => Alles` mag ook audio. De galerij toont elk type op zijn eigen manier:
een foto, een videospeler of een audiospeler.

## Grenzen en privacy

- Een bestand mag maximaal 20 MB zijn. Stel je meer in, dan gebruikt de app toch
  20 MB.
- Er mogen maximaal 100 inzendingen in de galerij.
- De app bewaart de bytes in IndexedDB, niet in de sessie. De sessie bevat
  alleen de gegevens: speler, opdracht, bestandsnaam, type, grootte en tijd.
- Verwijderen haalt de gegevens en de bytes weg.

## Oude namen

Pakketten met `### Foto` of `### Video` blijven werken. De app leest ze als een
inzending met de bijbehorende soort. Nieuwe pakketten gebruiken
**Inzendingen**. Zie [Foto](/tools/foto) en [Video](/tools/video) voor de oude
vorm.

## Technische details

De kern staat in `src/core/inzending`. De bytes staan in de IndexedDB-database
`pqwidm-inzendingen:v1`, store `inzendingen`. De gegevens staan in
`sessie.extra.opdrachten.<toolId>`. De tests staan in
`tests/opdrachten-inzending.test.ts`.
