# Executie

Je wilt aan het eind van de avond de uitslag van de test spelen: één kandidaat
tegelijk, groen of rood, en pas op het laatst de mol. Dat regel je met de
executie.

## Wanneer gebruik je dit

- **Na elke test valt er iemand af.** De ceremonie toont de kandidaten één voor
  één en onthult de afvaller.
- **De finale is aangebroken.** De laatste executie onthult de mol.
- **Je wilt een oefenrondje.** Je draait de ceremonie zonder dat er iemand
  echt afvalt.

## Zo werkt het

1. Zet in je pakket een blok `### Executie` onder een opdracht.
2. Open de avond en ga naar **Lobby**.
3. Scroll naar **De executie** en controleer de volgorde.
4. Klik op **Begin de executie**.
5. Klik bij elke kandidaat op **Onthul** en daarna op **Volgende**.
6. Aan het eind kies je **Onthul de mol** als de avond klaar is.
7. Klik op **Rond de executie af**. De uitslag staat dan in het sessielog.

De kandidaten komen één voor één langs. Groen betekent **Je blijft**, rood
betekent **Je ligt eruit**. Kleur alleen is nooit het signaal: er staat altijd
een vinkje of een kruis bij en de woorden eronder.

## Wie valt er af

De uitslag komt standaard uit de laatste test. De laagste speler valt af. De mol
valt nooit af, ook niet als hij onderaan staat. Dan schuift de afvaller één
plek op. Dat zie je alleen op jouw scherm.

Klopt de stand niet, of heb je geen test gedraaid? Zet `Bron => Handmatig` en
kies zelf wie afvalt. **Niemand** kiezen mag ook, bijvoorbeeld bij een eerste
ronde of een speciale opdracht.

Staan er twee spelers gelijk onderaan? Dan kiest de app nooit stil. Je ziet de
namen en kiest zelf. Wil je dat liever automatisch, zet dan `TieBreak =>
Snelste` of `TieBreak => MinsteFouten`.

## Projector of eigen scherm

Je kiest zelf waar de groep de uitslag ziet.

| Keuze | Wat de groep ziet | Wat een speler ziet |
|-------|-------------------|---------------------|
| `Projector` | Elke kandidaat komt langs met groen of rood | Niets |
| `EigenScherm` | Alleen dat de uitslag binnen is | Het eigen scherm, privé |
| `Handmatig` | Wat jij per kandidaat opent | Niets, tenzij jij een scherm opent |

`EigenScherm` is het rustigst voor de groep. Niemand ziet dan elkaars groene of
rode scherm. `Projector` is het meest theatraal, maar iedereen ziet alles. De
app waarschuwt daarvoor in het paneel.

## Zelf het tempo of automatisch

Ook het tempo kies je los van het beeld.

- `Timing => Handmatig` laat jou elke klik bepalen. De tijden zijn dan alleen
  een richtlijn.
- `Timing => Automatisch` laat de ceremonie doorlopen met `TijdPerSpeler` en
  `TijdOnthulling`. Pauzeren kan altijd.

De ceremonie wacht bij de afvaller en bij de mol. De mol komt dus nooit vanzelf
in beeld.

## Terug en opnieuw

- **Ongedaan maken** draait de laatste onthulling terug. Dat kan tot je aan de
  volgende kandidaat begint.
- **Overslaan** haalt een kandidaat uit de rij zonder groen of rood.
- **Stop de executie** bewaart de uitslag in het sessielog.
- Na een herlaad kom je terug op precies dezelfde stap.

## Toetsen

Spatie is volgende, `P` is pauze en `Ctrl` met punt stopt de ceremonie. Staat
je cursor in een tekstvak, dan doen de toetsen niets.

## Een eigen voorbeeld

```text
### Executie
Naam => De executie
Weergave => Projector
Timing => Handmatig
Afvallers => 1
MolRegel => Ja
Volgorde => Ranglijst
OnthulMol => AanHetEind
TijdPerSpeler => 3s
TijdOnthulling => 2s
Geluid => Ja
Bron => Test
TieBreak => Spelleider
Vrijstelling => Geen
Comeback => Nee
Finale => Nee
Jury => Nee
Molbrief => Nee
```

## Extra ceremonievormen

Naast de gewone executie kun je een paar varianten draaien. Ze veranderen niets
aan de kern: één kandidaat per keer, met jou aan het roer.

| Variant | Sleutel | Wat het doet |
|---------|---------|--------------|
| Groene vrijstelling | `Vrijstelling => Groen` | Eén speler is zeker veilig |
| Zwarte vrijstelling | `Vrijstelling => Zwart` | De eigenaar kiest wie afvalt |
| Groepsvrijstelling | `Vrijstelling => Groep` | Het winnende team blijft |
| Dubbele afvaller | `Afvallers => 2` | Twee rode schermen |
| Comeback | `Comeback => Ja` | Een afgevallen speler kan terugkomen |
| Finale | `Finale => Ja` | Niemand valt af, alleen de mol komt in beeld |
| Jury | `Jury => TienMollen` | De afgevallen spelers wijzen de mol aan |
| Molbrief | `Molbrief => Ja` | De mol krijgt een brief of video |

De jury stemt op jouw apparaat. Die stemmen gaan nooit naar de projector. Een
groepsvrijstelling vraagt om teams in de sessie. Zonder teams kies je zelf wie
veilig is.

## Alle sleutels

| Sleutel | Wat je invult | Standaard |
|---------|---------------|-----------|
| `Naam` | De naam van de executie in het draaiboek | `Executie` |
| `Weergave` | `Projector`, `EigenScherm` of `Handmatig` | `Projector` |
| `Timing` | `Handmatig` of `Automatisch` | `Handmatig` |
| `Afvallers` | Hoeveel spelers er deze ronde afvallen | `1` |
| `MolRegel` | `Ja` of `Nee`. Ja: de mol valt nooit af | `Ja` |
| `Volgorde` | `Ranglijst`, `Willekeurig` of `Handmatig` | `Ranglijst` |
| `OnthulMol` | `AanHetEind`, `Nooit` of `Direct` | `AanHetEind` |
| `TijdPerSpeler` | Tijd tussen kandidaten bij automatisch tempo, bijvoorbeeld `3s` | `3s` |
| `TijdOnthulling` | Hoe lang het rode of groene scherm blijft staan | `2s` |
| `Geluid` | `Ja` of `Nee` voor de geluidseffecten | `Ja` |
| `Bron` | `Test` of `Handmatig` | `Test` |
| `TieBreak` | `Spelleider`, `Snelste` of `MinsteFouten` | `Spelleider` |
| `Vrijstelling` | `Geen`, `Groen`, `Zwart` of `Groep` | `Geen` |
| `Comeback` | `Ja` of `Nee` | `Nee` |
| `Finale` | `Ja` of `Nee` | `Nee` |
| `Jury` | `Nee`, `Afgevallen` of `TienMollen` | `Nee` |
| `Molbrief` | `Ja` of `Nee` | `Nee` |

## Technische details

- De ranglijst komt uit de test. De projector deelt de kamer met de lobby en de
  show.
- De stand staat in de sessie onder `extra.executie`. Een herlaad van de
  spelleider hervat dus op dezelfde stap.
- `Ongedaan maken` bewaart één stap. Zodra de volgende kandidaat start, is de
  onthulling definitief.
- De projectie krijgt één kandidaat per keer. De mol gaat pas mee na de
  onthulknop, en de jury stemmen nooit.
- Bij `EigenScherm` gaat de uitslag per speler over de bestaande
  WebRTC-verbinding. Een speler die niet verbonden is, ziet niets. De projector
  kan het resultaat dan nog wel tonen.
- Bewegingen en overgangen volgen `prefers-reduced-motion`. Het rode scherm is
  statisch en heeft hoog contrast.
- De export is het gewone sessiebestand. Het sessielog bevat de afvaller, en
  `extra.executie` houdt de volledige stand bij.

## Verder lezen

- [De test](/handleiding/test)
- [Schermen](/tools/schermen)
