# Video

Je hebt een oud pakket met `### Video`. Die naam werkt nog, maar nieuwe pakketten
gebruiken **Inzendingen**. Daar kies je met `Soort` of spelers foto's, video's
of audio mogen insturen.

De kortste route: gebruik [Inzendingen](/tools/inzending). Wil je toch de oude
naam? Zet een `### Video`-blok in je pakket en open de tool.

## Wanneer gebruik je dit

- **Je hebt al een videopakket.** Je hoeft niets te veranderen. De app leest de
  oude naam en toont dezelfde galerij.
- **Je wilt alleen video's.** Met de oude naam kunnen spelers geen foto of audio
  insturen.
- **Je wilt later overstappen.** Vervang `### Video` door `### Inzendingen` en zet
  `Soort => Video`. De rest van je instellingen blijft hetzelfde.

## Zo gebruik je het

1. Open de tool via **Home**.
2. Kies de speler en de opdracht.
3. Kies een video. De app controleert het type, de grootte en de duur.
4. Bekijk de video in de galerij.
5. Geef een cijfer of kies de winnaar.
6. Met **Verwijder** haal je de video weg.

Met `Voor` in een opdracht kies je één speler of team. Alleen die speler ziet de
opdracht en kan een video insturen.

## Voorbeeld

```text
### Video
Naam => Videoreportage
Soort => Video
Opdracht => Film een scène van tien seconden.
Beoordeling => Winnaar
MaxInzendingen => 12
MaxGrootte => 20
MaxDuur => 10s
ToonNamen => Ja

#### Opdracht: de gang
Tekst => Film de gang alsof je de mol volgt.
Punten => 2
Voor => Iedereen
Verplicht => Ja
```

## Sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | Video | Naam van de opdracht. |
| `Soort` | keuze | `Video` | Wat spelers mogen insturen. |
| `Opdracht` | tekstblok | leeg | Algemene uitleg. |
| `Beoordeling` | keuze | `Cijfers` | `Cijfers`, `Winnaar` of `Beide`. |
| `MaxInzendingen` | getal | `100` | Maximaal aantal inzendingen. |
| `MaxGrootte` | getal | `20` | Maximale grootte in MB, hooguit 20. |
| `MaxDuur` | duur | `30s` | Maximale lengte van een video. |
| `ToonNamen` | ja/nee | `Ja` | Toon de naam van de speler. |

### Opdracht

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Tekst` | tekstblok | leeg | Wat de speler moet maken. |
| `Punten` | getal | `1` | Punten voor de opdracht. |
| `Voor` | tekst | `Iedereen` | Wie de opdracht mag doen. |
| `Verplicht` | ja/nee | `Nee` | Moet de speler meedoen. |

## Duur en grootte

`MaxDuur` is een duur, bijvoorbeeld `10s`, `30s` of `1m`. De app leest de duur
uit het bestand en weigert een video die langer is. Lukt dat niet, dan bewaart de
app de video en telt de grootte als grens. De spelleider controleert zo'n
bestand dan zelf.

## Technische details

De video-tool deelt de kern met **Inzendingen**. De bytes staan in IndexedDB. De
gegevens staan in `sessie.extra.opdrachten.video`. De tests staan in
`tests/opdrachten-inzending.test.ts`.
