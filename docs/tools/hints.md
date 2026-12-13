# Hints

Je wilt hints verkopen. Een hint kost punten, geld of een joker. De speler
koopt hem, de host bevestigt en de tekst verschijnt. De spelleider kan een hint
ook gratis geven of terugbetalen.

De kortste route: zet een `### Hints`-blok met hint-eigenschappen in je pakket, open de
tool en kies een speler. Daarna koop je een hint met wat die speler heeft.

## Wanneer gebruik je dit

- **De groep zit vast.** Je verkoopt een hint voor een joker en de opdracht
  gaat verder.
- **De mol heeft een voorsprong nodig.** De mol koopt een hint die andere
  spelers niet kunnen zien.
- **Je wilt geld uit de pot halen.** Spelers betalen met geld voor een hint en
  de pot groeit weer.

## Zo gebruik je het

1. Open de tool via **Home**.
2. Kies de speler. Je ziet zijn punten, geld en jokers.
3. Bekijk de hints en de prijs.
4. Druk op **Koop hint**. De app boekt het betaalmiddel af.
5. De tekst van de hint verschijnt.
6. De spelleider opent **Spelleider** bij een hint en drukt op **Geef gratis**.
   De app vraagt om bevestiging. De hint komt vrij zonder geld, punten of joker
   af te boeken.
7. De spelleider kan een aankoop met **Terugbetalen** ongedaan maken. Ook dat
   vraagt om bevestiging.

De app gebruikt de spellenstand. Zonder sessie of zonder spellenstand is er
geen geld en geen joker. Punten komen uit de resultaten van de sessie.

## Voorbeeld

```text
### Hints
Naam => De hintwinkel
Munteenheid => euro
Puntennaam => punten

#### Hint: de deur
Tekst => De sleutel hangt achter de deur.
Prijs => 1
Betaal => Geld
Moment => Na de eerste opdracht
Voor => Iedereen
Max => 2
Categorie => zoeken

#### Hint: de code
Tekst => De code begint met 4.
Prijs => 1
Betaal => Punten
Max => 1
Categorie => code
```

## Sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | Hints | Naam van de winkel |
| `Munteenheid` | tekst | euro | Naam van het geld |
| `Puntennaam` | tekst | punten | Naam van de punten |

### Hint

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Tekst` | tekstblok | leeg | De hint zelf |
| `Prijs` | getal | 0 | Prijs in punten of geld |
| `Betaal` | keuze | Gratis | `Gratis`, `Punten`, `Geld` of `Joker` |
| `Moment` | tekst | Altijd | Wanneer de hint mag |
| `Voor` | tekst | Iedereen | Wie de hint mag kopen |
| `Max` | getal | 0 | Maximum aantal verkopen, 0 is onbeperkt |
| `Categorie` | tekst | algemeen | Groep voor het overzicht |

## Betalen

- **Gratis** kost niets. De host kan een gratis hint altijd geven.
- **Punten** trekt punten af van de resultaten van de speler. De app telt de
  scores van de sessie op en trekt eerdere puntenaankopen eraf.
- **Geld** boekt het bedrag af van het geld van de speler in de spellenstand.
- **Joker** kost één joker uit de spellenstand.

De app controleert eerst of de speler genoeg heeft. Daarna boekt ze af. Lukt
het afboeken niet, dan verandert er niets. Een aankoop krijgt een logregel.

## Voor, moment en maximum

`Voor => Noor` maakt een hint persoonlijk. Alleen Noor ziet de koopknop. De
andere spelers krijgen een melding dat de hint voor Noor is.

`Moment` is tekst voor het overzicht, bijvoorbeeld "Na de eerste opdracht". De
spelleider bepaalt wanneer hij de hint aanbiedt. De app verbergt de hint niet
automatisch.

`Max => 1` betekent dat de hint één keer verkocht mag worden. Daarna is de
koopknop weg. Terugbetalen maakt de hint niet opnieuw verkoopbaar. De aankoop
blijft in de telling staan.

## Terugbetalen

De host kan één aankoop terugbetalen. Geld en jokers gaan terug naar de speler.
Punten worden weer beschikbaar. Een tweede terugbetaling op dezelfde aankoop
wordt geweigerd. De aankoop krijgt de status **Terugbetaald** en blijft in het
overzicht staan.

**Geef gratis** maakt een aparte aankoop met betaalmiddel `Gratis` en prijs 0.
De spellenstand verandert niet. De hint telt wel mee voor het maximum en staat
daarna bij de aankopen.

## Randgevallen

| Situatie | Wat de app doet |
|----------|-----------------|
| Te weinig punten, geld of jokers | De app weigert de koop |
| Hint voor een andere speler | De app weigert de koop |
| Maximum bereikt | De app weigert de koop |
| Geen sessie | De app vraagt om eerst een sessie te openen |
| Al terugbetaald | De app weigert een tweede terugbetaling |
| Onbekende hint | De app weigert de koop |

## Technische details

De kern staat in `src/core/hints`. De koppeling met punten, geld en jokers staat
in `src/app/hints-sessie.ts`. De stand staat in
`sessie.extra.opdrachten.hints`. De betaling gebruikt `pasGeldToe` en
`neemJokerAf` uit de spellenkern. De tests staan in
`tests/opdrachten-hints.test.ts` en `tests/opdrachten-sessie.test.ts`.
