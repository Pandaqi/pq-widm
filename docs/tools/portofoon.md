# Portofoon

Je wilt dat spelers tijdens een opdracht met elkaar kunnen overleggen, zonder
dat ze telefoonnummers uitwisselen of een WhatsApp-groep maken. De portofoon is
een tijdelijke chat binnen je sessie. Na de opdracht stop je hem, maar de
berichten blijven bewaard als herinnering in de sessie.

De kortste route: zet een `### Portofoon`-blok in je pakket, open de
spelleider en druk op **Start de portofoon**. Elke toegelaten speler ziet de
chat dan op zijn telefoon.

## Wanneer gebruik je dit

- **De groep is in twee kamers.** Elke kamer krijgt een eigen kanaal en de
  spelleider hoort beide.
- **De mol wil stiekem iets doorgeven.** De mol stuurt een bericht naar één
  speler zonder dat de rest het ziet.
- **Spelers vinden iets en willen het laten zien.** Ze sturen een foto of een
  korte opname door de chat.

## Zo gebruik je hem

1. Open de spelleider en zoek het blok **De portofoon**.
2. Controleer de naam, het kanaal en de grenzen. Pas je pakket aan als er iets
   niet klopt.
3. Druk op **Start de portofoon**.
4. Spelers die al in de lobby zijn, krijgen de chat meteen. Wie later binnenkomt,
   ziet de laatste berichten die je met `Geschiedenis` hebt toegestaan.
5. Met **Demp** zet je één speler stil. Met **Verwijder uit kanaal** haal je
   iemand weg. Met **Wis kanaal** maak je de berichten leeg.
6. Met **Sluit kanaal** stopt het chatten, maar blijven de berichten staan.
   Met **Stop de portofoon** gaat de chat naar het archief en blijft hij als
   herinnering bewaard.
7. Met **Exporteer transcript** bewaar je de berichten als tekstbestand.
8. Onder **Herinneringen** zie je later de hele tijdlijn van de avond terug. Met
   **Start de presentatie** komt die schermvullend in beeld.

De chat werkt op de telefoon en op een computer. Je hebt geen account nodig en
er is geen app om te installeren.

## Een kanaal per groep

Heb je groepen in de productie? Dan is elke groep een eigen portofoonkanaal.
Een speler ziet alleen de berichten en de leden van zijn eigen groep. De host
ziet in het paneel alle kanalen en kiest er één, of **Alle kanalen**.

Wijs spelers eerst toe in het tabblad **Groepen en kanalen** van de productie.
Een speler zonder groep ziet geen kanaalnaam en krijgt een melding. Hij kan dan
niet sturen. Zodra je hem bij een groep zet, ziet hij dat kanaal meteen.

**Wis kanaal** wist alleen het gekozen kanaal. De deelnemers blijven. Zonder
groepen blijft de portofoon één kanaal voor de hele sessie.

## Anoniem meedoen

Met `Anoniem => Ja` ziet niemand de naam van een ander. Iedereen krijgt een
eigen kleur en symbool. Die blijven hetzelfde tijdens de sessie, ook als iemand
even weggaat en terugkomt. Jij ziet als spelleider altijd de namen, zodat je
kunt ingrijpen.

Anonimiteit is sociaal, niet technisch. Wie de verbinding goed bekijkt, kan
verbanden zien. Zeg dat eerlijk tegen je spelers als dat voor jullie uitmaakt.

## Grenzen

Met `MaximaleBerichten` geef je elke speler een maximum. Op nul staat er geen
limiet. De telefoon toont hoeveel berichten iemand nog heeft, en de host weigert
alles daarboven.

Met `Snelheid` bepaal je hoeveel berichten één speler per minuut mag sturen.
Standaard is dat tien. Een te snel bericht wordt geweigerd met een korte
wachttijd. Zo blijft een druk kanaal leesbaar.

Een bericht is maximaal 500 tekens. De teller onder het invoerveld laat zien
hoeveel ruimte je nog hebt. Er wordt nooit stilletjes afgekapt.

## Geschiedenis voor late joiners

De spelleider bewaart de chat in de sessie. Met `Geschiedenis => 10` krijgt een
late joiner de laatste tien berichten, met de markering **Eerdere berichten**.

Zet je `Geschiedenis => 0`, dan ziet een late joiner alleen wat er vanaf dat
moment gezegd wordt. De host bewaart maximaal 200 berichten per kanaal.

## Moderatie

Jij bent de moderator. Er is geen automatische scheldwoordenfilter. Dat staat
ook in de app, zodat niemand denkt dat de tool het werk doet.

| Actie | Wat er gebeurt |
|-------|----------------|
| Dempen | Deze speler kan niet meer sturen en ziet een melding. |
| Verwijderen | De speler gaat uit het kanaal en moet opnieuw goedgekeurd worden. |
| Wissen | Alle berichten van het gekozen kanaal verdwijnen. De deelnemers blijven. |
| Sluiten | Niemand kan meer sturen. De berichten blijven staan. |
| Stoppen | De chat gaat naar het archief en blijft als herinnering bewaard. |

Met `Moderatie => Nee` verberg je de demp- en verwijderknoppen. De kamer sluiten
kan altijd.

## Offline en onderweg

Op hetzelfde apparaat werkt de chat via twee vensters, zonder internet. Tussen
andere apparaten is een netwerkverbinding nodig. Lukt die niet, dan zegt de app
dat en blijft je concept staan.

Valt de wifi weg, dan zie je **Geen verbinding**. Je bericht gaat naar de
wachtrij en wordt verstuurd zodra de verbinding terug is. Een bericht dat al bij
de host was, komt niet dubbel aan. Bij elk eigen bericht zie je **Verzonden**,
**Ontvangen door de host** of **Bij X van Y**. Wil je een melding krijgen als de
tab op de achtergrond staat, zet dan **Meldingen aan**. De browser vraagt dan om
meldingen toe te staan.

## Herinneringen en afterparty

De chat is onderdeel van de herinneringen van de avond. Het paneel
[Herinneringen](/tools/herinneringen) in de spelleider zet chatberichten, het
logboek, resultaten en de test op één tijdlijn. Met **Start de presentatie** toon je die tijdlijn
schermvullend op de projector. Met de pijltjes ga je heen en weer, met spatie
pauzeer je en met Escape sluit je. **Exporteer tijdlijn** bewaart alles als
tekstbestand. De afterparty toont de echte namen, ook als de chat anoniem was.

## Waar de chat blijft

Berichten gaan rechtstreeks tussen de apparaten. Er is geen server die ze
opslaat. Deelnemers kunnen elkaars IP-adres zien. De spelleider bewaart de chat
lokaal in de sessie. Na **Stop de
portofoon** blijft de chat in het archief van de sessie staan, zodat je hem
later kunt terugkijken.

## Alle sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | `Portofoon` | Naam van de chat in het draaiboek. |
| `Kanaal` | tekst | leeg | Herkenbare naam van het kanaal. Kies iets langs en specifieks. |
| `Anoniem` | ja/nee | `Nee` | Toon alleen kleur en symbool aan andere spelers. |
| `MaximaleBerichten` | getal | `0` | Maximum per speler. Nul betekent onbeperkt. |
| `Geschiedenis` | getal | `10` | Aantal eerdere berichten voor een late joiner. Nul betekent niets. |
| `Afbeeldingen` | ja/nee | `Nee` | Foto's toestaan via de mediaregels. |
| `Video` | ja/nee | `Nee` | Korte video's toestaan via de mediaregels. |
| `Audio` | ja/nee | `Nee` | Spraakberichten toestaan via de mediaregels. |
| `Moderatie` | ja/nee | `Ja` | Demp- en verwijderknoppen tonen. |
| `Snelheid` | getal | `10` | Maximum aantal berichten per minuut per speler. |

De kamercode van de sessie blijft de echte toegang. Het kanaal is een naam voor
jou en je draaiboek. Kies geen korte naam zoals `test`, want dan kun je in theorie
bij een andere groep terechtkomen.

## Voorbeeld

```text
### Portofoon
Naam => Kanaal Noord
Kanaal => pq-widm-trol-2026-noord
Anoniem => Ja
MaximaleBerichten => 20
Geschiedenis => 10
Afbeeldingen => Nee
Video => Nee
Audio => Nee
Moderatie => Ja
Snelheid => 10
```

## Technische details

De host bewaart de berichten in de sessie, onder `extra.portofoon`. Stoppen
verplaatst de chat naar `extra.portofoonArchief`, zodat de tijdlijn hem blijft
vinden. Elke wijziging krijgt een nieuwe revisie en gaat als momentopname naar
de toegelaten spelers. Een speler ziet hooguit de laatste veertig berichten, de
host bewaart er tweehonderd. Zo blijft een momentopname klein.

Ontvangstbevestigingen gaan via `portofoon:gezien`. De host zet `gezienTot` op
de nieuwste berichttijd van die speler. De projectie telt daaruit **Bij X van
Y**. De wachtrij en de optionele meldingen leven in de spelercomponent en gaan
nooit mee naar de host.

De snelheidslimiet telt per speler per minuut, aan de hostkant. De kamer heeft
daarnaast een algemene limiet van tien berichten per seconde. Beide grenzen
staan los van elkaar.

Een speler kan zijn eigen laatste bericht binnen zestig seconden verwijderen.
De host controleert dat opnieuw. Een ouder bericht of een bericht van iemand
anders wordt geweigerd, ook als een aangepaste client iets anders beweert.

Afbeeldingen, video en audio gaan door dezelfde mediaregels als het
presentatiescherm. Elk bestand mag maximaal 50 MB zijn en heeft een
tekstalternatief nodig. De bytes blijven op het toestel van de speler. De chat
toont de bestandsnaam, de omvang en het tekstalternatief. Er worden geen
bestanden of links automatisch geopend.
