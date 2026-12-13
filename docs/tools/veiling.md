# Veiling

Je wilt iets veilen: een joker, een vrijstelling of een andere beloning. De
spelers brengen een bod uit en de hoogste bieder wint. Dit hulpmiddel houdt de
kavels, de biedingen en de klok bij.

De kortste route: zet een `### Veiling`-blok in je pakket, open de tool en maak
je eerste kavel.

## Wanneer gebruik je dit

- **De pot is leeg en je wilt geld binnenhalen.** Je veilt een joker en de
  opbrengst gaat naar de pot.
- **Een speler verdient iets bijzonders.** Je veilt een vrijstelling of een
  extra hint.
- **Je wilt spanning opbouwen.** Je start de veilingklok en iedereen ziet de
  tijd weglopen.

## Zo gebruik je het

1. Open de tool via **Home** of via je pakket.
2. Druk op **Nieuwe veiling** om een leeg kavel te maken.
3. Kies de speler, vul een bod in en druk op **Bod uitbrengen**.
4. Met **Start klok** loopt de tijd zichtbaar af. Met **Stop klok** zet je hem
   stil.
5. Met **Sluit veiling** gaat het kavel dicht. De winnaar staat erbij.

Een bod boven het geld van de speler is ongeldig. De app legt uit waarom en
boekt niets af.

## Voorbeeld

```text
### Veiling
Naam => De veiling
Munteenheid => euro

#### Veiling: kavel 1
Kavel => Joker
Startbod => 100
Stap => 50
Gesloten => Nee
```

## Sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | Veiling | Naam van het blok in het draaiboek. |
| `Munteenheid` | tekst | `euro` | Het woord achter een bedrag. |

### Veiling

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Kavel` | tekst | `Joker` | Wat er geveild wordt. |
| `Startbod` | getal | `0` | Het eerste bod. |
| `Stap` | getal | `50` | Hoeveel elk volgend bod hoger moet zijn. |
| `Gesloten` | ja/nee | `Nee` | De veiling begint al gesloten. |

## De klok

De klok hoort bij het kavel. Elke veiling heeft een eigen tijd. De spelleider
start en stopt hem. Als de klok op nul staat, sluit de spelleider het kavel zelf.
Zo houd je de regie in handen.

## Technische details

De stand staat in `sessie.extra.spellen`. De motor staat in
`src/core/spellen`. De veiling gebruikt dezelfde pot als **Pot en
penningmeester**. Een bod wordt pas geboekt als de veiling sluit.
