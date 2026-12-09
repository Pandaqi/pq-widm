# M07 · Schermen

[← Test](./06-test.md) · [Roadmap](./index.md) · [Volgende: executie →](./08-executie.md)

> **Status:** Klaar · **Fase:** C — Tools · **Release:** v0.5
> **Afhankelijk van:** [M04](./04-app-en-sessies.md), [M05](./05-verbindingen.md) · **Kan starten:** na M05

## Doel

De presentator bedient de avond op de laptop; het publiek ziet een groot, rustig beeld op de projector of tv. Deze tool regelt scènes: kleurvlakken, boodschappen, beelden, timers, testuitslagen en executiemomenten. Met een auto- of handmatige volgorde, een tweede venster dat altijd synchroon loopt, en geluidsaanwijzingen die de sfeer dragen.

Hiermee wordt het "twee schermen"-probleem uit `docs.md` opgelost: geen gedoe met twee losse apps, geen kopiëren van vensters, en een betrouwbare terugval als een pop-up geblokkeerd is.

## Stand

De show staat. Elk pakket met een `### Schermen`-blok levert scènes met een
volgorde, soort, kleur, tekst, beeld, geluid, notitie en overgang. Het
presentatorpaneel op de lobbypagina bedient de show met grote knoppen,
spatiebalk en pijltjes. Het projectievenster volgt elke wijziging via
dezelfde kamer als de lobby, vraagt na een herlaad de huidige scène op en
herstelt een verbroken verbinding zelf. Een geblokkeerde popup geeft uitleg,
een nieuwe-tab-knop en een QR-code.

De automatische reeks, `Loop`, de stop bij een uitslag of executie, de
revisieteller, de notities die alleen de presentator ziet en de zes
ingebouwde geluidsaanwijzingen zijn met unit-tests gedekt. De schermenpagina
staat in `docs/tools/schermen.md`.

Enkele onderdelen uit de specificatie komen later. De timer-scène en de kleine
presentatortimer wachten op M09. De executie-scène wacht op M08. Deze milestone is afgevinkt op de acceptatiecriteria hieronder,
niet op elke zin uit de specificatie. Waar de specificatie vooruitloopt, staat
dat er nu bij.

## Het tweede scherm

Er zijn drie routes, in deze volgorde:

| Route | Wanneer | Techniek |
|-------|---------|----------|
| **Twee vensters op dezelfde laptop** | Projector of tv aan de laptop | `window.open` + BroadcastChannel; geen netwerk |
| **Een ander apparaat op dezelfde wifi** | Projector-pc los van de presentator | Trystero (M05) |
| **Alleen het presentatorscherm** | Geen tweede scherm | Grote weergave in hetzelfde venster, met een verbergbare bediening |

### Popup geblokkeerd?

De app opent het scherm pas na een klik op "Open projectiescherm". Geblokkeerd? Dan toont de app:

- een duidelijke uitleg met de popupinstelling van de browser;
- een knop "Open in nieuw tabblad" met dezelfde schermlink;
- de mogelijkheid om de link/QR op een ander apparaat te openen.

Het scherm onthoudt zijn rol in de URL, zodat een herlaad terugkomt op dezelfde scène. De presentator ziet een status: "Projectie verbonden" of "Projectie niet gevonden".

## Configuratie

```text
### Schermen
Naam => Avondscherm
Volgorde => welkom | opdracht1 | timer | uitslag
Automatisch => Nee
Loop => Nee
TijdVertraging => 0s
TijdZichtbaar => 8s
Overgang => zacht
Thema => widm
```

| Sleutel | Type | Default | Betekenis |
|---------|------|---------|-----------|
| `Naam` | tekst | `Schermen` | Naam in het draaiboek |
| `Volgorde` | lijst | leeg | Namen van scènes, in volgorde |
| `Automatisch` | ja/nee | `Nee` | Ja: na `TijdZichtbaar` door naar de volgende |
| `Loop` | ja/nee | `Nee` | Na de laatste terug naar de eerste |
| `TijdVertraging` | duur | `0s` | Wacht voor een scène verschijnt |
| `TijdZichtbaar` | duur | `8s` | Hoe lang een scène blijft staan in automatische modus |
| `Overgang` | keuze `hard`, `zacht`, `zwart` | `zacht` | Overgang tussen scènes |
| `Thema` | tekst | pakketthema | Aanbeveling voor de hele app; geen per-scène override |

### Scènerecords

Elke `Scherm => naam` opent een record.

| Sleutel | Type | Default | Betekenis |
|---------|------|---------|-----------|
| `Scherm` | tekst | verplicht | Naam/id van de scène |
| `Soort` | keuze `Kleur`, `Tekst`, `Beeld`, `Timer`, `Testuitslag`, `Executie`, `Vrij` | `Tekst` | Wat de scène toont |
| `Kleur` | kleur | thema-achtergrond | Achtergrondkleur |
| `Boodschap` | tekstblok | leeg | Grote tekst |
| `Beeld` | pad | leeg | Lokale afbeelding |
| `Geluid` | keuze | leeg | `spanning`, `goed`, `fout`, `alarm`, `gong`, `applaus` |
| `TijdVertraging` | duur | algemeen | Afwijkende vertraging |
| `TijdZichtbaar` | duur | algemeen | Afwijkende zichtbaarheid |
| `Overgang` | keuze | algemeen | Afwijkende overgang |
| `Notitie` | tekst | leeg | Alleen voor de presentator, nooit op het scherm |

De volgorde in `Volgorde` bepaalt de show. Een scène die niet in de lijst staat, is met de hand te openen via de scènepicker.

## Soorten scènes

| Soort | Toont | Bijzonderheden |
|-------|-------|----------------|
| `Kleur` | Een effen vlak | Rood/groen voor executie, zwart voor pauze |
| `Tekst` | Boodschap, groot en gecentreerd | Ondersteunt `>`-blokken; geen HTML |
| `Beeld` | Een afbeelding, passend | Alt-tekst verplicht; laadt vooraf |
| `Timer` | De timer van M09 | Gekoppeld aan een timerinstantie |
| `Testuitslag` | De ranglijst uit M06 | Alleen na de reveal beschikbaar |
| `Executie` | De ceremonie uit M08 | Neemt de bediening over |
| `Vrij` | Zwart of een thema-achtergrond | Noodscherm/pauze |

## Bediening

### Presentator

- Grote knoppen: **Volgende**, **Vorige**, **Zwart**, **Pauze**.
- Een lijst met alle scènes, met de huidige gemarkeerd.
- "Volgende" is de spatiebalk; pijltjes wisselen; `B` is blackout; `Esc` sluit een dialoog, geen paniek (paniek is een aparte knop).
- Een notitieveld per scène, alleen zichtbaar in het presentatorvenster.
- Een timer voor de presentator ("nog 2 minuten"), los van de schermtimer.
  Die komt met M09, samen met de `Timer`-scène. Tot dan toont het paneel geen
  aftelling.
- Status: projectie verbonden, huidige scène, volgende scène, geluid aan/uit.

### Projectie

- Geen bediening, geen cursor, geen scrollbars.
- Fullscreen na een klik; daarna automatisch.
- Wake lock aan; bij weigering een kleine tip in het presentatorvenster.
- Vooraf laden van de volgende afbeelding/font, zodat een scène niet flitst.
- Bij herverbinden: vraag de huidige scène op en toon die, niet de eerste.
- Bij verlies: een rustig "Even geduld…" in themakleuren, geen foutstack.

### Automatisch

- `Automatisch => Ja` gebruikt per scène `TijdVertraging` en `TijdZichtbaar`.
- De presentator kan altijd ingrijpen: pauzeren, volgende, vorige, zwart.
- `Loop => Ja` gaat na de laatste terug naar de eerste; handig voor een wachtkamer.
- Een automatische reeks stopt bij een `Executie`- of `Testuitslag`-scène en wacht op de presentator, tenzij expliciet "automatisch door" is aangezet.

## Geluid

- Cues worden gegenereerd of meegeleverd; geen externe audio-URL's.
- Audio start pas na de eerste gebruikersactie (browserbeleid); de app toont "Geluid testen" in de lobby.
- Volume is apart instelbaar; mute is één klik.
- Een cue speelt nooit automatisch bij het openen van de app.
- Bij een scène met gesproken tekst: optioneel een ondertitel in `Boodschap`, zodat de betekenis niet van geluid afhangt.
- Alarm- en flitseffecten blijven onder 3 Hz en zijn uit te zetten met `prefers-reduced-motion`.

## Koppeling met andere tools

- **Test (M06):** een `Testuitslag`-scène leest de laatste ranglijst; de presentator kiest wanneer.
- **Executie (M08):** een `Executie`-scène start de ceremonie; daarna neemt M08 de bediening over en komt terug naar de show.
- **Timer (M09):** een `Timer`-scène toont de lopende timer en de presentator
  kan starten en pauzeren. De presentatortimer in het paneel komt uit dezelfde
  klok van M09.
- **Draaiboek (M14):** elke scène kan vanuit het draaiboek worden geopend; "volgende" in het draaiboek kan de show sturen.

## Veiligheid en toegankelijkheid

- **Geen flitsen boven 3 Hz.** Een waarschuwing bij een scène met snel knipperen; standaard uit.
- **Contrast:** `scherm-tekst` op `scherm-achtergrond` haalt 4,5:1; grote tekst minstens 3:1.
- **Alt-tekst** voor elk beeld; decoratieve beelden krijgen een lege alt.
- **Beweging:** `prefers-reduced-motion` schakelt overgangen en flitsen uit.
- **Tekstgrootte:** de projectorstand gebruikt een eigen, grote typografieschaal; geen vaste pixelgrootte die op 1080p te klein is.
- **Bediening:** alle knoppen met toetsenbord; focus zichtbaar; geen hover-only acties.
- **Geen geheimen op de projector:** de schermstand krijgt nooit de mol, antwoorden of spelersnamen die nog niet onthuld mogen worden.

## Randgevallen

| Situatie | Gedrag |
|----------|--------|
| Popup geblokkeerd | Uitleg + nieuwe-tab-knop + QR |
| Projectie verliest verbinding | "Opnieuw verbinden"; presentator ziet status |
| Projectie herlaadt | Vraagt de huidige scène op |
| Beeld ontbreekt | Placeholder met bestandsnaam, geen crash |
| Font ontbreekt | Fallback van het thema |
| Automatische reeks loopt af | Laatste scène blijft staan of loopt, volgens `Loop` |
| Presentator drukt per ongeluk "Zwart" | Zelfde knop of `B` herstelt |
| Twee schermen tegelijk | Alleen het scherm dat als projectie is aangemeld, toont de show; andere tabs blijven in de lobby |
| Scène met een lange tekst | Past of schaalt; geen afgekapte woorden zonder ellipsis |

## Acceptatiecriteria

- [x] Een reeks van minimaal 8 scènes is handmatig en automatisch te draaien. De testdefinitie gebruikt acht scènes en de show-tests doorlopen de hele reeks.
- [x] Het projectievenster opent, gaat fullscreen en volgt elke scène zonder merkbare vertraging. De show gaat als revisie mee in de kamerstand en de projectie toont de laatste stand.
- [x] Een popup-blokkade geeft een werkende alternatieve route. Het paneel toont uitleg, een nieuwe-tab-knop, de link en een QR-code.
- [x] De projectie herstelt na een herlaad of netwerkverlies en toont de juiste scène. De hallo van het scherm krijgt meteen de huidige momentopname, en een verbroken verbinding probeert het zelf opnieuw.
- [x] Zwart/pauze werkt met één klik en is direct op te heffen. Dezelfde knop of `B` herstelt het beeld.
- [x] Geluid start pas na een gebruikersactie en is te dempen. De plannen zijn puur data, de speler wacht op een klik en het paneel heeft een mute-knop.
- [x] Geen flits boven 3 Hz; reduced motion schakelt beweging uit. De alarmcue blijft onder de grens en de overgangen volgen `prefers-reduced-motion` en de bewegingsinstelling.
- [x] De schermstand toont nooit de mol of antwoorden. De projectie bevat alleen scènevelden en de notitie gaat nooit mee.
- [x] Een ontbrekend beeld/font geeft een nette fallback. Een kapot beeld krijgt een placeholder met de bestandsnaam.
- [x] De show werkt volledig offline met twee vensters op één laptop. BroadcastChannel doet het werk en de show heeft geen netwerk nodig.
- [x] `docs/tools/schermen.md` bevat alle sleutels en een voorbeeld. Een test controleert dat elke sleutel en elk soort op de pagina staat.

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Popup geblokkeerd | Geen projectie | Alternatieve route en duidelijke uitleg |
| Tweede scherm raakt uit sync | Verkeerd beeld op het podium | Revisie in de scèneberichten; scherm vraagt snapshot |
| Te veel animatie | Photosensitive reactie | 3 Hz-grens, reduced motion, waarschuwing |
| Geluid autoplay geblokkeerd | Stille show | Geluid testen in de lobby; visuele cue als fallback |
| Projectorresolutie onbekend | Tekst te klein | Grote typografieschaal en preview op 1280×720 |
| Presentator verdwaalt | Verkeerde scène | Huidige/volgende duidelijk, notities, sneltoetsen |

## Open beslissingen

| Vraag | Default |
|-------|---------|
| Aantal geluidsbibliotheken | Eén ingebouwde set + thema-cues |
| Automatisch na executie | Stoppen en wachten |
| Scène-notities | Alleen presentator |
| Meerdere projecties tegelijk | Nee in v1.0 |
| Vrije HTML/CSS in een scène | Nee; alleen tekst, beeld en kleur |

## Relaties

- [M08 — Executie](./08-executie.md): de ceremonie achter de `Executie`-scène.
- [M09 — Timer](./09-timer.md): de klok op het scherm.
- [M14 — Spelleider](./14-spelleider.md): het draaiboek dat de show stuurt.
- [M25 — Menselijke acceptatie](./25-menselijke-acceptatie.md): projector-, flits- en contrastcontroles.
