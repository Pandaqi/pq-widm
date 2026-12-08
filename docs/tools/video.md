# Video

Je wilt korte video's laten maken en beoordelen. De video-tool werkt net als de
foto-tool, met een maximale duur en een videospeler in de galerij.

De kortste route: zet een `### Video`-blok in je pakket, open de tool, kies een
speler en stuur een video van hooguit de ingestelde duur in.

## Zo gebruik je het

1. Open de tool via **Home**.
2. Kies de speler en de opdracht.
3. Kies een video. De app controleert het type, de grootte en de duur.
4. Bekijk de video in de galerij.
5. Geef een cijfer of kies de winnaar.
6. Met **Verwijder** haal je de video weg.

De video wordt lokaal bewaard. De app uploadt hem niet.

## Voorbeeld

```text
### Video
Naam => Videoreportage
Opdracht => Film een scène van tien seconden.
Beoordeling => Winnaar
MaxInzendingen => 12
MaxGrootte => 20
MaxDuur => 10s
ToonNamen => Ja

#### Opdracht: de gang
Tekst => Film de gang alsof je de mol volgt.
Punten => 2
Verplicht => Ja

#### Opdracht: de reactie
Tekst => Film de reactie van de groep op de uitslag.
Punten => 1
```

## Sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | Video | Naam van de opdracht |
| `Opdracht` | tekstblok | leeg | Algemene uitleg |
| `Beoordeling` | keuze | Cijfers | `Cijfers`, `Winnaar` of `Beide` |
| `MaxInzendingen` | getal | 100 | Maximaal aantal inzendingen |
| `MaxGrootte` | getal | 20 | Maximale grootte in MB, hooguit 20 |
| `MaxDuur` | duur | 30s | Maximale lengte van een video |
| `ToonNamen` | ja/nee | Ja | Toon de naam van de speler |

### Opdracht

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Tekst` | tekstblok | leeg | Wat de speler moet maken |
| `Punten` | getal | 1 | Punten voor de opdracht |
| `Voor` | tekst | Iedereen | Wie de opdracht mag doen. Alleen die speler kan insturen |
| `Verplicht` | ja/nee | Nee | Moet de speler meedoen |

## Wie mag insturen

`Voor` werkt net als bij foto. Staat er een spelersnaam, dan kan alleen die
speler voor de opdracht insturen. De app weigert een andere speler en toont de
naam die wel mag. De keuzelijst toont alleen de opdrachten van de gekozen
speler. Een onbekende opdracht wordt geweigerd.

## Duur en grootte

`MaxDuur` is een duur, bijvoorbeeld `10s`, `30s` of `1m`. De app leest de duur
uit de metadata van het gekozen bestand en weigert een video die langer is. Lukt
het lezen niet, bijvoorbeeld bij een codec die de browser niet kent, dan bewaart
de app de video en telt de grootte als grens. De spelleider controleert zo'n
bestand dan zelf.

Een video mag maximaal 20 MB zijn. Dat is kort. Vraag spelers om tien seconden
en om een lage kwaliteit. Zo past de video binnen de opslag en de galerij.

## Beoordelen en verwijderen

De beoordeling werkt hetzelfde als bij foto. Eén inzending is de winnaar. Een
cijfer is een heel getal van 1 tot 5. Verwijderen haalt de metadata en de bytes
weg.

## Randgevallen

| Situatie | Wat de app doet |
|----------|-----------------|
| Verkeerd bestandstype | De app vraagt om een video |
| Video te lang | De app noemt de maximale duur |
| Video te groot | De app noemt de limiet in MB |
| Galerij vol | De app weigert nieuwe inzendingen |
| Speler leeg | De app vraagt eerst om een speler |
| Opdracht voor iemand anders | De app noemt de speler die wel mag |
| Onbekende opdracht | De app weigert de inzending |

## Technische details

De kern staat in `src/core/inzending` en deelt de code met de foto-tool. De
bytes staan in IndexedDB, de metadata in `sessie.extra.opdrachten.video`. De
tests staan in `tests/opdrachten-inzending.test.ts`.
