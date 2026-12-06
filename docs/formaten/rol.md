# Een rolbestand

Een rolbestand vertelt één speler wat zijn rol is. Het hoort bij precies één
speler en één sessie. Een speler opent het op zijn eigen apparaat; hij krijgt
nooit de rollen van de anderen te zien.

Een `.widm-rol` is een klein tekstbestand. De app kan het ook als JSON lezen en
schrijven. Standaard laat een JSON-export de code en de geheimen weg.

## Zo werkt het

1. De spelleider maakt per speler een rolbestand.
2. De speler opent zijn eigen bestand op zijn telefoon of laptop.
3. De app controleert de sessie, de geldigheidsduur en eventueel de code.
4. De speler ziet alleen zijn eigen rol.

De rolcheck in de app komt in M13. Het bestand, de controle en de
voorzichtigheidsregels staan al in M02.

## De tekstvorm

```text
# Rol
Versie => 1
Sessie => sessie-1
Speler => Noor
Rol => Mol
Code => ABC123
Verloopt => 2026-12-07T00:00:00.000Z
Hints => Kijk onder de tafel | Tel de stoelen
Geheimen => Open de kluis om 21:00
```

| Sleutel | Verplicht | Betekenis |
|---------|-----------|-----------|
| `Versie` | nee | Formaatversie; nu `1` |
| `Sessie` | ja | De sessie waar dit rolbestand bij hoort |
| `Speler` | ja | Voor wie dit bestand is |
| `Rol` | ja | `Mol` of `Kandidaat` |
| `Code` | nee | Een persoonlijke code |
| `Verloopt` | nee | Tot wanneer het bestand geldig is |
| `Hints` | nee | Een lijst met hints, gescheiden door `|` |
| `Geheimen` | nee | Een lijst met geheime opdrachten |

Een onbekende sleutel blijft bewaard. Een ongeldige rol of een onleesbare datum
geeft een melding; de rest van het bestand blijft leesbaar.

## JSON

```json
{
  "formaat": "widm-rol",
  "versie": 1,
  "sessie": "sessie-1",
  "speler": "Noor",
  "rol": "Mol",
  "verloopt": "2026-12-07T00:00:00.000Z",
  "hints": ["Kijk onder de tafel", "Tel de stoelen"]
}
```

Het schema staat in `src/core/formaten/rol.ts` als `ROL_JSON_SCHEMA`.

`rolNaarJson()` laat `code` en `geheimen` standaard weg. Wil je ze toch
meenemen, dan moet je dat expliciet vragen met `metCode: true` en
`metGeheimen: true`. Doe dat alleen als de ontvanger ze mag zien.

## Wat de app controleert

- Het bestand heeft een `# Rol`-sectie, een sessie, een speler en een rol.
- `Rol` is `Mol` of `Kandidaat`.
- `Verloopt` is een geldige datum. Ligt die in het verleden, dan is het bestand
  verlopen.
- Een code klopt alleen als hij precies bij het bestand hoort.
- Bij een verkeerde sessie, een verlopen bestand of een verkeerde code noemt de
  melding **nooit** de juiste naam, code of rol. Zo lekt er niets.

## Voor ontwikkelaars

- **Model, parser en JSON:** `src/core/formaten/rol.ts`.
- **Functies:** `parseRolBestand()`, `serialiseerRolBestand()`,
  `rolNaarJson()`, `rolVanJson()` en `controleerRol()`.
- **Veilige export:** `naarRolJson()` laat codes en geheimen standaard weg.
- **Tests:** `tests/formaten-rol.test.ts`.
- **Volgende stap:** M13 bouwt de rolcheck en de molpost.
