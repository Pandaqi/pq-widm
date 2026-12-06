# Een sessiebestand

Een sessie is één avond die je op dit apparaat hebt klaargezet: het pakket, de
spelers, de mol, het thema, de resultaten en het logboek. Met een
`.widm-sessie`-bestand kun je die avond bewaren, verplaatsen of later hervatten.

Een sessiebestand is één JSON-bestand. Dat is bewust anders dan een `.widm`:
een pakket schrijf je met de hand, een sessie wordt door de app bewaard en
gelezen. Je hoeft de JSON dus niet zelf te typen.

## Zo gebruik je het

1. Open de app op het apparaat van de spelleider.
2. Kies **Importeren** en open het `.widm-sessie`-bestand.
3. De app leest en controleert de sessie en toont de naam, het aantal spelers
   en het aantal resultaten.

Een geïmporteerde sessie hervatten komt in M04, samen met de sessielevenscyclus.
Nu controleert de app het bestand al en meldt ze een fout met de reden.

## Wat er in een sessie zit

| Deel | Wat het is |
|------|------------|
| `id` | Een vaste id voor deze avond |
| `naam` | De naam die je zelf ziet |
| `status` | `nieuw`, `lobby`, `actief`, `gepauzeerd`, `afgerond` of `gearchiveerd` |
| `aangemaakt`, `bijgewerkt` | Tijdstippen in ISO-vorm |
| `appVersie` | De versie van de app die de sessie maakte |
| `pakket.tekst` | Een volledige kopie van de pakkettekst |
| `pakket.installatieId`, `pakket.codeHash` | Alleen bij een pakket met code |
| `spelers` | Namen, kleuren, teams en rolcodes |
| `mol` | De naam van de mol, als hij al gekozen is |
| `thema` | De naam van het thema |
| `pot` | De stand van de pot |
| `resultaten` | De resultaten die al binnen zijn |
| `log` | Wat er tijdens de avond is gebeurd |

Een sessie bewaart **de pakkettekst zelf**, niet alleen een verwijzing naar het
bestand. Daardoor kan een avond worden hervat ook als het pakketbestand is
verplaatst. Een latere pakketupdate verandert een lopende sessie niet.

Thema-assets en pakketcode zitten **niet** in de sessie. Een thema is
apparaatgebonden en code hoort bij het pakket. Ontbreekt een codepakket bij het
hervatten, dan vraagt de app om dezelfde `.widm-pakket` opnieuw te importeren.
Dat is M04.

## Voorbeeld

```json
{
  "formaat": "widm-sessie",
  "versie": 1,
  "id": "sessie-1",
  "naam": "De avond",
  "status": "nieuw",
  "aangemaakt": "2026-12-06T19:00:00.000Z",
  "bijgewerkt": "2026-12-06T19:00:00.000Z",
  "appVersie": "0.1.0",
  "pakket": {
    "naam": "De Verdwenen Burgemeester",
    "tekst": "# Pakket\nNaam => De Verdwenen Burgemeester\n",
    "thema": "widm"
  },
  "spelers": [
    { "naam": "Tiamo", "kleur": "groen" },
    { "naam": "Noor" }
  ],
  "mol": "Noor",
  "thema": "widm",
  "pot": 0,
  "resultaten": [],
  "log": []
}
```

## Wat de app controleert

- Het bestand is geldige JSON en heeft `formaat: "widm-sessie"`.
- `versie` is een geheel getal vanaf 1. Een hogere versie geeft een
  waarschuwing en blijft leesbaar.
- De sessie heeft een `id` en een pakket met een niet-lege `pakket.tekst`.
- Er is minstens één speler met een naam. Dubbele namen waarschuwen; de eerste
  blijft.
- De mol staat bij de spelers. Zo niet, dan waarschuwt de app.
- Resultaten worden één voor één gecontroleerd. Een onvolledig resultaat wordt
  overgeslagen met een waarschuwing; de rest van de sessie blijft bruikbaar.
- Onbekende velden blijven bewaard, zodat een nieuwer bestand niet stukgaat.

## Let op

Een sessiebestand bevat de mol en alle resultaten. Het is voor de spelleider,
niet voor spelers. De app verstuurt het nergens naartoe; het blijft op het
apparaat waar je het opent.

## Voor ontwikkelaars

- **Model en parser:** `src/core/formaten/sessie.ts`.
- **Functies:** `maakSessieBestand()`, `parseSessieBestand()`,
  `serialiseerSessieBestand()`, `sessieSamenvatting()` en
  `controleerSessie()`.
- **Round-trip:** `parse(serialiseer(sessie))` is waarden-gelijk.
- **Resultaten:** dezelfde JSON-vorm als `RESULTAAT_JSON_SCHEMA` in
  `src/core/formaten/resultaat.ts`.
- **Tests:** `tests/formaten-sessie.test.ts`.
- **Volgende stap:** M04 bouwt de levenscyclus, het hervatten en het scherm.
