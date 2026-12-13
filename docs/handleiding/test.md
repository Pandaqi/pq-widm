# De test

De test is het moment waarop iedereen tegelijk dezelfde vragen beantwoordt. Dat
kan op één telefoon die rondgaat, op vier telefoons in dezelfde kamer of op
telefoons die ergens anders zijn. De spelleider start, de spelers antwoorden en
de uitslag komt pas als de spelleider hem onthult.

## Wanneer gebruik je dit

- **De groep moet laten zien wie de mol het beste kent.** Iedereen maakt
  dezelfde test en de score bepaalt de uitslag.
- **Je wilt een oefenronde.** De test telt niet mee, maar de groep leert hoe
  het werkt.
- **Je wilt de executie voorbereiden.** De test levert de ranglijst en de
  afvaller meteen aan de executie.

## In één minuut

1. De spelleider opent **Lobby** en zorgt dat de spelers binnen zijn.
2. Bovenaan staat **De test**. Klik op **Start de test**.
3. Elke speler opent de test op zijn eigen apparaat en klikt op **Begin met de test**.
4. De speler beantwoordt de vragen en klikt op **Inleveren**.
5. De spelleider ziet wie klaar is en klikt op **Sluit de test**.
6. De spelleider controleert de ranglijst en klikt op **Onthul de uitslag**.
7. De speler ziet zijn score. De spelleider kan de afvaller naar de executie sturen.

## Wat de speler ziet

De speler krijgt één vraag per scherm. Bovenaan staat hoeveel vragen er zijn en
hoeveel tijd er nog is. Onderaan staan de knoppen **Vorige** en **Volgende**.
Bij de laatste vraag wordt **Volgende** een **Inleveren**-knop.

De test gebruikt het hele scherm. De siteheader en footer verdwijnen zolang de
speler bezig is. Na de uitslag komt **Terug naar de lobby** terug.

Een antwoord wordt meteen op de telefoon bewaard. De speler kan de pagina
herladen of even zonder wifi zitten zonder zijn antwoorden kwijt te raken.

Na het inleveren ziet de speler een rustig scherm: **Je antwoorden zijn binnen**.
Hij ziet pas een score als de spelleider de uitslag onthult.

### Troeven

Als de maker troeven aanzet, staan ze onder de vraag. De speler heeft één
budget voor alle troeven samen. Bij `TroefPerSpeler => 1` kiest hij dus één
troef voor de hele test. De teller bovenaan laat zien hoeveel hij nog heeft.

| Troef | Wat het doet |
|-------|--------------|
| **Joker** | Geeft extra punten bij deze vraag |
| **Antwoord weg** | Haalt één fout antwoord weg |
| **Overslaan** | De vraag telt als niet ingevuld |
| **Extra tijd** | Geeft de ingestelde extra tijd (standaard 30 seconden) |

**Antwoord weg** werkt alleen live. De spelleider houdt de goede antwoorden
geheim en stuurt één fout antwoord terug. In losse modus ontbreekt die
spelleider, dus daar is de knop verborgen. De andere troeven werken ook los.

De spelleider ziet niet welke optie de speler koos. Alleen het aantal gebruikte
troeven komt in de uitslag.

## Wat de spelleider ziet

Tijdens de test ziet de spelleider alleen de voortgang. Bij elke speler staat
**Nog niet begonnen**, **Bezig** of **Klaar** en hoeveel vragen er zijn
beantwoord. De inhoud van de antwoorden blijft op de telefoon van de speler.

Na **Sluit de test** ziet de spelleider:

- de ranglijst met score, goede antwoorden, foute antwoorden, lege antwoorden,
  tijd en troeven
- per vraag hoeveel procent goed was en welk fout antwoord het vaakst voorkwam
- de afvaller. De mol kan niet afvallen. Bij een gelijke stand kiest de
  spelleider uit de kandidaten, of hij kiest bewust **Geen afvaller**.

Vóór de start kan de spelleider bij **Bekijk de vragen en goede antwoorden**
direct controleren wat er in de test zit. Dat is handig als hij het pakket niet
zelf heeft geschreven.

Daarna kan de spelleider **Onthul de uitslag** doen. De spelers zien dan hun
eigen score en de ranglijst. Met **Stuur naar executie** gaat de afvaller naar
het scherm dat al openstaat. Is er nog geen scherm, dan opent de spelleider er
één.

## Live, los of gedeeld

De maker kiest de modus in het pakket. De knop van de spelleider volgt die keuze.

| Modus | Wanneer |
|-------|---------|
| **Live** | Iedereen heeft een eigen telefoon en zit op dezelfde wifi of hetzelfde internet |
| **Los** | Iemand heeft geen betrouwbare verbinding. Hij opent de losse link en levert een bestand in |
| **Gedeeld** | Eén telefoon gaat rond. Na elke speler klikt hij op **Volgende speler** |

Bij **Los** klikt de spelleider op **Kopieer losse link**. Die link bevat de
vragen maar nooit de antwoorden. De speler opent hem, kiest zijn naam en maakt
de test zonder kamer. Daarna downloadt hij zijn resultaat en de spelleider
importeert het bestand vóór de uitslag. Dit werkt ook als de wifi tijdens de
avond helemaal wegvalt. Na **Onthul de uitslag** kan er geen resultaat meer
bij. Zo blijft de afvaller gelijk aan de ranglijst.

Bij **Gedeeld** opent de spelleider **Speel met dit apparaat**. De knop
**Terug** staat in deze modus automatisch uit, zodat de volgende speler niet
de antwoorden van de vorige kan zien.

### Als de wifi wegvalt

De speler kan gewoon doorspelen. De antwoorden blijven op het apparaat staan.
Zodra de verbinding terug is, gaan ze alsnog naar de spelleider.

Komt de speler niet meer terug? Dan kan hij op zijn scherm **Download mijn
resultaat** kiezen. De spelleider klikt op **Resultaat inleveren** en opent dat
bestand. De host rekent het meteen door en de speler staat in de uitslag.

Na de uitslag ziet de speler zijn score en de ranglijst. Met **Terug naar de
lobby** sluit hij de testweergave af. In gedeelde modus heet die knop **Volgende
speler**.

## Veelgemaakte fouten

- **De speler ziet de test niet.** De spelleider moet eerst op **Start de test**
  klikken. Daarna pas verschijnt **Begin met de test** op de telefoon.
- **De speler is klaar maar de host ziet niets.** Kijk of de speler echt op
  **Inleveren** heeft geklikt. Bij twijfel kan de speler **Opnieuw versturen**
  kiezen.
- **De uitslag heeft geen afvaller.** Bij een gelijke stand moet de spelleider
  eerst een van de kandidaten kiezen. Daarna wordt **Onthul de uitslag** actief.
- **Een vraag telt niet mee.** De maker is vergeten `Correct` in te vullen. De
  test waarschuwt daarvoor vóór de start. De vraag blijft zichtbaar, maar telt
  niet mee in de score.

## Voor de maker: de test instellen

Een test staat als `### Test` onder een opdracht. De belangrijkste sleutels:

```text
### Test
Naam => De test van aflevering 1
Modus => Live
Punten => 1
Straf => 0
Winst => MeesteGoed
Troeven => Joker | AntwoordWeg | Overslaan
TroefPerSpeler => 1
TroefTijd => 30s
Onthul => AanHetEind
Feedback => Ja
Terug => Ja
MaximaleTijd => 10m

#### Wie verliet als eerste de kamer?
Antwoorden => Tiamo | Noor | Bram | Jada
Correct => Noor
```

- `Punten` is de waarde van een goed antwoord.
- `Straf` trekt punten af bij een fout antwoord.
- `Winst` kiest het rangcriterium: `MeesteGoed`, `Snelste` of `MinsteFouten`.
- `Troeven` bepaalt welke hulpmiddelen spelers hebben.
- `TroefPerSpeler` is het totale aantal troeven dat één speler in de hele test
  mag gebruiken. De speler verdeelt dat budget zelf over de soorten.
- `TroefTijd` is de extra tijd per tijdtroef. Zonder deze regel is dat 30 seconden.
- `MaximaleTijd` is optioneel. Zonder deze regel loopt er geen klok mee.
- `Onthul` bepaalt wanneer de speler goed of fout ziet. `AanHetEind` is de
  veilige keuze. `Nooit` verbergt ook de goed/fout-regels na afloop.
- `Terug` laat de speler terug naar een eerdere vraag. In gedeelde modus staat
  deze automatisch uit.

Een vraag zonder `Correct` telt niet mee. De host ziet dat als waarschuwing
vóór de start. Zo blijft een half ingevulde test bruikbaar zonder stilletjes
verkeerde punten te geven.

Bij een gelijke score verliest de langzaamste speler. De tijd die de speler
voor de hele test nodig had telt dus mee als tiebreak. Zo hoeft de spelleider
niet zelf een afvaller te kiezen wanneer twee spelers even goed scoren.

### Alle sleutels van de test

| Sleutel | Wat je invult | Standaard |
|---------|---------------|-----------|
| `Naam` | De naam van de test in het draaiboek | `Test` |
| `Modus` | `Live`, `Los` of `Gedeeld` | `Live` |
| `Punten` | Punten voor een goed antwoord | `1` |
| `Straf` | Punten die een fout antwoord kost | `0` |
| `Winst` | `MeesteGoed`, `Snelste` of `MinsteFouten` | `MeesteGoed` |
| `Troeven` | Toegestane troeven, gescheiden door een pijp | leeg |
| `TroefPerSpeler` | Aantal troeven per speler voor de hele test | `1` |
| `Jokerpunten` | Extra punten van een joker | `1` |
| `TroefTijd` | Extra tijd van een tijdtroef | `30s` |
| `MaximaleTijd` | Totale tijd, of leeg voor geen klok | leeg |
| `Onthul` | `Nooit`, `NaElkeVraag` of `AanHetEind` | `AanHetEind` |
| `Feedback` | `Ja` of `Nee` | `Nee` |
| `Terug` | `Ja` of `Nee` | `Ja` |
| `SchudAntwoorden` | `Ja` of `Nee` | `Nee` |

### Alle sleutels van een vraag

| Sleutel | Wat je invult | Standaard |
|---------|---------------|-----------|
| `Antwoorden` | De keuzes, gescheiden door een pijp | leeg |
| `Correct` | Het juiste antwoord, of meerdere met een pijp | leeg |
| `Accepteer` | Extra goede antwoorden bij een open vraag | leeg |
| `Type` | `Meerkeuze`, `Open`, `Tekst`, `Getal`, `JaNee` of `WaarNee` | `Meerkeuze` |
| `Uitleg` | Een tekstblok dat na de vraag verschijnt | leeg |
| `Punten` | Punten voor deze vraag, als afwijking van de test | leeg |
| `Marge` | Toegestane afwijking bij een getal | `0` |

De volledige sleutellijst staat in de
[toolreferentie](/tools/referentie#test) en in
[het pakketformaat](/formaten/widm).

## Wat er nog niet in zit

De test uit deze versie is de basis: vragen, antwoorden, scores, tijd, troeven,
ranglijst, analyse, afvaller, export en de drie modi. Vaste sets van 20, 30 of
40 vragen, pasvragen, de verdubbelaar, inzet, de biecht, de jury en de finale
zitten er nog niet in.
