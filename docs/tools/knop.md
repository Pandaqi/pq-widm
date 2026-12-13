# Knop

Je wilt dat spelers zo snel mogelijk drukken. De eerste wint. Drukt iemand
bijna tegelijk, dan beslist de spelleider. De knop werkt op één gedeeld scherm,
met grote knoppen en toetsenbordtoetsen.

De kortste route: zet een `### Knop`-blok in je pakket, open de tool op het
gedeelde scherm, kies een ronde en druk op **Start ronde**.

## Wanneer gebruik je dit

- **Een gelijke stand na de test.** De snelste druk beslist wie de tiebreak
  wint.
- **Wie pakt het laatste voorwerp?** Iedereen staat klaar en de eerste druk
  wint.
- **Een snelle opener van de avond.** De groep drukt om de beurt en de winnaar
  krijgt de eerste joker.

## Zo gebruik je het

1. Open de tool op het scherm dat iedereen ziet.
2. Voer bij `Onthul => Nooit` eerst de hostcode in. Zet hem in het pakket met
   `Hostcode => 1234`, of kies hem op het toestel. De app vraagt om de code
   voordat de eerste ronde start.
3. Kies de ronde en druk op **Start ronde**.
4. Spelers drukken op hun knop of op hun toets.
5. Druk op **Sluit ronde**.
6. Is er één winnaar, dan staat die meteen op het scherm.
7. Is het gelijk, kies dan zelf één winnaar.
8. Start daarna de volgende ronde.

De eerste druk bepaalt het venster. Iedereen die binnen het venster drukt, doet
mee aan de gelijkstand. De standaard is 50 ms.

## Voorbeeld

```text
### Knop
Naam => De knop
Vraag => Wie drukt eerst?
Venster => 50ms
Onthul => NaAfloop
Beloning => 1 punt
Straf => 10 euro
Toetsen => 1 | 2 | 3
Geluid => Ja

#### Ronde: ronde 1
Vraag => Wie drukt eerst?
Beloning => 1 punt
Straf => 10 euro

#### Ronde: ronde 2
Vraag => Wie durft er nog te drukken?
Beloning => 2 punten
```

## Sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | Knop | Naam van de tool |
| `Vraag` | tekst | Wie drukt eerst? | Vraag bij de knop |
| `Venster` | duur | 50ms | Tijd waarbinnen drukken gelijk telt |
| `Onthul` | keuze | NaAfloop | `Direct`, `NaAfloop` of `Nooit` |
| `Beloning` | tekst | leeg | Wat de winnaar krijgt |
| `Straf` | tekst | leeg | Wat de verliezer krijgt |
| `Toetsen` | lijst | leeg | Toets per speler, in spelersvolgorde |
| `Geluid` | ja/nee | Ja | Speel een geluid bij een druk |

### Ronde

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Vraag` | tekst | toolwaarde | Vraag van deze ronde |
| `Beloning` | tekst | toolwaarde | Beloning van deze ronde |
| `Straf` | tekst | toolwaarde | Straf van deze ronde |

## Het venster

De app bewaart bij elke druk een tijd in milliseconden. Na het sluiten sorteert
ze de drukken. De eerste druk opent het venster. Iedereen die binnen `Venster`
drukt, komt op de gelijkstandslijst.

Is die lijst één naam, dan is dat de winnaar. Zijn het er meer, dan kiest de
host. De host kan alleen iemand uit de gelijkstand kiezen. Een naam die niet
gedrukt heeft, wordt geweigerd.

## Onthullen en geluid

Met `Onthul` bepaal je wanneer de uitslag zichtbaar wordt.

- **Direct** toont tijdens de ronde wie er al gedrukt heeft. Na het sluiten
  blijft de uitslag staan.
- **NaAfloop** toont niets tijdens de ronde. De uitslag verschijnt pas na
  **Sluit ronde**.
- **Nooit** verbergt de uitslag en het logboek voor de spelers. De host opent
  dan **Spelleider: bekijk de uitslag** en voert de hostcode in. Daarna ziet de
  host de winnaar of de gelijkstand en kiest hij zo nodig één winnaar. De host
  kan de uitslag daarna weer verbergen. Zonder hostcode blijft de uitslag weg.
  De pagina toont de uitslag van de laatste ronde. Bekijk hem voordat je een
  nieuwe ronde start.

Met `Geluid => Ja` speelt de app een korte piep bij een geldige druk. De piep
werkt pas nadat de pagina één keer is aangeraakt, zoals bij alle browsergeluid.
Zet het geluid uit als de groep stil moet zijn.

## Toetsen en schermen

`Toetsen => 1 | 2 | 3` koppelt de toetsen aan de spelers in de volgorde van de
sessie. De eerste speler krijgt toets 1, de tweede toets 2. Een speler zonder
toets houdt zijn knop.

De hostcode is dezelfde code als bij het molboekje. Zet `Hostcode => 1234` in
`# Pakket` om de code vooraf vast te leggen. Zonder die regel kies je hem de
eerste keer op dit toestel. Doe dat voordat de telefoon rondgaat. De code staat
in de lokale opslag van de browser. Het is een grendel, geen versleuteling.
Zonder hostcode start de knop bij `Onthul => Nooit` geen ronde. Zo kan niemand
de code pas na de eerste ronde kiezen en de uitslag zien.

De tool is gemaakt voor één gedeeld scherm. Een tweede scherm of een fysieke
knop kan later via dezelfde stand werken. De app houdt de stand in de sessie,
dus een herlaad verliest de ronde niet.

## Randgevallen

| Situatie | Wat de app doet |
|----------|-----------------|
| Niemand drukt | De ronde sluit zonder winnaar |
| Twee keer drukken | De tweede druk telt niet |
| Drukken zonder ronde | De app weigert de druk |
| Onbekende speler | De app weigert de druk |
| Gelijktijdige drukken | Binnen het venster gelijk, host beslist |
| Na sluiten drukken | De druk telt niet meer |

## Technische details

De kern staat in `src/core/knop`. `drukKnop` bewaart een tijd, `sluitKnopRonde`
sorteert en berekent de gelijkstand, `beslisKnop` laat de host kiezen. De stand
staat in `sessie.extra.opdrachten.knop`. De hostcode staat in
`src/app/hostcode.ts`. De tests staan in `tests/opdrachten-knop.test.ts`.
