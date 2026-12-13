# Rollen

Je wilt dat één speler de mol is, dat de anderen dat niet weten en dat iedereen
tijdens de avond geheime opdrachten en hints kan krijgen. De tool **Rollen**
regelt de rolcheck, de extra informatie voor de mol, de molpost, de hints en
de jokers. Alles blijft in je sessie. In oude pakketten heet dit blok nog
`### Mol`. Die naam blijft werken.

De kortste route: zet een `### Rollen`-blok in je pakket, open de spelleider en
druk op **Start de mol**. Daarna deel je de rolcodes uit en kunnen spelers op hun
telefoon hun eigen rol checken.

## Wanneer gebruik je dit

- **Je speelt met rollen.** Eén speler is de mol en de rest weet van niets. De
  rolcheck laat iedereen alleen zijn eigen rol zien.
- **De mol moet iets extra's weten.** Je vult `Molinfo` in en de mol ziet die
  informatie meteen bij zijn rol.
- **Je hebt maar één telefoon.** Je geeft het apparaat rond. Elke speler kiest
  zijn naam, houdt de knop vast en geeft daarna door.

## Zo gebruik je het

1. Open de spelleider en zoek het blok **De mol**.
2. Controleer de naam, de schakelaars en de eigenschappen. Pas je pakket aan als er
   iets niet klopt.
3. Druk op **Start de mol**. De host maakt meteen persoonlijke rolcodes.
4. Print de joinkaarten of deel ze als bestand. Elke speler krijgt een naam en
   een code, maar geen rol.
5. Spelers openen **Rol checken** en vullen de kamercode en hun eigen code in.
   Alleen zij zien hun rol, en alleen zolang ze de kaart vasthouden.
6. Tijdens de avond beantwoord je molpost, geef je hints vrij en bevestig je
   geheime opdrachten.
7. Met **Stop de mol** gaat de ronde naar het archief. De codes vervallen.

Je hebt geen account nodig. De spelleider is de enige die alle rollen kent.

![Het molpaneel met de rolcodes, molpost en hints](/screenshots/mol.png)

*Het molpaneel blijft op het scherm van de spelleider.*

## De rolcheck

De rolcheck is de kern. Een speler typt de kamercode en de eigen code in. De host
controleert de code en stuurt alleen het woord **Mol** of **Kandidaat** terug.
De naam van de speler gaat nooit mee in dat antwoord. Op de projector staat dus
nooit wie de mol is.

De speler houdt de knop ingedrukt om de rol te zien. Zodra hij loslaat, verdwijnt
de rol weer. Zo kan niemand per ongeluk meekijken. Met het toetsenbord werkt
hetzelfde: houd Enter of de spatiebalk vast.

Elke speler heeft standaard één code. Met `Codes => 2` krijgt iedereen er twee,
met elk een eigen joinkaart. Met **Nieuwe codes** maak je alle codes opnieuw. De
app vraagt eerst om bevestiging, want de oude codes werken daarna niet meer.
Gebruik dat als een kaart is kwijtgeraakt of als iemand de code heeft gezien.

De code alleen is niet genoeg om de rol van iemand anders te zien. De host kent
elke code aan één speler toe en onthoudt dat. Een geraden code levert alleen de
rol van die ene speler op.

## Offline rolcheck

Werkt het netwerk niet, dan kan een speler zijn rol ook uit een bestand lezen.
De spelleider maakt per speler een `.widm-rol`-bestand met **Rolbestand**. Dat
bestand bevat de rol, de sessie en de speler, maar geen code en geen geheimen.
De speler opent **Rol checken** en kiest het bestand. De rol verschijnt achter
dezelfde vasthoudknop.

Een rolbestand is persoonlijk. Stuur het niet naar de groepschat. Wie het bestand
heeft, ziet de rol. De code staat er bewust niet in, zodat het bestand later niet
opnieuw gebruikt kan worden om online iets te doen.

## Eén apparaat doorgeven

Heb je geen telefoon per speler? Open de spelerspagina op één apparaat en geef
het rond. Elke speler kiest zijn eigen naam, houdt de rolknop ingedrukt en geeft
daarna het apparaat door. De rol verdwijnt zodra hij loslaat. Zo hoeft niemand
online te zijn.

## Extra informatie voor de mol

De rolcheck vertelt alleen dát iemand de mol is. Een mol heeft vaak meer nodig.
Daar zijn vier kanalen voor.

- **Molinfo.** Eén tekstblok dat de mol meteen ziet zodra hij zijn rol opent.
  Denk aan wat de mol mag doen, welke opdrachten hij moet laten mislukken of
  welke regel alleen voor hem geldt. Zet het in het pakket als `Molinfo => ...`.
- **Molpost.** De mol stelt een vraag en jij antwoordt. Alleen de mol ziet het
  antwoord.
- **Hints.** De mol krijgt een hint eerder, of zonder uitleg. Jij bepaalt wie de
  hint krijgt en wanneer.
- **Geheime opdrachten.** Een geheim staat alleen op het scherm van de speler
  voor wie het bedoeld is. Zet `Voor` op de mol voor extra molinformatie, of op
  een speler voor een geheime opdracht.

De andere spelers zien hier niets van. De projector krijgt geen molbeeld.

## Molpost

Molpost is de brievenbus tussen de mol en de spelleider. De mol stelt een vraag,
jij antwoordt, en de mol ziet het antwoord in zijn eigen paneel. Andere spelers
zien niets van de vraag of het antwoord.

Met `Molpost => Ja` zet je de brievenbus aan. Met `MolpostLimiet => 3` bepaal je
hoeveel vragen de mol per opdracht mag stellen. De teller staat bij de mol en de
host weigert alles daarboven. Een vraag is maximaal 600 tekens.

Kies in het paneel bij **Huidige opdracht** welke opdracht nu loopt. Bij de
start staat de eerste opdracht van je pakket klaar. De teller telt per speler
en per opdracht. Ga je naar de volgende opdracht, dan begint iemand weer met
een volle teller. De speler ziet de opdrachtnaam bij zijn resterende vragen
staan.

Jij ziet alle vragen in je inbox, met de opdracht erbij. Je kunt antwoorden of
een vraag verwijderen. Een verwijderde vraag verdwijnt bij de mol. De host
bewaart de vraag en het antwoord in de sessie, zodat je later kunt terugkijken.

De mol wordt nooit genoemd in de inbox van een speler. Alleen de speler die de
vraag stelde, ziet het antwoord.

## Hints

Een hint is een aanwijzing voor één speler of voor iedereen. Je maakt ze in je
pakket als `Hint`-eigenschappen. Elke hint heeft een tekst, een ontvanger en een
moment.

Met `Na => 10m` komt de hint vanzelf vrij, tien minuten na de start van de
sessie. Laat je `Na` leeg, dan geef je de hint met de hand vrij. Met
`Onthul => Handmatig` houd je hem tegen tot je zelf op **Geef vrij** drukt.

Een hint met `Kosten => 1` kost de ontvanger een joker. De speler ziet de hint
staan met de prijs en moet eerst bevestigen. Zonder joker blijft de hint
gesloten. Is de ontvanger `Iedereen`, dan kies jij bij het vrijgeven wie er
betaalt. Een hint voor iedereen met kosten is een fout in je pakket, want dan
weet de host niet wie moet betalen.

Het paneel legt bij een betaalde hint uit waarom hij blijft wachten. Je ziet wie
moet betalen, hoeveel jokers die speler heeft en hoeveel er nodig zijn. De knop
**Geef vrij** staat uit zolang de betaling niet rond is. De speler ziet dezelfde
uitleg en kan de hint niet nemen zonder genoeg jokers.

De speler ziet alleen hints die voor hem bedoeld zijn. Een hint voor Noor
verschijnt niet bij Bram. Dat geldt ook voor de kosten en de betaalde joker.

## Geheime opdrachten

Een geheim is een kleine opdracht die alleen voor één speler is. Bijvoorbeeld:
leg de sleutel in de kluis zonder dat iemand het ziet. De speler ziet de
opdracht in zijn paneel en kan op **Ik heb het gedaan** drukken.

Daarna staat de opdracht bij jou op **Gemeld**. Jij bevestigt met **Geslaagd** of
**Mislukt**. De speler ziet de nieuwe status meteen. Een geheim dat nog niet
onthuld is, bestaat niet voor andere spelers.

Met `Onthul => BijStart` ziet de speler zijn geheim meteen bij de start. Met
`Onthul => Handmatig` bepaal jij wanneer hij het ziet. Een geheim zonder speler
of zonder tekst is een fout in je pakket. De host meldt dat voordat je start.

## Jokers en vrijstellingen

Jokers en vrijstellingen zijn de munten van de avond. Een joker koopt een hint.
Een vrijstelling beschermt tegen een executie. De tool bewaart ze in een
grootboek, niet als los getal.

Elke mutatie krijgt een regel met de reden, de tijd en de speler. De teller is
altijd de som van alle regels. Zo kun je altijd uitleggen waar een joker
gebleven is. De mutatie komt ook in het sessielogboek, zodat hij in de tijdlijn
van de avond staat.

Je geeft of neemt jokers met **Joker** of **Vrijstelling** en een korte reden.
Een negatieve stand kan niet. De host weigert een mutatie die onder nul uitkomt.

Een speler zet een joker in bij de test. Dat kan alleen tijdens een actieve
test. De troef **Joker** kost één joker uit het grootboek. De host boekt hem af
op het moment dat de speler de troef kiest. Zonder joker blijft de troef uit en
ziet de speler waarom. Na het sluiten van de test telt een late inzet niet
meer mee.

Een vrijstelling werkt bij de executie. In het executiepaneel zie je welke
spelers een vrijstelling hebben. Kies zo iemand veilig. Bij de start van de
ceremonie gaat één vrijstelling van de teller af. Zonder vrijstelling kun je
een speler nog steeds handmatig veilig zetten.

Het vrijstellingsblok verschijnt alleen als je executie een vrijstelling kent.
Staat `Vrijstelling => Geen` in je pakket, dan is het blok er niet en wordt er
geen token afgeboekt.

## Printen en rolbestanden

Er zijn vier soorten printwerk.

- **Joinkaarten** tonen de naam en de code van een speler. Ze zeggen niets over
  de rol. Vouw ze dicht en deel ze uit.
- **Rolkaarten** tonen alleen de eigen uitkomst, met een vouwlijn. Print ze
  dubbelzijdig of vouw ze meteen dicht.
- **Jokerkaarten** printen één kaart per joker die een speler nu heeft. De kaart
  noemt de speler en de soort, niet zijn rol.
- **Vrijstellingskaarten** printen één kaart per vrijstelling. Ook deze kaart
  verraadt niets over de rol.

Alle soorten open je als een printbare pagina. De knop opent een nieuw venster
en start de printdialoog. Je kunt ook eerst opslaan als pdf en later printen.
De kaarten zijn A4 met snijlijnen en een vouwlijn. De joker- en
vrijstellingskaarten komen uit het grootboek. Geef eerst de tokens uit, print
daarna, en de kaarten kloppen met de teller.

Zo ziet een joinkaart eruit. De rol staat er bewust niet op.

```text
+-----------------------------------+
| PQ WIDM                           |
|                                   |
| Noor                              |
| Code: 4BW55A                      |
|                                   |
| Vouw dicht en deel uit.           |
+-----------------------------------+
```

Zo ziet een rolkaart eruit. Alleen de eigen uitkomst staat erop.

```text
+-----------------------------------+
| JOUW ROL                          |
|                                   |
| Jij bent de mol                   |
|                                   |
| Vouw dicht. Laat niemand kijken.  |
+-----------------------------------+
```

Zo ziet een jokerkaart eruit. Eén kaart per joker in het grootboek.

```text
+-----------------------------------+
| JOKERKAART                        |
|                                   |
| Noor                              |
| Joker                             |
|                                   |
| Lever in bij de spelleider.       |
+-----------------------------------+
```

Een vrijstellingskaart ziet er hetzelfde uit, met **Vrijstelling** in plaats van
**Joker** en de uitleg dat de spelleider de speler veilig maakt bij de executie.

Naast printen kun je per speler een `.widm-rol`-bestand downloaden. Dat is de
offline route. Het bestand bevat geen code en geen geheimen.

## Privacy en export

De rolcheck antwoordt alleen met de rol. De host stuurt nooit een naam mee. De
projectie voor een speler bevat alleen zijn eigen rol, zijn eigen hints en zijn
eigen geheimen. De projector krijgt geen molbeeld.

De gewone sessie-export laat de molsessie weg. Codes, vragen, antwoorden en
geheimen staan dus niet in een bestand dat je zomaar deelt. Wil je toch alles
bewaren, gebruik dan **Exporteer met geheimen** in het paneel. Doe dat alleen als
je het bestand echt nodig hebt.

## Alle sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | `Rollen` | Naam van het blok in het draaiboek. |
| `Rolcheck` | ja/nee | `Ja` | Persoonlijke codes en de rolcheck aanzetten. |
| `Molinfo` | tekstblok | leeg | Extra informatie die de mol meteen bij zijn rol ziet. |
| `Molpost` | ja/nee | `Ja` | De brievenbus tussen mol en spelleider aanzetten. |
| `Hints` | ja/nee | `Ja` | Hints uit het pakket aanbieden. |
| `Hulpmiddelen` | ja/nee | `Ja` | Jokers en vrijstellingen tellen en tonen. |
| `Codes` | getal | `1` | Aantal rolcodes per speler. Nul betekent geen codes. |
| `MolpostLimiet` | getal | `3` | Maximum aantal molpostvragen per speler per opdracht. |

### Hint

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Hint` | tekst | verplicht | De aanwijzing zelf. |
| `Opdracht` | tekst | leeg | De opdracht waarbij de hint hoort. Leeg betekent de huidige. |
| `Na` | duur | leeg | Automatisch vrij na deze tijd. Leeg betekent alleen handmatig. |
| `Voor` | tekst | `Iedereen` | De speler die de hint krijgt. |
| `Kosten` | getal | `0` | Aantal jokers dat de ontvanger betaalt. |
| `Onthul` | keuze | `Automatisch` | `Automatisch` of `Handmatig`. |
| `Geluid` | ja/nee | `Nee` | Een geluidssignaal bij het vrijkomen. |

### Geheim

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Geheim` | tekst | verplicht | De naam van de opdracht. |
| `Voor` | tekst | verplicht | De speler voor wie de opdracht is. |
| `Tekst` | tekst | verplicht | Wat de speler moet doen. |
| `Beloning` | tekst | leeg | Wat de speler verdient bij slagen. |
| `Straf` | tekst | leeg | Wat er gebeurt bij mislukken. |
| `Onthul` | keuze | `Handmatig` | `Handmatig` of `BijStart`. |

## Voorbeeld

```text
### Rollen
Naam => De rollen van de avond
Rolcheck => Ja
Molpost => Ja
Hints => Ja
Hulpmiddelen => Ja
Codes => 2
MolpostLimiet => 3
Molinfo => Jij mag één opdracht per ronde laten mislukken. Zeg niets en laat geen sporen achter.

#### Hint: De kluis
Hint => Tel de jaartallen op de poster op.
Voor => Noor
Na => 10m
Kosten => 0
Onthul => Automatisch
Geluid => Nee

#### Geheim: De sleutel
Geheim => De sleutel
Voor => Noor
Tekst => Leg de sleutel in de kluis zonder dat iemand het ziet.
Beloning => Een joker
Straf => Een vrijstelling kwijt
Onthul => Handmatig
```

## Technische details

De sessie staat in de sessie onder `extra.molSessie`. De gewone export laat dat
veld weg. `serialiseerSessieBestand` heeft een optie `metGeheimen` en alleen de
knop **Exporteer met geheimen** gebruikt die optie.

Rolcodes worden afgeleid uit de sessie-id, de spelernaam en een lokaal zout. Ze
zijn zes tekens uit `23456789ABCDEFGHJKLMNPQRSTUVWXYZ`. Bij **Nieuwe codes**
krijgt de sessie een nieuw zout en vervallen alle oude codes. De host bewaart
alleen de code en de speler, nooit de rol bij de code.

De rolcheck gaat als intent `mol:rolcheck` naar de host. De host antwoordt met
`{ actie: "mol:rol", molRol }` of met een fout. De host controleert de code voordat
hij kijkt of de aanvrager is toegelaten. Zo werkt de check ook vanaf de aparte
`/rol`-pagina, waar nog geen lobbyverzoek is gedaan.

De projectie voor een speler bevat alleen zijn eigen rol, hints, geheimen en
tellers. Het volledige molbeeld blijft op het hostapparaat. De projector krijgt
geen molveld in de momentopname.

Hints met een tijd worden door de hostklok vrijgegeven. De host telt elke drie
seconden en stuurt daarna een nieuwe momentopname. Een hint met kosten wordt
nooit automatisch afgeschreven. De speler bevestigt eerst en de host controleert
de jokerstand opnieuw.

Molpost, hints en geheimen gaan als intents `mol:vraag`, `mol:hint` en
`mol:geheim` naar de host. De host controleert de limiet, de ontvanger en de
status. Een geweigerde actie krijgt een korte uitslag terug en verandert niets
aan de sessie.

Het grootboek staat in `molSessie.grootboek`. De teller wordt bij elke lezing
opnieuw opgeteld. Een regel heeft een id, een speler, een soort, een aantal, een
reden en een tijd. Dezelfde regel komt in `sessie.log`.
