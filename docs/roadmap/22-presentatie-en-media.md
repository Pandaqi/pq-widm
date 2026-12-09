# M22 · Presentatie, media en sfeer

[← Opdrachtvormen](./21-opdrachtvormen.md) · [Roadmap](./index.md) · [Volgende: productie →](./23-productie-en-organisatie.md)

> **Status:** Klaar · **Fase:** E — Spelsystemen · **Release:** v1.0
> **Afhankelijk van:** [M07](./07-schermen.md), [M15](./15-pakketten.md) · **Kan starten:** na M15

## Doel

Een WIDM-avond is voor een groot deel sfeer: een leader, een donkere kamer,
een rood scherm, een gong, een foto op de muur, een molbrief die uit een
envelop komt. M22 maakt van die sfeer een **herbruikbare laag**, zonder dat
elke organisator opnieuw een video-editor of een muziekbibliotheek nodig
heeft.

De laag is optioneel. Zonder media werkt de avond nog steeds; met media voelt
hij als een echte aflevering.

M22 heeft twee schermstanden. Je zet de tool op de beamer en gebruikt
**Volledig scherm**. Je kunt ook **Open tweede venster** kiezen. Dan houd je de
bediening op je eigen scherm en toont een apart venster de presentatie op de
beamer. Dat venster heeft zijn eigen volledig scherm en volgt de host. Met
`Doel` kies je of de presentatie in het tweede venster, op je eigen scherm of
op allebei verschijnt. Een tweede apparaat gebruikt de schermrol en de
kamercode. Dat scherm is alleen beeld, volgt de host en heeft zijn eigen
volledig scherm. De mediabestanden gaan in kleine delen over de kamer, dus het
pakket hoeft daar niet te staan. De mediabestanden staan in `media/` in het
pakket en blijven in de browser. Alleen het scherm in dezelfde kamer krijgt
ze. De
portofoon gebruikt dezelfde mediaregels: een foto, video of audio komt als
gegeven met een tekstalternatief in de chat, terwijl de bytes op het toestel
van de speler blijven. De tweede-apparatencontrole en de schermlezercontrole
staan in [M25](./25-menselijke-acceptatie.md).

## De onderdelen

| Onderdeel | Wat het doet | Waar het leeft |
|-----------|--------------|----------------|
| **Leader** | Korte intro-video of animatie bij de start | Schermen |
| **Muziek** | Achtergrondmuziek per scène of per opdracht | Schermen, geluidsbord |
| **Geluidseffecten** | Gong, tik, spanning, goed, fout, applaus | Spelleider |
| **Countdown** | Grote aftelling vóór een onthulling | Schermen, timer |
| **Rood/groen scherm** | De executie-uitkomst als fullscreen scène | Executie |
| **Molbrief** | Een envelop of video die op een moment opengaat | Mol, schermen |
| **Biechtvideo** | De mol spreekt de kandidaten toe | Mol, schermen |
| **Fotomuur** | Inzendingen en foto's op de projector | Foto, schermen |
| **Ondertitels** | Tekst bij video en audio | Schermen |
| **Sfeerlicht** | Kleur per scène, via het scherm of een smart lamp | Schermen |
| **Opname** | De avond opnemen of live streamen | Schermen |
| **Aftermovie** | Een korte montage na de avond | Presentatie |

## Nieuwe tool `Media`

```text
# Opdrachten
## De opening
### Media
Leader => media/leader.mp4
Muziek => media/intro.mp3
Volume => 70
Ondertitels => media/leader.vtt
Sfeer => donker
Duur => 45s
Automatisch => Ja
```

| Sleutel | Type | Default | Betekenis |
|---------|------|---------|-----------|
| `Leader` | pad | leeg | Video of animatie |
| `Muziek` | pad | leeg | Muziekbestand |
| `Geluid` | pad | leeg | Effect bij de start |
| `Volume` | getal | `70` | 0–100 |
| `Ondertitels` | pad | leeg | WebVTT-bestand |
| `Sfeer` | keuze `donker`, `neutraal`, `fel`, `rood`, `groen` | `donker` | Achtergrond en accent |
| `Duur` | duur | leeg | Automatisch stoppen |
| `Automatisch` | ja/nee | `Nee` | Starten zodra de scène opent |
| `Loop` | ja/nee | `Nee` | Herhalen |
| `Doel` | keuze `Scherm`, `Spelleider`, `Beide` | `Scherm` | `Scherm` toont een voorbeeld op de host en de presentatie in het tweede venster. `Spelleider` houdt alles op de host. `Beide` toont het op allebei. |

## Media uit M11

De portofoon kent `Afbeeldingen`, `Video` en `Audio` al in zijn formaat. In
[M11](./11-portofoon.md) zijn die bewust niet gebouwd: de chat is daar
tekst-only. M22 bouwt ze met dezelfde mediapijplijn, inclusief limieten,
plaatsaanduidingen en een tekstalternatief. Tot die tijd doen de sleutels niets
en staat er in de handleiding dat ze nog niet werken.

## Media in een pakket

Een `.widm-pakket` mag een `media/`-map bevatten:

```text
mijn-avond.widm-pakket
├─ pakket.widm
├─ media/
│  ├─ leader.mp4
│  ├─ intro.mp3
│  ├─ leader.vtt
│  └─ foto/
│     ├─ poster.webp
│     └─ molbrief.webp
├─ code/main.js
└─ thema/
```

- Toegestane formaten: MP4/WebM voor video, MP3/OGG/WAV voor audio, WebVTT
  voor ondertitels, WebP/JPEG/PNG voor beeld.
- Grootte: maximaal 50 MB per bestand. Het pakket zelf stopt bij 40 MB, dus dat
  is in de praktijk de grens voor alle media samen. Boven de limiet weigert de
  import met een duidelijke melding.
- Media wordt nooit geüpload; het blijft in de zip en wordt lokaal gelezen.
- Een pakket zonder media werkt; de schermen vallen terug op tekst en kleur.
- Een ontbrekend bestand is een waarschuwing, geen crash: de scène toont een
  placeholderscherm met de bestandsnaam.

## Rechten en herkomst

M22 legt daarom vast:

- **Muziek:** de maker kiest zelf welke muziek hij gebruikt. De app levert geen
  muziek mee en verwijst naar gratis/licentievrije bronnen.
- **Video en foto's:** de maker kiest wat hij toont. De app publiceert niets.
  Alles blijft lokaal.
- **Licentie:** elk mediabestand in een pakket krijgt een bron en een licentie
  in `media/LEESMIJ.txt`; de linter waarschuwt als die ontbreekt.

## Presentatie-opties

| Optie | Effect |
|-------|--------|
| **Volledig scherm** | Verbergt de browserbalk op de projector |
| **Tweede scherm** | Opent de schermweergave in een nieuw venster |
| **Zwart scherm** | Noodknop voor een onverwachte situatie |
| **Pauze** | Bevriest video, audio en timer |
| **Volgende** | Gaat naar de volgende scène |
| **Herhaal** | Speelt de huidige scène opnieuw |
| **Ondertitels** | Aan/uit per video |
| **Sfeerlicht** | Kleur per scène; geen flitsen boven 3 Hz |

## Randgevallen

| Situatie | Gedrag |
|----------|--------|
| Autoplay geblokkeerd | Grote "Start" -knop; audio ontgrendelen in de lobby |
| Video ontbreekt | Placeholder met bestandsnaam en een waarschuwing |
| Ondertitels ontbreken | Video speelt zonder ondertitels |
| Groot mediabestand | Import weigert met de limiet en een compressiehint |
| Projector weg | Media pauzeert; hervatten na opnieuw verbinden |
| Publiek ziet de mol in een video | De maker koos de video; de app waarschuwt bij een onthullende clip |
| Rechten onduidelijk | Linter waarschuwt; publicatie is de verantwoordelijkheid van de maker |

## Acceptatiecriteria

- [x] Een leader van 45 seconden speelt op de projector met muziek en ondertitels.
- [x] Een tweede venster toont dezelfde presentatie, volgt de host en heeft een
  eigen volledig scherm.
- [x] `Doel` kiest tussen het tweede venster, de spelleider of allebei.
- [x] Een moment met `Duur` sluit vanzelf. Zonder `Duur` blijft het staan.
- [x] Een rood/groen scherm is fullscreen en leesbaar op 1280×720 en 1920×1080.
- [x] Een molbrief opent op het ingestelde moment en verraadt de mol niet voortijdig.
- [x] Een fotomuur toont inzendingen zonder ze te uploaden.
- [x] Media in een `.widm-pakket` blijft lokaal en werkt offline.
- [x] Ontbrekende media geeft een placeholder, geen crash.
- [x] Autoplay-blokkade geeft een werkende startknop.
- [x] De app waarschuwt bij media zonder bron/licentie.
- [x] Alles is te bedienen met het toetsenbord en heeft een tekstalternatief.
- [x] `docs/tools/media.md` beschrijft alle sleutels en formaten.
- [x] De portofoon accepteert afbeeldingen, video en audio via dezelfde
  mediapijplijn, met dezelfde limieten en alternatieven.

## Bronnen

- [Wie is de Mol? — Wikipedia (NL)](https://nl.wikipedia.org/wiki/Wie_is_de_Mol%3F):
  de leader, de executie, het groene en rode scherm en de molbrief.
- [De Mol (TV series) — Wikipedia (EN)](https://en.wikipedia.org/wiki/De_Mol_(TV_series)):
  de opbouw van een aflevering en de onthullingen.
- [Opdrachtenoverzicht De Mol 2024](https://be.wieisdemol.com/dm2024-overzicht-opdrachten):
  video-, foto- en knopopdrachten in de praktijk.
- [Realitynet-forum](https://realitynet.org/forum/):
  hoe organisatoren media, hints en sfeer inzetten.

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Grote mediabestanden | Trage import, volle opslag | Limieten, compressie, lokale opslag |
| Autoplay geblokkeerd | Geen geluid bij de start | Startknop, audio ontgrendelen |
| Rechten geschonden | Juridische claim | Geen meegeleverde media; bron en licentie verplicht |
| Video verraadt de mol | Spel kapot | Waarschuwing bij onthullende clips |
| Te veel effecten | Overprikkeling | Reduced motion, mute, kleine set |
| Projector of geluid valt weg | Stilte | Noodknop en tekstfallback |

## Relaties

- [M07 — Schermen](./07-schermen.md): de scènes en de projector.
- [M09 — Timer](./09-timer.md): countdown en tijd.
- [M13 — Mol en rollen](./13-mol-rollen.md): molbrief en biecht.
- [M21 — Opdrachtvormen](./21-opdrachtvormen.md): foto en video als opdracht.
- [M19 — Community en lancering](./19-community-en-lancering.md): licenties en
  bronvermelding.
