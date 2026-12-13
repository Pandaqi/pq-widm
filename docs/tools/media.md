# Media

Je wilt dat de avond als een echte aflevering voelt. Een leader bij de start,
muziek eronder, een molbrief die opengaat en een rood of groen scherm bij de
uitslag. Dat regel je met de media-tool.

De kortste route: zet je mediabestanden in de map `media/` van je pakket, voeg
een `### Media`-blok toe en open de tool via **Home**. Druk op **Start** en zet
het scherm op de beamer.

## Wanneer gebruik je dit

- **De avond begint met een leader.** Een korte video met muziek zet de toon.
- **De groep wacht op de uitslag.** Een aftelling of een donker scherm met
  spanning houdt iedereen bij de les.
- **De afterparty begint.** Een fotomuur of de molbrief komt groot in beeld.

## Zo gebruik je het

1. Maak in je pakket een map `media/` met je video, muziek, ondertitels en
   foto's.
2. Zet een blok `### Media` in een opdracht. Noem bij `Leader` en `Muziek` het
   pad van de bestanden.
3. Voeg per moment een `#### Moment: naam` toe, bijvoorbeeld voor de molbrief.
4. Open de tool via **Home** of via het draaiboek van de spelleider.
5. Druk op **Start**. De browser vraagt om die klik voordat geluid mag spelen.
6. Druk op **Open tweede venster** en sleep dat venster naar de beamer.
7. Druk in dat venster op **Volledig scherm**.
8. Gebruik **Pauze**, **Zwart** en **Volgende** op je eigen scherm.

Media uit je pakket blijft lokaal. De app uploadt niets en heeft geen
internet nodig, behalve bij een extern adres.

## Een tweede venster

Je wilt op je eigen scherm de knoppen houden en op de beamer alleen de
presentatie. Druk op **Open tweede venster**. De app opent een apart venster
met dezelfde presentatie. Sleep het naar de beamer en druk daar op **Volledig
scherm**.

Het venster volgt je bediening. Start, pauze, zwart, sfeer en de momenten
komen meteen mee. Het geluid blijft in je eigen venster, zodat je het volume
daar regelt. Het tweede venster speelt de video zonder geluid.

Met `Doel` kies je waar de presentatie verschijnt. `Scherm` toont een
voorbeeld op je eigen scherm en de echte presentatie in het tweede venster.
`Spelleider` houdt alles op je eigen scherm en opent geen tweede venster.
`Beide` toont de presentatie op allebei.

Dit venster werkt op dezelfde computer. Het leest de presentatie uit dezelfde
browseropslag. Voor een ander apparaat gebruik je het scherm met de kamercode,
hieronder.

Blokkeert je browser het venster, sta dan pop-ups toe voor deze site en druk
opnieuw.

## Op een tweede apparaat

Je wilt de presentatie op een tablet of een tweede laptop, los van je eigen
scherm. Dat gaat via de schermrol en de kamercode.

1. Houd de spelleider open op het apparaat dat de kamer leidt.
2. Open op het tweede apparaat `/scherm` en vul de kamercode in. Je kunt ook
de schermlink uit de spelleider gebruiken.
3. Druk op **Toelaten** als de spelleider daarom vraagt.
4. Start de media op je eigen scherm. Het scherm volgt meteen.
5. Druk op het scherm op **Volledig scherm**.

Het scherm is alleen beeld. De knoppen blijven op je eigen scherm. Start,
pauze, zwart, sfeer, de momenten en de aftelling komen mee. Een moment met een
`Duur` sluit ook op het scherm vanzelf. Het scherm speelt geen geluid, zodat je
het volume op één plek houdt.

Het scherm krijgt de mediabestanden over de kamer. Je hoeft daar dus niet
hetzelfde pakket te installeren. De spelleider leest de bestanden uit het
pakket en stuurt ze in kleine delen. Dat kan bij een grote video enkele
seconden tot een halve minuut duren. Tot die binnen is, zie je de
bestandsnaam als plaatsaanduiding.

Ook de foto's en video's die spelers inleveren gaan mee. De fotomuur op het
scherm toont dus hetzelfde als op je eigen scherm. De bestanden gaan alleen
naar het scherm in dezelfde kamer en worden niet naar een server gestuurd.

Standaard neemt het scherm alleen bestanden van de spelleider aan. Wil je dat
een speler zelf een foto of video naar het scherm stuurt, zet dan in
**Instellingen** de optie **Bestanden van spelers accepteren** aan. Doe dit op
het apparaat dat als scherm dient.

Bij heel veel inzendingen past niet alles in één kamerbericht. Het scherm
toont dan de laatste inzendingen en een melding met het totaal. Je eigen
scherm houdt alles.

Valt het scherm weg, dan blijft je eigen presentatie staan. Het scherm toont
een wachtmelding en pakt de stand weer op als de verbinding terug is.

Een mislukte video, bijvoorbeeld door een verkeerd webadres, geeft een
plaatsaanduiding met de bestandsnaam. De show stopt daar niet van.

Als de media opnieuw begint door `Loop`, sluit een open moment. Een moment
opent weer als het op de nieuwe tijd aan de beurt is. Zo blijft een oude
molbrief niet op het scherm staan.

## Een eigen voorbeeld

```text
### Media
Naam => De opening
Leader => media/leader.mp4
Muziek => media/intro.mp3
Geluid => media/gong.mp3
Volume => 70
Ondertitels => media/leader.vtt
Sfeer => donker
Duur => 45s
Automatisch => Ja
Loop => Nee
Doel => Scherm

#### Moment: de brief
Soort => Molbrief
Beeld => media/foto/molbrief.webp
Alt => Een gesloten envelop met het logo van de mol
Op => 30s

#### Moment: de uitslag
Soort => RoodGroen
Tekst => De uitslag
Op => 40s

#### Moment: de fotomuur
Soort => Fotomuur
Tekst => Jullie inzendingen
Op => 50s
```

## Bestanden in je pakket

Een pakket mag een map `media/` hebben. De app leest de bestanden lokaal uit de
zip en bewaart ze in de browser.

| Soort | Toegestane bestanden |
|-------|----------------------|
| Video | MP4 en WebM |
| Audio | MP3, OGG en WAV |
| Ondertitels | WebVTT |
| Beeld | WebP, JPEG en PNG |

- Maximaal 50 MB per bestand.
- Het pakket zelf stopt bij 200 MB. Dat is in de praktijk de grens voor alle
  media samen.
- Boven de limiet weigert de import het bestand met een melding.
- Een pad dat met `http://` of `https://` begint, werkt alleen met internet.
  De app waarschuwt daarvoor. Gebruik liever een bestand in het pakket.
- Een pakket zonder media werkt gewoon. De schermen vallen dan terug op tekst
  en kleur.
- Een ontbrekend bestand geeft een plaatsaanduiding met de bestandsnaam. De
  show stopt daar niet van.

## Alle sleutels

Deze sleutels horen bij het blok `### Media`.

| Sleutel | Wat je invult | Standaard |
|---------|---------------|-----------|
| `Naam` | De naam van de media in het draaiboek | `Media` |
| `Leader` | Pad naar de intro-video, bijvoorbeeld `media/leader.mp4` | leeg |
| `Muziek` | Pad naar de achtergrondmuziek, bijvoorbeeld `media/intro.mp3` | leeg |
| `Geluid` | Pad naar een effect bij de start, bijvoorbeeld `media/gong.mp3` | leeg |
| `Volume` | Geluidssterkte van 0 tot 100 | `70` |
| `Ondertitels` | Pad naar een WebVTT-bestand, bijvoorbeeld `media/leader.vtt` | leeg |
| `Sfeer` | `donker`, `neutraal`, `fel`, `rood` of `groen` | `donker` |
| `Duur` | Stopt de media vanzelf na deze tijd, bijvoorbeeld `45s` | leeg |
| `Automatisch` | `Ja` of `Nee`. Ja: de media start zodra de schermen opengaan. | `Nee` |
| `Loop` | `Ja` of `Nee`. Ja: de media begint na de duur opnieuw. | `Nee` |
| `Doel` | `Scherm`: alleen het tweede venster. `Spelleider`: alleen je eigen scherm. `Beide`: allebei. | `Scherm` |

Met `Automatisch => Ja` wacht de browser op één klik. Dat is geen fout. De app
toont dan een grote **Start met geluid**-knop. Zo werkt het geluid op elke
browser.

### Moment

Elk moment krijgt een eigen eigenschap onder het media-blok.

| Sleutel | Wat je invult | Standaard |
|---------|---------------|-----------|
| `Soort` | `Molbrief`, `Fotomuur`, `RoodGroen` of `Countdown` | `Molbrief` |
| `Beeld` | Pad naar een foto in `media/` | leeg |
| `Video` | Pad naar een korte video in `media/` | leeg |
| `Tekst` | De grote tekst op het scherm | leeg |
| `Alt` | Korte beschrijving van het beeld of de video | leeg |
| `Op` | Opent vanzelf na deze tijd vanaf de start, bijvoorbeeld `30s` | leeg |
| `Duur` | Hoe lang het moment blijft staan. Daarna sluit het vanzelf. Leeg is tot de host sluit. | leeg |

## De vier momenten

**Molbrief.** De brief blijft dicht tot het moment van `Op`. Daarna toont de
app de foto of video met de tekst eronder. De host kan de brief ook eerder
openen met **Open de brief nu**. Doe dat alleen als je zeker weet dat het
publiek de mol nog niet ziet. Met `Duur` sluit de brief vanzelf. Zonder `Duur`
blijft hij staan tot je op **Sluit moment** drukt.

**Fotomuur.** De app toont de foto's en video's uit `media/foto/` en de
inzendingen van de foto- en video-opdracht. De leader en de muziek staan er
niet tussen. Alles komt van hetzelfde toestel of uit dezelfde sessie. Er gaat
niets naar buiten.

**RoodGroen.** Het hele scherm wordt een groot vlak. Kies onderaan **rood** of
**groen**. In volledig scherm druk je op **1** of **2**. De tekst staat groot in
het midden en blijft leesbaar op 1280×720 en 1920×1080.

**Countdown.** De app telt af vanaf `Duur`. Zonder `Duur` staat er `00:00`.
Met een `Duur` verdwijnt de aftelling op nul.

## Sfeer en leesbaarheid

Elke sfeer heeft een eigen achtergrond, tekstkleur en accentkleur. De app kiest
kleuren met genoeg contrast. Een rood scherm is dieprood met lichte tekst. Een
groen scherm is donkergroen met lichte tekst. Het licht knippert nooit sneller
dan drie keer per seconde. Bij de instelling voor minder beweging staat alles
stil.

## Ondertitels en tekstalternatief

`Ondertitels` wijst naar een WebVTT-bestand. De app toont de regel die bij de
huidige tijd hoort. Met de knop **Ondertitels aan** of **uit** zet je ze weg.

Onder de speler staat **Tekstalternatief en ondertitels**. Daar lees je de
volledige tekst van de leader, de muziek en alle momenten. Zo begrijpt iemand
die niets ziet of hoort wat er gebeurt. Elk beeld en elke video heeft ook een
`Alt` nodig. Zonder `Alt` waarschuwt de app.

## Rechten en herkomst

De app levert geen muziek, video of foto's mee. Jij kiest wat je gebruikt.

Zet in `media/LEESMIJ.txt` per bestand een bron en een licentie:

```text
leader.mp4
Bron: eigen opname
Licentie: eigen werk

intro.mp3
Bron: gratis muziekbibliotheek
Licentie: CC0
```

De app waarschuwt als een bestand geen bron of licentie heeft. Publiceren blijft
jouw verantwoordelijkheid.

## De portofoon

De portofoon gebruikt dezelfde mediaregels. Zet `Afbeeldingen => Ja`,
`Video => Ja` of `Audio => Ja` in het portofoonblok. Een speler kan dan een foto,
video of audio meesturen. Elk bestand heeft een tekstalternatief nodig en valt
onder dezelfde grens van 50 MB. De bytes blijven op het toestel van de speler.
De chat toont de naam, de omvang en het tekstalternatief.

## Als er iets misgaat

| Situatie | Wat de app doet |
|----------|-----------------|
| De browser blokkeert autoplay | Grote **Start met geluid**-knop |
| De browser blokkeert de video | Melding en een knop **Start geluid** voor een tweede klik |
| Een video ontbreekt | Plaatsaanduiding met de bestandsnaam |
| Ondertitels ontbreken | De video speelt zonder ondertitels |
| Een bestand is te groot | De import weigert met de limiet en een compressiehint |
| De beamer valt weg | De media staat op pauze. Sluit weer aan en hervat. |
| De browser blokkeert het tweede venster | Een melding vraagt om pop-ups toe te staan |
| De clip verraadt de mol | De app waarschuwt bij een bestandsnaam met "mol" |
| De rechten zijn onduidelijk | De app waarschuwt in het controlepaneel |

## Technische details

De kern staat in `src/core/media`. `mediaDefinitieVanWaarden` leest het blok,
`tickMedia` telt de tijd, `openMoment` bewaakt het moment en `mediaSamenvatting`
maakt de momentopname voor het scherm. De ondertitelparser staat in
`src/core/media/ondertitels.ts`. De limieten en de leesmijcontrole staan in
`src/core/media/formaten.ts`.

De stand staat in de sessie onder `extra.opdrachten.media`. De mediabestanden
staan in IndexedDB bij de pakketbestanden. Een herlaad verliest de stand niet.
Het tweede venster opent dezelfde route met `?scherm=1`. Het leest de bewaarde
stand en volgt de `storage`-gebeurtenissen van de browser. De host houdt het
geluid. `MediaStage.svelte` tekent het scherm, `MediaControls.svelte` de
knoppen en `MediaInfo.svelte` de waarschuwingen en het tekstalternatief.
`momentSinds` in de stand onthoudt wanneer elk moment openging. Daarmee sluit
`tickMedia` een moment na zijn `Duur`.
De tests staan in `tests/media-kern.test.ts`, `tests/media-formaat.test.ts` en
`tests/media-docs.test.ts`.

## Verder lezen

- [Schermen](/tools/schermen)
- [Mol](/tools/mol)
- [Foto](/tools/foto)
