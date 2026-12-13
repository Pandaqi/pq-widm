# Jury

Je wilt dat afgevallen spelers of finalisten meestemmen. Denk aan de laatste
aflevering, waarin de jury bepaalt wie wint. Dit hulpmiddel telt de stemmen en
toont alleen de uitslag.

De kortste route: zet een `### Jury`-blok in je pakket, open de tool en breng de
eerste stem uit.

## Wanneer gebruik je dit

- **De finale heeft een jury.** De afgevallen spelers stemmen op de finalist die
  volgens hen de mol het beste heeft ontmaskerd.
- **Je wilt spanning in de laatste ronde.** De uitslag blijft geheim tot je hem
  onthult.
- **Je speelt met een kleine groep.** De finale-afvallers zijn de jury en de
  rest kijkt toe.

## Zo gebruik je het

1. Open de tool via **Home** of via je pakket.
2. Kies wie er stemt: de afgevallen spelers of de laatste tien mollen.
3. Kies een stemmer en een doelwit.
4. Druk op **Stem uitbrengen**.
5. Herhaal dat voor elke stemmer.
6. De uitslag telt de stemmen per speler.

De stem zelf blijft geheim. Het overzicht toont alleen het aantal stemmen per
speler.

## Voorbeeld

```text
### Jury
Naam => De jury
Jury => Afgevallen
Finale => Ja
```

## Sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | Jury | Naam van het blok in het draaiboek. |
| `Jury` | keuze | `Afgevallen` | `Nee`, `Afgevallen` of `TienMollen`. |
| `Finale` | ja/nee | `Nee` | Dit onderdeel hoort bij de finale. |

## Wie mag stemmen?

De keuze `Jury` bepaalt de groep. Bij `Afgevallen` stemmen alleen spelers die
volgens de afvallerslijst afgevallen zijn. Bij `TienMollen` stemmen de laatste
tien mollen. Bij `Nee` is er geen jury en kun je dit hulpmiddel weglaten.

## Technische details

De stand staat in `sessie.extra.spellen`. De motor staat in
`src/core/spellen`. Een speler kan meer dan één stem uitbrengen als de
spelleider dat toestaat. De uitslag telt alle stemmen.
