# Timer

Je wilt een opdracht op tijd laten stoppen. Of je wilt juist een klok laten
oplopen, zodat iedereen ziet hoe lang iets duurt. De timer doet dat met grote
cijfers op het scherm en met knoppen op je eigen apparaat.

De kortste route: zet een `### Timer`-blok in je pakket, open de spelleider en
druk op **Start de timer**. Meer heb je niet nodig. De klok telt dan af vanaf
de duur die je hebt ingesteld.

## Wanneer gebruik je dit

- **Een opdracht heeft een tijdslimiet.** De groep moet binnen twintig minuten
  zoveel mogelijk zien te vinden.
- **Je wilt een aftelling voor de start.** Iedereen ziet de klok van drie naar
  nul lopen voordat de opdracht begint.
- **Spelers krijgen om de beurt een minuut.** De beurt-timer laat zien wie aan
  de beurt is en hoeveel spelers er nog komen.

## Zo gebruik je hem

1. Open de spelleider en zoek het blok **De timer**.
2. Controleer de duur en de vorm. Staat er iets niet goed, pas dan je pakket aan.
3. Druk op **Start de timer**.
4. Met **Pauzeer** zet je de klok stil. Met **Hervat** loopt hij weer verder.
5. Met **Erbij** en **Eraf** geef je tijd bij of neem je tijd weg. De stap staat
   in je pakket, standaard één minuut.
6. Met **Reset** begin je opnieuw vanaf de ingestelde duur.
7. Met **Projectie openen** zet je de klok op het grote scherm.

De klok onthoudt de echte tijd. Je mag de pagina dus herladen of even naar een
ander tabblad gaan. Als je terugkomt, staat de klok meteen goed.

## Zo lees je de knoppen

De hoofdactie is altijd de grote gevulde knop: starten, pauzeren of hervatten.
De tweede rij knoppen is rustig. **Stop de timer** is rood, want die beëindigt
de opdracht.

Op de projectie zie je de cijfers, de naam van de timer en de fase. Bij een
waarschuwing krijgt het beeld een accentkleur en een korte regel met de
resterende tijd. Bij nul staat er groot **TIJD**. Het alarm klinkt één keer en
stopt daarna vanzelf.

## Fasen

Met `Fases => 5m | 10m | 5m` krijgt de timer drie stukken. De klok loopt gewoon
door, maar het label wisselt. Met `FaseNamen => Verkenning | Uitvoering | Eindspurt`
krijgt elk stuk een eigen naam.

De som van de fasen is de totale duur. Laat je `Duur` weg, dan gebruikt de timer
die som. Vul je een `Duur` in die niet klopt, dan weigert de app de start en zie
je wat er mis is.

De spelleider kan een fase overslaan. De tijd springt dan naar het einde van de
huidige fase en loopt door.

## Spelvormen

Naast gewoon aftellen kent de timer een paar vormen.

| Vorm | Wat er gebeurt |
|------|----------------|
| `Aftellen` | De klok loopt van de duur naar nul. |
| `Opbouwen` | De klok telt vanaf nul omhoog. |
| `Knop` | Iedereen heeft een knop. De eerste indrukker wint. |
| `Bom` | De klok loopt naar een geheime nul tussen `BomMin` en `BomMax`. |
| `Veiling` | Elk bod verlengt de klok met `BodStap` seconden. |

Bij een bom ziet niemand hoe lang de lont is. De spelleider ziet de tijd wel.
Bij de veiling staat het hoogste bod op het scherm.

Bij `Knop` en `Veiling` speel je vanaf de telefoon. Elke toegelaten speler
krijgt een grote knop. Bij `Knop` heet die **Druk op de knop** en wint de
eerste indrukker. Bij `Veiling` heet die **Bod +50**, met jouw `BodStap` in
plaats van 50. Elk bod verlengt de klok. De spelleider ziet meteen wie won of wat het hoogste bod is.

## Beurten

Met `PerSpeler => Ja` werkt de timer als beurt-timer. De namen komen uit de
sessie. Na elke stop gaat de volgende speler verder. De klok toont wie aan de
beurt is en hoeveel spelers er nog komen. Na de laatste speler staat er
**Ronde klaar**.

## Wie mag wat

Met `Interactief` bepaal je wat een speler op zijn eigen telefoon ziet.

| Waarde | De speler ziet |
|--------|----------------|
| `Nee` | Alleen de klok, zonder knoppen. |
| `Stop` | Een stopknop. |
| `Ja` | Starten, pauzeren, erbij, eraf, reset en stop. |

De spelleider mag altijd alles. Met **Vergrendel** verberg je de knoppen van de
spelers. De klok loopt gewoon door.

`Interactief` gaat over de gewone knoppen. De spelknop van `Knop` en het bod
van `Veiling` werken ook als `Interactief` op `Nee` staat. Anders valt er niets
te spelen. Wil je die twee toch stilzetten, gebruik dan **Vergrendel**.

Met `Verborgen => Ja` zien spelers de cijfers niet. De spelleider ziet ze wel.
Dat is handig bij een verrassing of een examenachtige opdracht.

## Alle sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | `Timer` | Naam van deze timer. |
| `Duur` | duur | `5m` | Totale duur. Zonder duur geldt de som van de fasen. |
| `Aftellen` | ja/nee | `Ja` | Aftellen of opbouwen. |
| `Interactief` | `Nee`, `Stop`, `Ja` | `Stop` | Wie de timer mag bedienen. |
| `Alarm` | ja/nee | `Ja` | Geluid en flits bij nul. |
| `Waarschuwing` | duur | geen | Kleur en tekst vóór het einde. |
| `Fases` | lijst | leeg | Opeenvolgende fasen, gescheiden door een pijp. |
| `FaseNamen` | lijst | leeg | Naam per fase, in dezelfde volgorde. |
| `Start` | `Handmatig`, `Automatisch` | `Handmatig` | Wachten op de knop of meteen beginnen. |
| `Geluid` | ja/nee | `Ja` | Tikken en waarschuwingen. |
| `Weergave` | `Groot`, `Compact` | `Groot` | Grote projectie of klein op de telefoon. |
| `Verlengen` | duur | `1m` | Stap van de erbij- en eraf-knoppen. |
| `PerSpeler` | ja/nee | `Nee` | Na elke stop gaat de volgende speler verder. |
| `Modus` | `Aftellen`, `Opbouwen`, `Knop`, `Bom`, `Veiling` | `Aftellen` | Vorm van de timer. |
| `BomMin` | duur | `30s` | Kortste lont bij een bom. |
| `BomMax` | duur | `2m` | Langste lont bij een bom. |
| `BodStap` | getal | `50` | Seconden die een bod toevoegt. |
| `Synchroniseer` | ja/nee | `Nee` | Alle apparaten rekenen met dezelfde tijdstempels. |
| `Verborgen` | ja/nee | `Nee` | Spelers zien de cijfers niet. |
| `TijdAlsGeld` | ja/nee | `Nee` | Seconden zijn bezit voor de spelsystemen. |
| `Straf` | duur | `0s` | Tijdstraf bij een fout. |

Een duur schrijf je als `90s`, `5m`, `2u` of als een kaal getal. Een kaal getal
is minuten.

## Voorbeeld

```text
### Timer
Naam => hoofdklok
Duur => 20m
Aftellen => Ja
Interactief => Stop
Alarm => Ja
Waarschuwing => 2m
Fases => 5m | 10m | 5m
FaseNamen => Verkenning | Uitvoering | Eindspurt
Start => Handmatig
Geluid => Ja
Weergave => Groot
Verlengen => 1m
PerSpeler => Nee
Modus => Aftellen
BomMin => 30s
BomMax => 2m
BodStap => 50
Synchroniseer => Nee
Verborgen => Nee
TijdAlsGeld => Nee
Straf => 0s
```

## Technische details

De timer bewaart geen opgetelde seconden. Hij bewaart de duur, de verstreken
tijd vóór de huidige loop en het moment waarop de loop startte. De rest is
steeds `duur + correctie - verstreken`. Daardoor klopt de klok na een slapende
tab, een herlaad of een drukke render.

De projectie draagt `restMs` en `klokOp` mee. Elk apparaat telt zelf verder
vanaf dat moment, dus er gaat geen bericht per seconde over de verbinding. De
host stuurt alleen een nieuwe stand bij een start, pauze, verlenging of stop.
De motor draait op 4 Hz voor de weergave en controleert daarbij of de tijd om
is. Het alarm gaat één keer af en blijft daarna statisch staan.

Bij `Modus => Bom` staat de geheime duur in de hoststand. Die gaat nooit naar
een speler. De projectie voor een speler heeft dan `restMs: null` en
`verborgen: true`. De spelleider ziet de echte rest.

Een tab kan volledig bevriezen of een laptop kan in slaapstand gaan. De klok
haalt zichzelf in zodra de pagina weer wakker is, maar een alarm tijdens de
slaapstand is niet gegarandeerd. Houd het scherm open tijdens een lange
opdracht.

De timer werkt volledig offline. Het geluid gebruikt dezelfde ontgrendeling als
de schermen: pas na de eerste tik in de app mag er audio spelen.
