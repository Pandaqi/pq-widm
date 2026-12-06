# M03 · Thema's en beeldtaal

[← Pakketformaat](./02-pakketformaat.md) · [Roadmap](./index.md) · [Volgende: app en sessies →](./04-app-en-sessies.md)

> **Status:** Te doen · **Fase:** A — Fundament · **Release:** v0.1
> **Afhankelijk van:** [M01](./01-architectuur.md), [M02](./02-pakketformaat.md) · **Kan starten:** na M02

## Doel

Een themamotor waarmee dezelfde tools er als een donkere molavond, als "De Trol Ontwaakt" of als een neutrale, hoogcontrastversie uitzien — zonder dat een tool één kleur of lettertype hardcodeert. De twee bestaande themamappen worden de standaardthema's; een organisator kan ze kiezen, aanpassen en als bestand delen.

Deze milestone levert ook de optimalisatie van de bestaande themamappen: fonts subsetten, beelden comprimeren en de herkomst vastleggen. Beide thema's zijn standaard en worden meegeleverd; er is geen betaald digitaal pakket dat ze later aanvult.

## Ontwerpprincipes

1. **Projector eerst.** Een scherm moet vanaf drie meter leesbaar zijn: groot, hoog contrast, geen fijne sierlijntjes.
2. **Twee duidelijke identiteiten.** "Klassiek" is donkergroen, kinematisch en grafisch; "Trol" is aards, grunge en verweerd. Ze mogen niet als twee tinten van hetzelfde thema voelen.
3. **Printbaar.** Elk thema levert een papierpalette; een draaiboek of codekaart moet in zwart-wit leesbaar blijven.
4. **Tokens zijn de makkelijke weg, CSS is de uitweg.** Een thema bestaat uit tokens. Een gevorderde maker mag daarnaast `thema.css` toevoegen voor volledige controle. JavaScript hoort niet in een thema; gedrag hoort in pakketcode.
5. **Toegankelijk is niet optioneel.** Tekst haalt 4,5:1, grote tekst en randen 3:1. Een mooi thema dat onleesbaar is, is geen thema.
6. **Herkomst staat vast.** Elke afbeelding en elk font heeft een regel in `LICENTIES.md`; bij twijfel gebruikt de maker een OFL-fallback.

## Tokens

Alle tools gebruiken uitsluitend deze semantische tokens. De naam zegt wat het doet, niet welke kleur het is. Deze tabel is de **enige** tokenlijst; de ingebouwde thema's overschrijven alleen waarden.

| Token | Type | Default (`basis`) | Gebruik |
|-------|------|-------------------|---------|
| `achtergrond` | kleur | `#f7f4ed` | Pagina-achtergrond |
| `paneel` | kleur | `#ffffff` | Kaarten en rustige blokken |
| `paneel-2` | kleur | `#f0ece3` | Secundaire blokken |
| `veld` | kleur | `#ffffff` | Invoervelden |
| `tekst` | kleur | `#1b1b1b` | Bodytekst |
| `tekst-zwak` | kleur | `#55524c` | Secundaire tekst |
| `lijn` | kleur | `#d8d2c6` | Tabellen, scheidingen, scrollbars |
| `accent` | kleur | `#14532d` | Primaire actie |
| `accent-tekst` | kleur | `#ffffff` | Tekst op het accent |
| `succes` | kleur | `#1f7a3f` | Goed/geslaagd |
| `waarschuwing` | kleur | `#8a5a00` | Let op |
| `gevaar` | kleur | `#a12a1f` | Fout/gevaar |
| `focus` | kleur | `#0b5fff` | Focusring |
| `scherm-achtergrond` | kleur | `#0b0b0b` | Projectieachtergrond |
| `scherm-tekst` | kleur | `#ffffff` | Projectietekst |
| `font-kop` | fontstack | `system-ui, sans-serif` | Koppen |
| `font-body` | fontstack | `system-ui, sans-serif` | Lopende tekst |
| `font-cijfers` | fontstack | `system-ui, sans-serif` | Klokken en scores |
| `radius` | lengte | `0.5rem` | Standaardhoeken |
| `radius-klein` | lengte | `0.25rem` | Kleine hoeken |
| `radius-groot` | lengte | `0.75rem` | Grote hoeken |
| `schaduw` | keuze `geen`, `klein`, `midden`, `groot` | `klein` | Diepte |
| `tekstuur` | pad of `geen` | `geen` | Achtergrondtextuur |
| `tekstuur-dekking` | getal 0–1 | `0` | Dekking van de textuur |
| `tekstuur-modus` | keuze `bedekken`, `vermenigvuldigen`, `scherm`, `zacht-licht` | `bedekken` | Mengmodus |
| `logo` | pad of `geen` | `geen` | Optioneel beeldmerk |
| `papier` | kleur | `#ffffff` | Printachtergrond |
| `papier-inkt` | kleur | `#1b1b1b` | Printtekst |
| `versie` | getal | `1` | Formaatversie |
| `auteur` | tekst | leeg | Maker |
| `licentie` | tekst | leeg | Licentieregel |

Regels:

- Canonieke sleutels zijn kebab-case. De parser negeert hoofdletters en spaties.
- Een ontbrekend token erft de default uit deze tabel. Een onbekend token geeft een waarschuwing en wordt genegeerd.
- `# Thema` is verplicht; `Naam` staat als gewone sleutel onder de kop. Een kop bevat nooit een pijl, precies zoals in een pakket.
- `schaduw`, `tekstuur-modus` en `radius` zijn **tokens**, geen ruwe CSS. Een font is een naam of systeemstack, nooit een `url()`.
- Een view die `#1f5c40` of `Arial` hardcodeert, is fout. Uitzonderingen zijn data: een door de gebruiker gekozen spelerskleur en een `Kleur` in een `Scherm`-record uit een pakket. Beide gaan door dezelfde contrastfunctie en worden nooit een themawaarde.
- `thema.css` is optioneel. Het wordt na de tokens geladen en mag alles overschrijven; de editor waarschuwt dat de contrast- en fallbackgaranties dan niet meer automatisch gelden.

## De drie ingebouwde thema's

De waarden hieronder zijn **overschrijvingen** van de defaults. In deze milestone worden ze gemeten, bijgesteld en vastgelegd in `themas/<id>/thema.txt`.

### `widm` — publieke naam "Klassiek"

Gebaseerd op de bestaande WIDM-assets: donkergroen, felgroen accent, distressed display-letter, monospaced cijfers, cream papier voor print.

| Token | Startwaarde |
|-------|-------------|
| `achtergrond` | `#051f18` |
| `paneel` | `#0a2a21` |
| `paneel-2` | `#10352b` |
| `veld` | `#0d2f25` |
| `tekst` | `#f3f3f3` |
| `tekst-zwak` | `#b9c9c1` |
| `lijn` | `#1d4a3c` |
| `accent` | `#09c251` |
| `accent-tekst` | `#04140f` |
| `succes` | `#09c251` |
| `waarschuwing` | `#f2c14e` |
| `gevaar` | `#ff6b4a` |
| `focus` | `#7cffb2` |
| `font-kop` | Xband Rough |
| `font-body` | Recursive |
| `font-cijfers` | OCR-A Extended |
| `scherm-achtergrond` | `#04140f` |
| `scherm-tekst` | `#f3f3f3` |
| `radius` | `0.35rem` |
| `radius-klein` | `0.2rem` |
| `radius-groot` | `0.75rem` |
| `schaduw` | `groot` |
| `tekstuur` | `beelden/vingerafdruk.webp` |
| `tekstuur-dekking` | `0.05` |
| `tekstuur-modus` | `zacht-licht` |
| `papier` | `#f6eedc` |
| `papier-inkt` | `#1b1710` |

### `trol-ontwaakt` — publieke naam "Trol Ontwaakt"

Gebaseerd op de grunge- en plague-texturen, HVD Poster en Recursive. Aards, verweerd, met een mosgroen accent en roest als tweede accent.

| Token | Startwaarde |
|-------|-------------|
| `achtergrond` | `#12100c` |
| `paneel` | `#1d1913` |
| `paneel-2` | `#262019` |
| `veld` | `#2b241b` |
| `tekst` | `#ede3cf` |
| `tekst-zwak` | `#b9ac94` |
| `lijn` | `#3d3326` |
| `accent` | `#a3b36a` |
| `accent-tekst` | `#14120c` |
| `succes` | `#8fae5a` |
| `waarschuwing` | `#d8a657` |
| `gevaar` | `#d96c4f` |
| `focus` | `#d6e39a` |
| `font-kop` | HVD Poster |
| `font-body` | Recursive |
| `font-cijfers` | HVD Poster |
| `scherm-achtergrond` | `#0d0b08` |
| `scherm-tekst` | `#ede3cf` |
| `radius` | `0.35rem` |
| `radius-klein` | `0.2rem` |
| `radius-groot` | `0.75rem` |
| `schaduw` | `groot` |
| `tekstuur` | `beelden/plague-texture.webp` |
| `tekstuur-dekking` | `0.14` |
| `tekstuur-modus` | `zacht-licht` |
| `papier` | `#f4ecd8` |
| `papier-inkt` | `#1b1710` |

### `basis` — fallback en hoog contrast

Neutraal, licht, systeemfonts, maximale leesbaarheid. `basis` is de bron van alle defaults uit de tabel hierboven; het thema bestaat dus altijd volledig, ook als een geïmporteerd thema een token mist. Het vangt ontbrekende assets op, is de printstandaard en is de veilige keuze op een onbekende beamer.

## Thema-assets: inventarisatie en optimalisatie

De twee themamappen zijn de bron. M03 maakt ze klein en bruikbaar zonder hun uiterlijk te verliezen.

| Bestand | Rol | Actie in M03 |
|---------|-----|--------------|
| `widm-theme/xband-rough.ttf` (61 KB) | Display | Subsetten naar WOFF2; herkomst in `LICENTIES.md` |
| `widm-theme/ocr-a-extended.ttf` (55 KB) | Cijfers/mono | Subsetten naar WOFF2; herkomst in `LICENTIES.md` |
| `widm-theme/fonts/Recursive.zip` | Body | Subsetten naar Regular + Black, WOFF2, OFL-tekst meeleveren |
| `trol-ontwaakt-theme/hvd-poster-header-font.zip` (1,2 MB TTF) | Display | Subsetten naar WOFF2; anders een gelijkwaardige fallback |
| `trol-ontwaakt-theme/recursive-body-font.zip` | Body | Hergebruiken uit `widm` |
| `widm-theme/widm-bg-image.webp` (1200×675, 20 KB) | Achtergrond | Behouden; herkomst controleren |
| `widm-theme/achtergrond-algemeen.png` (2261×3390, 5,9 MB) | Printpapier | Verkleinen naar ±1600 px, WebP/JPEG |
| `trol-ontwaakt-theme/grunge-bg.png` (749×576, 900 KB) | Overlay | Naar 512 px WebP, ±60 KB, als herhaalbare overlay |
| `trol-ontwaakt-theme/plague-texture.jpg` (720×720, 176 KB) | Achtergrond | WebP q80, ±80 KB; behouden als sfeerbeeld |

**Wat standaard is:** de thema-ID, alle tokens, de tool-layouts en een werkende fallback zitten in de app. De twee thema's worden meegeleverd zoals ze in de repository staan. Als een font niet mag worden herdistribueerd, vervangt een OFL-font met dezelfde rol het; de theme-ID en de layouts blijven werken.

Er is geen apart betaald Trol-pakket dat later assets aanvult. De Trol-PDF's zijn printmateriaal; het thema staat gewoon in de app.

## Fontpijplijn

1. Unzip de bron naar `assets/bron/fonts/`.
2. Subset naar: basis Latijn, Latin-1, Nederlandse letters (incl. `ij`/`IJ`), cijfers, leestekens, `€`, `–`, `—`, `…`, `×`, `÷`, `≤`, `≥`, `√`, pijlen.
3. Converteer naar WOFF2, maximaal twee gewichten per familie.
4. Controleer de bestandsgrootte: display ≤ 60 KB, body ≤ 80 KB per gewicht, mono ≤ 40 KB.
5. Zet de `@font-face`-regels in `themas/<id>/fonts.css` met `font-display: swap`.
6. Bewaar de originele licentie in `themas/<id>/LICENTIE.txt` en de herkomst in `LICENTIES.md`.
7. Test op een machine zonder de fonts geïnstalleerd; fallback moet leesbaar zijn.

Aanbevolen hulpmiddel: `subset-font` (HarfBuzz/WASM) als dev-dependency, of `fonttools` als dat lokaal aanwezig is. De conversie is een **handmatige scriptstap**; de uitvoer wordt gecommit, zodat de build geen Python of native tooling nodig heeft.

### Fallbackset (allemaal OFL)

- Display: **Anton** of **Bungee**.
- Body: **Recursive** (al OFL).
- Mono/cijfers: **IBM Plex Mono** of **Space Mono**.

De fallback hoeft niet identiek te zijn; hij moet dezelfde rol vervullen en mag de merkidentiteit niet verwarren. In de thema-editor staat: "Dit thema gebruikt een vervangend font omdat het origineel niet meegeleverd mag worden."

## Beeldpijplijn

- Originelen blijven in `assets/bron/beelden/`, buiten de build.
- Achtergronden: lange zijde maximaal 1600 px, WebP q78–82.
- Texturen: 512×512 of 720×720, WebP q75, herhaalbaar waar mogelijk.
- Verwijder EXIF en kleurprofielen die niet nodig zijn.
- Geen SVG in thema's in v1.0: een SVG kan externe verwijzingen bevatten en is lastiger te valideren. Gebruik PNG/WebP.
- Elke afbeelding krijgt een beschrijvende bestandsnaam en een regel in `LICENTIES.md`.

## Themaformaat

Een thema is een zip met deze structuur:

```text
trol-ontwaakt.widm-thema
├─ thema.txt
├─ thema.css            # optioneel, ruwe CSS
├─ LICENTIE.txt         # aanbevolen, niet verplicht
├─ fonts/
│  ├─ HVDPoster.woff2
│  └─ Recursive-Regular.woff2
└─ beelden/
   ├─ plague-texture.webp
   └─ grunge-overlay.webp
```

`thema.txt` gebruikt dezelfde grammar als een pakket. `thema.css` is optioneel en wordt na de tokens geladen; daarmee mag een maker alles overschrijven, maar de automatische contrast- en fallbackgaranties vervallen.

```text
# Thema
Naam => Trol Ontwaakt
versie => 1
auteur => Tiamo
licentie => Eigen werk; zie LICENTIE.txt

achtergrond => #12100c
paneel => #1d1913
paneel-2 => #262019
veld => #2b241b
tekst => #ede3cf
tekst-zwak => #b9ac94
lijn => #3d3326
accent => #a3b36a
accent-tekst => #14120c
succes => #8fae5a
waarschuwing => #d8a657
gevaar => #d96c4f
focus => #d6e39a
scherm-achtergrond => #0d0b08
scherm-tekst => #ede3cf

font-kop => HVD Poster
font-body => Recursive
font-cijfers => HVD Poster
radius => 0.35rem
radius-klein => 0.2rem
radius-groot => 0.75rem
schaduw => groot

tekstuur => beelden/plague-texture.webp
tekstuur-dekking => 0.14
tekstuur-modus => zacht-licht

papier => #f4ecd8
papier-inkt => #1b1710
```

### Validatie

- Onbekende sleutel: waarschuwing, negeren.
- Ontbrekend token: de default uit de canonieke tabel, geen fout.
- Kleur: hex of bekende naam; anders fout met regelnummer.
- Fonttoken: moet verwijzen naar een font in de zip of een toegestane systeemstack; `url()` hoort niet in een token. `thema.css` mag zelf `@font-face` en `url()` gebruiken.
- `schaduw` en `tekstuur-modus`: alleen de genoemde keuzewaarden; anders fout.
- `radius`: alleen `0`, een `px`- of `rem`-waarde; geen `calc()` of `var()`.
- Tekstuur/logo: pad binnen de zip, geen absolute paden.
- Grootte: zip ≤ 8 MB, uitgepakt ≤ 12 MB, max. 20 bestanden, max. 2 MB per bestand. Deze limieten zijn voor de browser, niet als beveiligingsgrens.
- Aantal fonts: max. 4; aantal beelden: max. 6.
- `LICENTIE.txt` is aanbevolen; ontbreken geeft een waarschuwing, geen blokkade.
- `thema.css` mag ruwe CSS bevatten; de editor waarschuwt dat eigen CSS de contrastgarantie kan breken.
- Een thema zonder `# Thema`, of met een ongeldige `versie`, wordt geweigerd.

### Opslag en toepassing

- Ingebouwde thema's worden meegebouwd en als aparte chunk geladen.
- Geïmporteerde thema's staan in IndexedDB (`pqwidm:v1:thema-assets`), niet in `localStorage`.
- Fonts worden via `FontFace` uit een blob geladen; afbeeldingen via object-URL's.
- Bij wisselen worden oude object-URL's vrijgegeven.
- Een thema is **apparaatgebonden**: het staat in IndexedDB en wordt nooit onderdeel van de sessie. Een `.widm-pakket` mag een thema als bijlage meebrengen; de app toont het als aanbevolen thema en installeert het pas na bevestiging. Ontbreekt het, dan valt de app terug op `basis` met een duidelijke melding.
- Een thema mag geen JavaScript bevatten. Een pakket dat meer nodig heeft, gebruikt `code/main.js`; zo blijft een thema uitwisselbaar.
- Er is één actief thema per app/sessie. Een `Thema`-sleutel in een tool of pakket is een aanbeveling voor de hele app, geen per-tool of per-scherm override.
- Voorrang: het actieve app-thema wint altijd. Een pakket- of tool-`Thema` is alleen een voorstel bij een **nieuwe** sessie; bij een bestaande sessie verandert niets tot de gebruiker het voorstel accepteert.

## Contrast en leesbaarheid

`scripts/contrast.ts` berekent de WCAG-ratio voor elk paar:

- `tekst` op `achtergrond`, `paneel`, `paneel-2`, `veld`;
- `tekst-zwak` op dezelfde;
- `accent-tekst` op `accent`;
- `scherm-tekst` op `scherm-achtergrond`;
- `gevaar`, `waarschuwing`, `succes` op `paneel`;
- `focus` op `achtergrond`.

De build faalt als een verplicht paar onder 4,5:1 (tekst) of 3:1 (grote tekst/rand) zit. De uitzondering is decoratieve tekst, die als decoratie gemarkeerd moet zijn.

Aanvullend:

- Kleur is nooit het enige signaal: "goed" heeft ook een vinkje en tekst, "fout" een kruis en tekst.
- De projectorstand gebruikt `scherm-achtergrond`/`scherm-tekst`, niet de gewone paneelkleuren.
- Bij `prefers-reduced-motion` verdwijnen alle overgangen. `thema.css` moet die regel respecteren; de editor waarschuwt bij eigen animaties.
- Print gebruikt altijd `papier` en `papier-inkt`, ongeacht het actieve thema.

## Thema-editor en preview

- Route `#/thema` met een live preview van hub, testvraag, timer en scherm.
- Kleurkiezers per token, fontkeuze uit de meegeleverde/geïmporteerde fonts, radius en textuurdekking.
- Een contrastmeter toont elk paar met groen/oranje/rood.
- "Exporteer thema" maakt een zip met `thema.txt`, gebruikte fonts/beelden en `LICENTIE.txt`.
- "Importeer thema" opent de zip, valideert en toont een preview vóór activeren.
- "Verwijder thema" brengt de app terug naar `basis` en wist de assets.
- De editor is in v1.0 bruikbaar maar niet volledig visueel; kleurkiezers en preview zijn verplicht, een volledige visuele builder is v1.1.

## Merk en licentie

- De publieke naam van het groene thema is **"Klassiek"**, niet "WIDM". De map mag intern `widm` heten.
- Geen officieel WIDM-logo, geen tune, geen programmabeeld.
- De disclaimer staat in de thema-keuze: *"Fan-thema, niet verbonden aan AVROTROS/NPO."*
- De papiertextuur met de tekst "WIE IS DE MOL? 2025 Tiamo Pastoor" is eigen werk, maar bevat de merknaam. Voor publieke distributie: tekst verwijderen of vervangen door "PQ WIDM", tenzij de eigenaar expliciet anders beslist.
- De Trol-PDF's zijn printmateriaal en worden niet in de app meegeleverd; het ingebouwde Trol-thema bevat de kleuren, typografie en texturen uit de themamap.

## Het themaformaat

- [x] **Het `.widm-thema`-formaat.** Gebouwd in M02: de zip met `thema.txt`,
  assets en optionele `thema.css`, alle 31 tokens met defaults, validatie,
  round-trip en een Nederlandse importmelding. Zie
  [het themaformaat](/formaten/thema).
- [ ] **Themamotor, preview en activeren.** Bovenop het model uit M02: de
  tokens toepassen, fonts en beelden laden, een preview vóór activeren tonen,
  een ongeldig thema niets laten veranderen en bij een ontbrekend thema
  terugvallen op `basis`.

## Acceptatiecriteria

- [ ] De shell en de demo-tool gebruiken alleen tokens; een grep op hexkleuren en fontnamen in views levert niets op.
- [ ] De canonieke tokentabel en de defaults staan in `docs/formaten/thema.md`; het voorbeeld in dit document parseert zonder waarschuwing.
- [ ] `basis`, `widm` en `trol-ontwaakt` zijn te kiezen, blijven na reload actief en werken op 320 px en projector.
- [ ] De contrastmeting slaagt voor alle verplichte paren in alle drie thema's.
- [ ] De fonts zijn gesubset en als WOFF2 opgenomen; de totale fontlast per thema is ≤ 250 KB.
- [ ] De afbeeldingen zijn geoptimaliseerd; het Trol-thema blijft onder 800 KB aan assets.
- [ ] Een `.widm-thema` importeren, previewen, activeren, exporteren en verwijderen werkt.
- [ ] Een `.widm-thema` met `thema.css` past de eigen CSS toe na de tokens.
- [ ] Een ongeldig thema geeft een Nederlandse fout met regelnummer en verandert niets.
- [ ] Een ontbrekend thema valt terug op `basis` met uitleg.
- [ ] De single-file build bevat beide standaardthema's en werkt offline.
- [ ] `LICENTIES.md` noemt elk font en elke afbeelding met herkomst; ontbrekende licenties zijn een waarschuwing, geen blokkade.
- [ ] `docs/formaten/thema.md` beschrijft alle tokens en het zipformaat.
- [ ] Er is visueel gecontroleerd op een echte projector en een telefoon (niet alleen in de browser).

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Fontlicentie verbiedt herdistributie | Een font moet worden vervangen | OFL-fallback; de theme-ID en layouts blijven werken |
| Merkgebruik in thema's | Klacht of naamsverandering | "Klassiek", disclaimer, geen logo/tune |
| Contrast zakt door sfeer | Onleesbaar op projector | Contrastgate in CI en een projectorcheck |
| Thema-assets blazen de single-file op | Offline bestand te groot | Budgetten, subsetten, q80, alleen benodigde bestanden |
| `thema.css` breekt de layout | Onleesbare kaarten | Preview, contrastwaarschuwing, makkelijk terug naar `basis` |
| Thema-assets zijn te groot | Trage opslag | Budgetten, subsetten, q80 |

## Open beslissingen

| Vraag | Default |
|-------|---------|
| Zijn Xband, OCR-A en HVD Poster herdistribueerbaar? | Ja, zoals meegeleverd; bij twijfel een OFL-fallback |
| Blijft de "DE MOL"-afbeelding in de openbare build? | Ja, als eigen werk; anders een eigen motief |
| Mogen Trol-texturen openbaar? | Ja, ze staan in de themamap; de PDF's blijven buiten de app |
| `thema.css` toestaan? | Ja, met waarschuwing |
| Licht/donker-schakelaar apart? | Nee; het thema bepaalt de sfeer, `basis` is licht |
| Visuele thema-builder in v1.0? | Nee; kiezers + preview + export |

## Relaties

- [M04 — App en sessies](./04-app-en-sessies.md): past het thema toe in de shell.
- [M07 — Schermen](./07-schermen.md): gebruikt `scherm-*`-tokens voor projectie.
- [M15 — Pakketten](./15-pakketten.md): koppelt thema's aan pakketten.
- [M19 — Community](./19-community-en-lancering.md): licentie- en merkenbeleid.
