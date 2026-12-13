# Foto

Je hebt een oud pakket met `### Foto`. Die naam werkt nog, maar nieuwe pakketten
gebruiken **Inzendingen**. Daar kies je met `Soort` of spelers foto's, video's
of audio mogen insturen.

De kortste route: gebruik [Inzendingen](/tools/inzending). Wil je toch de oude
naam? Zet een `### Foto`-blok in je pakket en open de tool.

## Wanneer gebruik je dit

- **Je hebt al een fotopakket.** Je hoeft niets te veranderen. De app leest de
  oude naam en toont dezelfde galerij.
- **Je wilt alleen foto's.** Met de oude naam kunnen spelers geen video of
  audio insturen.
- **Je wilt later overstappen.** Vervang `### Foto` door `### Inzendingen` en zet
  `Soort => Foto`. De rest van je instellingen blijft hetzelfde.

## Zo gebruik je het

1. Open de tool via **Home**.
2. Kies de speler en de opdracht.
3. Kies een foto. De app controleert het type en de grootte.
4. Bekijk de foto in de galerij.
5. Geef een cijfer van 1 tot 5, of kies **Kies als winnaar**.
6. Met **Verwijder** haal je een inzending weg.

Met `Voor` in een opdracht kies je één speler of team. Alleen die speler ziet de
opdracht en kan een foto insturen.

## Voorbeeld

```text
### Foto
Naam => Fotoreportage
Soort => Foto
Opdracht => Maak drie foto's die samen het verhaal van de avond vertellen.
Beoordeling => Beide
MaxInzendingen => 20
MaxGrootte => 20
ToonNamen => Ja
MaxDuur => 30s

#### Opdracht: de deur
Tekst => Maak een foto van de deur waar je als eerste binnenkwam.
Punten => 2
Voor => Iedereen
Verplicht => Ja
```

## Sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | Foto | Naam van de opdracht. |
| `Soort` | keuze | `Foto` | Wat spelers mogen insturen. |
| `Opdracht` | tekstblok | leeg | Algemene uitleg. |
| `Beoordeling` | keuze | `Cijfers` | `Cijfers`, `Winnaar` of `Beide`. |
| `MaxInzendingen` | getal | `100` | Maximaal aantal inzendingen. |
| `MaxGrootte` | getal | `20` | Maximale grootte in MB, hooguit 20. |
| `ToonNamen` | ja/nee | `Ja` | Toon de naam van de speler. |
| `MaxDuur` | duur | `30s` | Maximale lengte van een video of audio-opname. |

### Opdracht

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Tekst` | tekstblok | leeg | Wat de speler moet maken. |
| `Punten` | getal | `1` | Punten voor de opdracht. |
| `Voor` | tekst | `Iedereen` | Wie de opdracht mag doen. |
| `Verplicht` | ja/nee | `Nee` | Moet de speler meedoen. |

## Technische details

De foto-tool deelt de kern met **Inzendingen**. De bytes staan in IndexedDB. De
gegevens staan in `sessie.extra.opdrachten.foto`. De tests staan in
`tests/opdrachten-inzending.test.ts`.
