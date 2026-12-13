# Schermen

Je wilt tijdens de avond grote beelden op een tv of beamer zetten, terwijl jij
op je laptop de volgorde bedient. Dat regel je met de schermen-tool.

## Wanneer gebruik je dit

- **Je wilt een aftelling voor de opdracht.** Een scherm met een klok en een
  korte boodschap zet iedereen klaar.
- **Je wilt een foto of tekst groot tonen.** Eén scherm met een beeld en een
  geluid is genoeg.
- **Je wilt een reeks automatisch laten lopen.** De schermen wisselen vanzelf,
  zodat jij niets hoeft te doen.

## Zo werkt het

1. Zet in je pakket een blok `### Schermen` met daaronder je scènes.
2. Open de avond en ga naar **Lobby**.
3. Klik bij **Schermen** op **Start de show**.
4. Klik op **Projectie openen**. Er opent een tweede venster.
5. Zet dat venster op de tv of beamer en klik één keer in het venster. Het
   scherm gaat dan volledig in beeld.
6. Bedien de show met **Volgende**, **Vorige**, **Zwart** en **Pauze**.

De presentator ziet de huidige scène, de volgende scène en je eigen notitie.
Het projectievenster ziet alleen het beeld. Notities blijven dus bij jou.
Er is geen presentatortimer. De scène blijft staan tot jij op **Volgende** klikt.

## De knoppen

| Knop | Wat het doet |
|------|--------------|
| **Volgende** | Naar de volgende scène. Ook de spatiebalk werkt. |
| **Vorige** | Terug naar de vorige scène. Ook de pijl naar links werkt. |
| **Zwart** | Het beeld gaat op zwart. Dezelfde knop of `B` herstelt het. |
| **Pauze** | De automatische reeks stopt. Jij houdt de regie. |
| **Projectie openen** | Opent het tweede venster. |

De pijl naar rechts werkt ook als **Volgende**. Staat je cursor in een
tekstvak, dan doen de sneltoetsen niets. Zo bedien je nooit per ongeluk de
show terwijl je een notitie typt.

## Als het tweede venster niet opent

Sommige browsers blokkeren een nieuw venster. De app laat dan drie routes zien:

- de instelling van je browser voor pop-ups
- een knop **Open in nieuw tabblad** met dezelfde link
- de link en een QR-code voor een ander apparaat op dezelfde wifi.

Je kunt altijd verder met alleen je eigen scherm. Het kleine voorbeeld in het
presentatorpaneel blijft dan gewoon zichtbaar.

## Automatisch of met de hand

Standaard bepaal jij wanneer de volgende scène komt. Zet je `Automatisch => Ja`,
dan gaat de show vanzelf verder. Elke scène heeft een eigen `TijdZichtbaar`.
Met `Loop => Ja` begint de show na de laatste scène weer vooraan. Dat is handig
voor een wachtkamer of een scherm dat de hele avond aan staat.

Een automatische reeks stopt bij een **Testuitslag** en bij een **Executie**.
Daar wacht de show op jou. Wil je toch automatisch door, zet dan
`AutomatischDoor => Ja`.

## Geluid

Een scène mag een geluid hebben: `Spanning`, `Goed`, `Fout`, `Alarm`, `Gong` of
`Applaus`. De app maakt die geluiden zelf. Er is geen internet en geen
audiobestand nodig.

Geluid start pas nadat je één keer op het scherm hebt geklikt. Dat eist de
browser. Met **Geluid testen** in het presentatorpaneel hoor je meteen of het
werkt. Met één knop zet je al het geluid uit. Het alarm knippert nooit sneller
dan drie keer per seconde en stopt bij de instelling voor minder beweging.

## Een eigen voorbeeld

```text
### Schermen
Naam => Avondscherm
Volgorde => welkom | opdracht | uitslag
Automatisch => Nee
Loop => Nee
AutomatischDoor => Nee
TijdVertraging => 0s
TijdZichtbaar => 8s
Overgang => Zacht

#### welkom
Soort => Tekst
Boodschap => > 
  Welkom bij de avond.
Geluid => Gong

#### opdracht
Soort => Beeld
Beeld => beelden/opdracht.webp
Alt => Een groot bord met de opdracht
Geluid => Spanning

#### uitslag
Soort => Testuitslag
```

Elke scène die je in `Volgorde` noemt, speelt mee. Scènes die je niet in
`Volgorde` zet, kun je altijd met de hand openen via de scènelijst.

## Alle sleutels

Deze sleutels horen bij het blok `### Schermen`.

| Sleutel | Wat je invult | Standaard |
|---------|---------------|-----------|
| `Naam` | De naam van de show in het draaiboek | `Schermen` |
| `Volgorde` | De scènes in volgorde, gescheiden door een pijp. Zonder volgorde speelt de show de scènes in de volgorde van je bestand. | alle scènes |
| `Automatisch` | `Ja` of `Nee`. Ja: na de zichtbare tijd gaat de show verder. | `Nee` |
| `Loop` | `Ja` of `Nee`. Ja: na de laatste scène weer vooraan. | `Nee` |
| `AutomatischDoor` | `Ja` of `Nee`. Ja: ook door na een uitslag of executie. | `Nee` |
| `TijdVertraging` | Hoe lang een scène wacht voordat hij verschijnt, bijvoorbeeld `2s` | `0s` |
| `TijdZichtbaar` | Hoe lang een scène blijft staan in automatische modus | `8s` |
| `Overgang` | `Hard`, `Zacht` of `Zwart` | `Zacht` |
| `Thema` | Een aanbeveling voor het thema van de avond | thema van het pakket |

Deze sleutels horen bij elke scène (`#### naam`).

| Sleutel | Wat je invult | Standaard |
|---------|---------------|-----------|
| `Soort` | `Kleur`, `Tekst`, `Beeld`, `Timer`, `Testuitslag`, `Executie` of `Vrij` | `Tekst` |
| `Kleur` | Een achtergrondkleur, bijvoorbeeld `#1f5c40` | thema-achtergrond |
| `Boodschap` | De grote tekst op het scherm | leeg |
| `Beeld` | Een webadres of een pad naar een afbeelding die de app kan openen | leeg |
| `Alt` | Een korte beschrijving van het beeld | leeg |
| `Geluid` | `Spanning`, `Goed`, `Fout`, `Alarm`, `Gong` of `Applaus` | geen |
| `TijdVertraging` | Een afwijkende wachttijd voor deze scène | algemene waarde |
| `TijdZichtbaar` | Een afwijkende zichtbaarheid voor deze scène | algemene waarde |
| `Overgang` | Een afwijkende overgang voor deze scène | algemene waarde |
| `Notitie` | Een tekst die alleen de presentator ziet | leeg |

De notitie gaat nooit naar het projectievenster. Ook de mol en de antwoorden
komen daar nooit. Een ontbrekend beeld geeft een rustig vlak met de
bestandsnaam. De show stopt daar niet van.

## Technische details

- De presentator en het projectievenster praten via dezelfde kamer als de
  lobby. Op één laptop is dat `BroadcastChannel`, zonder netwerk. Op twee
  apparaten doet Trystero het werk.
- Het projectievenster vraagt na een herlaad meteen de huidige scène op. Het
  begint dus nooit opnieuw bij de eerste scène.
- Elke wijziging heeft een revisienummer. Een oude momentopname kan een
  nieuwe nooit overschrijven.
- De showstand staat in de sessie onder `extra.schermen`. Zo overleeft hij een
  herlaad van de presentator.
- Het scherm vraagt een wake lock aan. Weigert de browser, dan blijft de show
  werken. In het presentatorpaneel staat dan een kleine tip.
- Een afbeelding uit een `.widm-pakket` werkt via de pakketbeelden. Voor
  video, muziek en ondertitels gebruik je de tool [Media](/tools/media).
- Geluid komt uit de Web Audio API. De plannen staan in
  `src/core/schermen/geluid.ts` en zijn puur data.
- Overgangen en beweging volgen `prefers-reduced-motion` en de instelling voor
  minder beweging. Een zwart beeld is gewoon zwart, zonder animatie.
- De timer-scène en de executie-scène gebruiken dezelfde kamer als de lobby.
- Het presentatorpaneel heeft nog geen presentatortimer of eigen aftelling.

## Verder lezen

- [Samen spelen](/verbindingen)
- [Timer](/handleiding/timer)
