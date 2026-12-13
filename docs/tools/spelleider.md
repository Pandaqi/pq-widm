# Spelleider en draaiboek

Je wilt de hele avond vanuit één scherm draaien. Het draaiboek bij de hand, de
pot zichtbaar, de stand klaar en één knop voor als er iets misgaat. De tool
**Spelleider** geeft je die plek.

De kortste route: zet een `### Spelleider`-blok in je pakket, open de spelleider
en druk op **Start de spelleider**. Daarna wijs je de opdrachten aan elkaar en
begin je met de eerste.

Je hebt geen account nodig. Alles staat in je sessie en blijft werken zonder
internet.

## Wanneer gebruik je dit

- **Je draait de avond vanaf één plek.** Het draaiboek toont elke opdracht en
  jij start en stopt ze.
- **Je wilt de pot en de afvallers bij de hand hebben.** Ze staan op het
  dashboard en in dit paneel.
- **Er gaat iets mis.** De noodknop stopt de avond meteen, zodat je kunt
  ingrijpen.

## Zo begin je

1. Open je pakket en zet een `### Spelleider`-blok in de laatste opdracht.
2. Zet in `Draaiboek` de namen van je opdrachten, in de volgorde van de avond.
   Scheid ze met een pijp. Laat je de sleutel leeg, dan gebruikt de tool alle
   opdrachten in de volgorde van het pakket.
3. Open de spelleider. Je ziet bovenaan het blok **Spelleider**.
4. Druk op **Start de spelleider**. De tool leest je draaiboek en maakt de pot
   leeg.
5. Loop de preflight langs. Elk punt dat je afvinkt blijft bewaard.
6. Druk op **Start** bij de eerste opdracht. De klok loopt, de opdracht staat
   groot in het midden en de eerste tool van die opdracht opent.
7. Na de opdracht druk je op **Stop**. De tijd stopt, de tool sluit en de
   opdracht gaat op **Klaar**.
8. Met **Volgende** spring je naar de volgende opdracht. Je kunt er ook één
   overslaan met een reden.

De volgorde komt uit je pakket. Je hoeft niets dubbel in te voeren.

![Het draaiboek van de spelleider met de pot en de status per opdracht](/screenshots/spelleider.png)

*Het draaiboek houdt de volgorde, de tijd en de pot bij.*

## Start en Stop

**Start** bij een opdracht opent meteen de eerste tool van die opdracht. Staat
de timer vooraan, dan begint de klok. Staat de code vooraan, dan opent het
slotschema. Je hoeft de tool dus niet apart op te zoeken.

**Stop** sluit die tool weer af. De timer stopt, de test sluit of de code gaat
dicht. Daarna staat de opdracht op **Klaar**.

**Volgende** sluit de tool van de huidige opdracht en opent de eerste tool van
de volgende. Sla je een opdracht over, dan sluit de tool die nog liep.

De **executie** start ook mee. Geeft de testuitslag één duidelijke afvaller,
dan opent het draaiboek de ceremonie meteen. Is de stand gedeeld, ontbreekt de
uitslag of kies je de afvaller zelf, dan blijft de executie dicht. Je ziet dan
een melding en het executiepaneel springt in beeld. Kies daar de afvaller en
start hem.

## Het draaiboek

Het draaiboek toont elke opdracht met een klok, een naam, een status en de
verwachte duur.

```text
18:30  Opening                    ✓ klaar     5 min
18:35  Het gemeentehuis           ▶ bezig     12 / 20 min
19:00  De test                    · te doen   10 min
19:15  De executie                · te doen   10 min
```

De uren zijn een schatting. Ze beginnen bij de start van de avond en tellen de
duur van elke opdracht op. De werkelijke tijd loopt mee zodra je een opdracht
start.

De statussen zijn **Te doen**, **Bezig**, **Klaar** en **Overgeslagen**. Een
overgeslagen opdracht vraag om een korte reden. Die reden komt in het log en
blijft bij de opdracht staan.

De duur komt uit de eerste timer van de opdracht. Heeft een opdracht geen timer,
dan staat er **geen tijd** en telt hij niet mee in de schatting.

### Notities

Bij de actieve opdracht staat een notitieveld. Je schrijft er wat je wilt
onthouden: wie je moet aanwijzen, waar de sleutel ligt, welke grap je gaat
maken.

De notitie is alleen voor jou. Hij gaat mee in de sessie en in de export, maar
nooit naar de projector of naar een speler.

## De pot

De pot is het geld dat de groep verdient. Je ziet het bedrag groot, met daaronder
het doel en een voortgangsbalk.

- **+** en **−** voegen de gekozen stap toe of trekken die af.
- Met **Stap** kies je € 50, € 100 of € 250.
- **Doel** wijzigt het doelbedrag. De wijziging komt in het log.
- **Corrigeer** boekt een bedrag met een verplichte reden. Gebruik dat als je
  eerder een verkeerd bedrag hebt ingevoerd.
- **Ongedaan** draait één regel terug. Dat kan zolang de sessie loopt.
- **Boven het doel toestaan** laat de pot boven het doel uitkomen. Zonder die
  schakelaar weigert de tool een stap die te hoog uitkomt.

De pot kan nooit onder nul. Elke regel in de historie toont de tijd, de reden en
de stand daarna.

Met **Toon de pot** zet je de pot op de projector. Met **Verberg de pot** haal je
hem weer weg. De projector toont nooit de mol.

## De stand

De stand komt uit de test van deze sessie. Je ziet de ranglijst met score, fouten
en tijd. Daaronder staan de afvallers.

De mol staat alleen op jouw scherm. Met **Toon de mol** zie je de naam, met
**Verberg de mol** verdwijnt hij weer. Dit is een lokale knop, geen projector.

Met **Onthul de stand** stuur je de ranglijst naar de projector. Er is geen
automatische onthulling: jij bepaalt het moment. Met **Verberg de stand** haal je
hem weg.

De stand is geen tweede testtool. Je leest de uitslag en je corrigeert niets.
Correcties horen bij de test of bij de executie.

## Geluidsbord

Het geluidsbord heeft zeven knoppen. Je klikt ze aan of je drukt op het cijfer.

| Toets | Cue | Gebruik |
|-------|-----|---------|
| `1` | Spanning | Een reveal of een spannend moment |
| `2` | Goed | Succes |
| `3` | Fout | Mislukking |
| `4` | Alarm | De tijd is om |
| `5` | Gong | Een nieuwe ronde |
| `6` | Applaus | Feest |
| `7` | Tik | Aftellen |

Met **Geluid testen** hoor je één cue. Werkt het niet, dan zegt de app dat je
eerst ergens op de pagina moet klikken. Browsers laten geluid pas toe na een
klik van jou.

Met **Geluid uit** zet je het bord stil. Met **Stop alles** stop je elk geluid
dat nu speelt. De knoppen blijven werken, ook als het geluid uit staat.

## Noodknop

De noodknop staat altijd bovenaan. Eén klik doet vier dingen:

- het projectiescherm wordt zwart
- alle timers pauzeren
- alle geluiden stoppen
- de projector toont **Pauze**.

Met **Herstel alles** komt de vorige stand terug: het scherm, de timer en de
projectie. De sessie blijft bestaan en er gaat niets verloren.

Standaard vraagt de knop eerst om bevestiging. Met `Noodknop => Direct` slaat de
vraag over. De sneltoets is `Ctrl + .` of `Cmd + .`.

De noodknop is bedoeld voor een onverwachte situatie. Iemand wordt onwel, de
projector doet raar, er moet iets worden besproken.

## Preflight

De preflight is een korte lijst voor je begint. Je vindt hem bovenaan het
draaiboek.

- [ ] Thema geladen en leesbaar op de projector.
- [ ] Projectiescherm open en verbonden.
- [ ] Geluid getest.
- [ ] Alle spelers in de lobby.
- [ ] Mol aangewezen en gecontroleerd.
- [ ] Timers op de juiste duur.
- [ ] Sessie geëxporteerd of opgeslagen.
- [ ] Laptop op stroom of batterij voldoende.
- [ ] Wifi of hotspot gecontroleerd, met een fallback.
- [ ] Noodknop gevonden.

De lijst blokkeert niets. Je ziet hoeveel punten je hebt afgevinkt en **Start
avond** blijft altijd werken. De starttijd komt in het log.

## Logboek

Het logboek staat rechts. Elke belangrijke gebeurtenis komt erin: de start van de
sessie, een opdracht die begint of stopt, een potmutatie, de preflight, het
geluid, de projectie en de noodknop.

Je filtert op soort met de knoppen boven de lijst. Met **Exporteer log** sla je
de zichtbare regels op als tekstbestand. Het log bevat geen antwoorden en geen
molgeheimen.

## Op een klein scherm

Op een telefoon wordt alles één kolom: status, noodknop, draaiboek, de actieve
opdracht, de pot, de stand, het geluid en het log. Op een tablet staan er twee
kolommen naast elkaar. Op een breed scherm komen het draaiboek, de bediening en
het log naast elkaar.

De pagina past op 320 pixels breed. Er is geen horizontale scrollbar.

## Alle sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | `Spelleider` | Naam van het blok in het draaiboek. |
| `Thema` | tekst | thema van het pakket | Aanbeveling voor de hele app. |
| `PotDoel` | getal | `5000` | Doelbedrag van de pot, in euro's. |
| `PotStap` | keuze `50`, `100`, `250` | `100` | Stap van de plus- en minknoppen. |
| `Geluid` | ja/nee | `Ja` | Geluidsbord aanzetten. |
| `Noodknop` | keuze `Direct`, `Bevestigen` | `Bevestigen` | Vraagt de noodknop eerst om bevestiging? |
| `Draaiboek` | lijst | alle opdrachten | Namen van de opdrachten, in volgorde. |

## Voorbeeld

```text
### Spelleider
Naam => Regie
Thema => widm
PotDoel => 5000
PotStap => 100
Geluid => Ja
Noodknop => Bevestigen
Draaiboek => Opening | Het gemeentehuis | De test
```

Dit blok hoort in een opdracht. De namen in `Draaiboek` moeten precies zo
heten als de koppen van je opdrachten. Een onbekende naam geeft geen fout in de
parser, maar de tool slaat hem over en waarschuwt je in het paneel.

## Technische details

De sessie staat in `extra.spelleiderSessie`. Daarin staan de pot, de
potregels, het draaiboek, de preflight, de notities, de noodstand en het log.
De pot wordt bij elke mutatie naar `sessie.pot` gespiegeld.

De definitie komt uit `spelleidersUitPakket(pakket)`. Elk `### Spelleider`-blok
wordt één definitie. Het draaiboek bestaat uit `WidmOpdracht`-objecten, met de
duur uit de eerste `### Timer` van die opdracht. De volgorde komt uit
`Draaiboek`, of uit het pakket als de sleutel leeg is.

Alle paneelknoppen gaan door `spelleiderActieSessie(sessie, actie)`. De acties
zijn `start`, `stop`, `pot`, `corrigeer`, `potterug`, `potstap`, `overdetop`,
`potdoel`, `startopdracht`, `stopopdracht`, `volgende`, `overslaan`, `notitie`,
`projectie`, `geluid`, `preflight`, `avondstart`, `noodstop` en `herstel`.
Elke actie geeft een uitslag terug: `ok`, `onbekend`, `leeg`, `bovenDoel`,
`alBezig`, `alOngedaan`, `alActief` of `nietActief`.

`spelleiderToolplan(definitie, vorige, actie, volgende)` bepaalt welke tools
dichtgaan en welke opengaat. De host voert dat plan uit met de start- en
stopfuncties van de tools. De executie krijgt daarna zijn eigen plan via
`spelleiderExecutieStart`. Zonder testuitslag, bij een handmatige bron of bij
een gedeelde stand geeft die null en verschijnt de melding.

De projector krijgt `KamerSnapshot.spelleider` met soort `pot`, `stand` of
`pauze`. Het molveld zit daar nooit in. De stand komt uit `standVanUitslag` en
bevat alleen rang, score, fouten, tijd en afvallers.

De noodknop bewaart de vorige stand in `noodstop.vorige` als `{ zwart, pauze,
geluidAan, timerLoopt, projectie }`. Het scherm en de timer worden door de
host aangepast, de spelleider mute het geluid en zet de projectie op pauze.
`herstel` brengt die vier terug.

Het log staat in `state.log` en wordt bij elke actie naar `sessie.log`
gespiegeld. `filterLog(state, soort)` filtert zonder de bron te wijzigen.
`spelleiderLogTekst(sessie, soort)` maakt de teksteditor voor de export.
