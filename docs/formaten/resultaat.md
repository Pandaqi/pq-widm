# Een resultaat

Een resultaat is wat één speler na een tool inlevert: de antwoorden, de score,
de tijd en de pot. De spelleider voegt de resultaten samen tot de uitslag van de
avond.

De tekstvorm is de bron. Je kunt een resultaat als leesbaar tekstbestand
bewaren; JSON is een export van dezelfde gegevens, bijvoorbeeld voor een ander
programma of een spreadsheetscript.

## Zo werkt het

1. Een speler maakt de test of een andere tool.
2. De tool schrijft een `.widm-resultaat` met de antwoorden en de score.
3. De spelleider opent het bestand op de host.
4. De app controleert het en voegt het toe aan de juiste sessie en speler.

Het samenvoegen in de test-UI komt in M06. Het model, de controle en de
samenvoegregels staan al in M02.

## De tekstvorm

```text
# Resultaat
Versie => 1
Sessie => sessie-1
Pakket => De Verdwenen Burgemeester
Speler => Noor
Tool => test
Onderdeel => De test van aflevering 1
Ingediend => 2026-12-06T20:15:00.000Z
Tijd => 4m12s
Score => 8
Pot => 0

# Antwoorden
## Vraag 1
Vraag => Wie verliet als eerste de kamer?
Antwoord => Noor
Correct => Ja
Punten => 1

## Vraag 2
Vraag => Hoeveel jaar staat de kluis open?
Antwoord => 1932
Correct => Nee
Punten => 0
Troef => Joker
```

| Sleutel | Verplicht | Betekenis |
|---------|-----------|-----------|
| `Versie` | nee | Formaatversie; nu `1` |
| `Sessie` | ja | De id van de sessie waar dit resultaat bij hoort |
| `Pakket` | nee | De naam van het pakket |
| `Speler` | ja | De naam van de speler |
| `Tool` | ja | De tool die het resultaat maakte, bijvoorbeeld `test` |
| `Onderdeel` | nee | De naam van de test of opdracht |
| `Ingediend` | nee | Wanneer de speler het inleverde |
| `Tijd` | nee | De gebruikte tijd, bijvoorbeeld `4m12s` |
| `Score` | nee | De score van deze inzending |
| `Pot` | nee | Wat deze inzending aan de pot toevoegt |

Elk `##`-record onder `# Antwoorden` is één antwoord. De kop is het nummer of
de naam van de vraag.

| Sleutel | Betekenis |
|---------|-----------|
| `Vraag` | De vraagtekst |
| `Antwoord` | Wat de speler invulde |
| `Correct` | `Ja` of `Nee` |
| `Punten` | De punten voor deze vraag |
| `Troef` | Een gebruikte troef, bijvoorbeeld `Joker` |

Onbekende sleutels en antwoordvelden blijven bewaard. Een onbekende versie
waarschuwt, maar blijft leesbaar.

## JSON

De JSON-export gebruikt dezelfde waarden, maar met vaste Engelse veldnamen voor
uitwisseling:

```json
{
  "formaat": "widm-resultaat",
  "versie": 1,
  "sessie": "sessie-1",
  "speler": "Noor",
  "tool": "test",
  "tijd": 252000,
  "score": 8,
  "antwoorden": [
    {
      "nummer": "Vraag 1",
      "vraag": "Wie verliet als eerste de kamer?",
      "antwoord": "Noor",
      "correct": true,
      "punten": 1
    }
  ]
}
```

Het schema staat in `src/core/formaten/resultaat.ts` als
`RESULTAAT_JSON_SCHEMA` (JSON Schema 2020-12). De verplichte velden zijn
`formaat`, `versie`, `sessie`, `speler`, `tool` en `antwoorden`. Extra velden
zijn toegestaan, zodat een nieuwer bestand niet stukgaat.

## Samenvoegen

`voegResultaatToe()` hanteert drie expliciete regels:

| Situatie | Wat er gebeurt |
|----------|----------------|
| Het resultaat hoort bij een andere sessie | Geweigerd; de hostsessie blijft ongewijzigd |
| De speler staat niet in de sessie | Geweigerd, met de naam van de onbekende speler |
| Dezelfde speler heeft al een resultaat voor deze tool | Geweigerd; het bestaande resultaat blijft staan |

De functie geeft een **kopie** van de sessie terug. Het pakket en de bestaande
resultaten worden nooit aangepast. Wil de spelleider bewust vervangen, dan moet
hij dat met `vervang: true` vragen.

## Voor ontwikkelaars

- **Model, parser en JSON:** `src/core/formaten/resultaat.ts`.
- **Functies:** `parseResultaatBestand()`, `serialiseerResultaatBestand()`,
  `resultaatNaarJson()`, `resultaatVanJson()` en `voegResultaatToe()`.
- **Schema:** `RESULTAAT_JSON_SCHEMA`.
- **Tests:** `tests/formaten-resultaat.test.ts`.
- **Volgende stap:** M06 verzamelt de resultaten tijdens de test en toont de
  uitslag.
