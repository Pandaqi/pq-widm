# Afvallers

Je wilt bijhouden wie al afgevallen is en wie nog meedoet. Dit hulpmiddel zet
die lijst op één plek. Het dashboard en de executie lezen dezelfde lijst.

De kortste route: zet een `### Afvallers`-blok in je pakket en vink tijdens de
avond af wie eruit ligt.

## Wanneer gebruik je dit

- **Na een executie valt iemand af.** Je vinkt de speler af en de rest van de
  app weet meteen dat hij niet meer meedoet.
- **Je begint met een tussenstand.** Je vult vooraf in wie al afgevallen is,
  bijvoorbeeld als je halverwege een avond instapt.
- **De jury moet stemmen.** Alleen afgevallen spelers mogen stemmen. Deze lijst
  bepaalt wie dat zijn.

## Zo gebruik je het

1. Open de tool via **Home** of via je pakket.
2. Je ziet alle spelers als kaarten.
3. Druk op een speler om hem af te vinken. Druk nog eens om hem terug te zetten.
4. De telling boven de lijst verandert meteen.

Je kunt de lijst ook in het pakket zetten met `Afvallers => Noor | Bram`. Dat is
handig als je een avond later hervat.

## Voorbeeld

```text
### Afvallers
Naam => Afvallers
Afvallers => Noor
```

## Sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | Afvallers | Naam van het blok in het draaiboek. |
| `Afvallers` | lijst | leeg | Spelers die al afgevallen zijn, gescheiden door een pijp. |

## Wat er nog meer verandert

- De **executie** slaat afgevallen spelers over.
- De **jury** kan alleen afgevallen spelers als stemmer kiezen.
- Het **dashboard** toont de afvallers bij de spelers.

De app kiest nooit zelf iemand. De spelleider beslist wie er afvalt.

## Technische details

De stand staat in `sessie.extra.spellen`. De motor staat in
`src/core/spellen`. Het dashboard leest dezelfde lijst en toont hem bij de
spelers.
