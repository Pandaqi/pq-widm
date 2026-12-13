# Een thema

Een thema bepaalt hoe de app eruitziet: de kleuren, de letters, de hoeken en de
achtergrond. Je kiest er één en hoeft verder niets in te stellen. Deze pagina is
voor als je een thema wilt maken, aanpassen of met iemand wilt delen.

## Zo kies je een thema

1. [Open de app](https://widm.pandaqi.com).
2. Ga naar **Thema**.
3. Kies **Basis**, **Klassiek** of **Trol Ontwaakt**. In de minimale versie van de app is er één thema: **Klassiek**.

De app gebruikt je keuze meteen. Je keuze blijft op dit apparaat bewaard, ook
na een herlading. Op een andere computer of telefoon kies je opnieuw.

## Zo open je een thema van iemand anders

1. Ga naar **Thema**.
2. Kies **Thema importeren** en open het bestand.
3. Bekijk het voorbeeld. Er verandert nog niets.
4. Kies **Activeer dit thema**.

Klopt er iets niet, dan zegt de app in gewone zinnen wat er mis is, met het
regelnummer erbij. Een ongeldig thema verandert niets aan de app.

## Wat zit er in een thema

```text
trol-ontwaakt.widm-thema
├─ thema.txt             # verplicht: de kleuren en instellingen
├─ thema.css             # optioneel: eigen CSS
├─ LICENTIE.txt          # aanbevolen: de herkomst van fonts en beelden
├─ fonts/
│  ├─ HVDPoster.woff2
│  └─ Recursive-Regular.woff2
└─ beelden/
   └─ plague-texture.webp
```

De extensie is `.widm-thema`. De oude naam `.widmthema` werkt ook bij het
importeren.

## `thema.txt`

Het bestand begint met `# Thema`. Daarna staat elke instelling op een eigen
regel als `Sleutel => Waarde`. Koppen bevatten nooit een pijl.

```text
# Thema
Naam => Trol Ontwaakt
versie => 1
auteur => Tiamo
licentie => Eigen werk; zie LICENTIE.txt

achtergrond => #12100c
paneel => #1d1913
tekst => #ede3cf
accent => #a3b36a
font-kop => HVD Poster
font-body => Recursive
radius => 0.35rem
schaduw => groot
tekstuur => beelden/plague-texture.webp
tekstuur-dekking => 0.14
tekstuur-modus => zacht-licht
papier => #f4ecd8
papier-inkt => #1b1710
```

Je hoeft niet alle waarden in te vullen. Wat je weglaat, krijgt de standaard
uit de tabel hieronder. Een onbekende sleutel is een waarschuwing en wordt
bewaard, zodat een nieuwer thema niet stukgaat.

## De waarden

| Sleutel | Type | Standaard | Waarvoor |
|---------|------|-----------|----------|
| `achtergrond` | kleur | `#f7f4ed` | De pagina |
| `paneel` | kleur | `#ffffff` | Kaarten en rustige blokken |
| `paneel-2` | kleur | `#f0ece3` | Secundaire blokken |
| `veld` | kleur | `#ffffff` | Invoervelden |
| `tekst` | kleur | `#1b1b1b` | Gewone tekst |
| `tekst-zwak` | kleur | `#55524c` | Bijschriften en uitleg |
| `lijn` | kleur | `#d8d2c6` | Tabellen en scheidingen |
| `accent` | kleur | `#14532d` | De belangrijkste knop |
| `accent-tekst` | kleur | `#ffffff` | Tekst op het accent |
| `succes` | kleur | `#1f7a3f` | Iets is gelukt |
| `waarschuwing` | kleur | `#8a5a00` | Let op |
| `gevaar` | kleur | `#a12a1f` | Iets gaat mis |
| `focus` | kleur | `#0b5fff` | De rand om een actief element |
| `scherm-achtergrond` | kleur | `#0b0b0b` | De projector |
| `scherm-tekst` | kleur | `#ffffff` | Tekst op de projector |
| `font-kop` | font | `system-ui, sans-serif` | Koppen |
| `font-body` | font | `system-ui, sans-serif` | Lopende tekst |
| `font-cijfers` | font | `system-ui, sans-serif` | Klokken en scores |
| `radius` | maat | `0.5rem` | Standaardhoeken |
| `radius-klein` | maat | `0.25rem` | Kleine hoeken |
| `radius-groot` | maat | `0.75rem` | Grote hoeken |
| `schaduw` | keuze | `klein` | `geen`, `klein`, `midden` of `groot` |
| `tekstuur` | pad | `geen` | Een afbeelding uit de zip |
| `tekstuur-dekking` | getal | `0` | Dekking van 0 tot 1 |
| `tekstuur-modus` | keuze | `bedekken` | `bedekken`, `vermenigvuldigen`, `scherm` of `zacht-licht` |
| `logo` | pad | `geen` | Een beeldmerk uit de zip |
| `papier` | kleur | `#ffffff` | De printachtergrond |
| `papier-inkt` | kleur | `#1b1b1b` | Printtekst |
| `versie` | getal | `1` | De formaatversie |
| `auteur` | tekst | leeg | De maker |
| `licentie` | tekst | leeg | De licentieregel |

De namen zijn hoofdletterongevoelig en spaties en streepjes tellen niet mee.
`TekstuurDekking` en `tekstuur-dekking` zijn dus hetzelfde.

## Hoe de app een thema toepast

De app vertaalt elk token naar één CSS-variabele, bijvoorbeeld `accent` naar
`--thema-accent`. Alle schermen gebruiken alleen die variabelen. Daardoor kan
geen enkele tool een eigen kleur of lettertype hebben.

- **Fonts** komen uit de zip en worden als `FontFace` geladen. Een font dat
  ontbreekt valt terug op de systeemstack; de app waarschuwt daarover.
- **De textuur** wordt een losse laag achter de inhoud, met de dekking en
  mengmodus uit het thema.
- **`thema.css`** wordt na de tokens geladen en mag alles overschrijven. Dat
  gebeurt pas als je het thema activeert; in het voorbeeld zie je alleen de
  tokens. De app waarschuwt dat de contrastgarantie dan niet meer geldt.
- **Print** gebruikt altijd `papier` en `papier-inkt`, ongeacht het thema.
- **De projector** gebruikt `scherm-achtergrond` en `scherm-tekst`.

## Contrast

De app meet elk verplicht paar: tekst op de vier achtergronden, zwakke tekst op
diezelfde vier, tekst op het accent, tekst op het projectiescherm, de drie
signaalkleuren op het paneel en de focusring. Tekst moet 4,5:1 halen, grote
tekst en randen 3:1.

In de thema-editor zie je elk paar met zijn verhouding. Zakt een paar onder de
grens, dan kleurt de regel rood en stopt de build van de app. Een thema dat
mooi maar onleesbaar is, komt er dus niet door.

## Waar een thema bewaard blijft

- De drie ingebouwde thema's zitten in de app zelf. Ze werken offline en in de
  single-file versie.
- Een geïmporteerd of aangepast thema staat in IndexedDB op dit apparaat, met
  zijn fonts en beelden. Het gaat nooit mee met een sessie of een pakket.
- Een thema is van jouw apparaat. Wil je het ergens anders gebruiken, dan
  exporteer je het en importeer je het daar.
- Ontbreekt een bewaard thema, dan valt de app terug op **Basis** en zegt wat
  er gebeurd is.
- Kan een apparaat geen thema's bewaren, dan werkt het gekozen thema tot je de
  pagina sluit.

## Wat de app controleert

- Een kleur is een hexkleur (`#1f5c40`, `#abc`) of een bekende kleurnaam.
- Een font is een naam of een systeemstack. `url()` en `@font-face` horen in
  `thema.css`, niet in een token.
- Een maat is `0`, een aantal `px` of een aantal `rem`. Geen `calc()` of
  `var()`.
- `schaduw` en `tekstuur-modus` gebruiken alleen de genoemde keuzes.
- Een pad voor `tekstuur` of `logo` wijst naar een bestand in de zip, zonder
  `..` en zonder beginnende `/`.
- Een ontbrekend token is geen fout; het krijgt de standaard.
- Een onbekende sleutel is een waarschuwing en blijft bewaard.
- Een thema zonder `# Thema`, zonder `Naam` of met een ongeldige `versie`
  wordt geweigerd.
- Een zip is maximaal 8 MB, heeft maximaal 20 bestanden en elk bestand is
  maximaal 2 MB. Er zijn maximaal vier fonts en zes beelden.
- `LICENTIE.txt` is aanbevolen. Ontbreekt hij, dan waarschuwt de app; het is
  geen blokkade.

## `thema.css`

Een thema mag een `thema.css` bevatten. Die CSS wordt na de tokens geladen en
mag alles overschrijven. De app waarschuwt dan dat de automatische
contrastgarantie niet meer geldt. Gebruik haar alleen als je weet wat je doet.

## Voor ontwikkelaars

- **Model en parser:** `src/core/formaten/thema.ts` (`parseThema()`,
  `serialiseerThema()`, `leesWidmThema()`, `schrijfWidmThema()`).
- **Motor:** `src/core/thema/motor.ts` zet tokens op het document, laadt fonts
  als `FontFace` uit een blob, hangt de textuurlaag neer en ruimt alles op bij
  een wissel.
- **Tokens naar CSS:** `src/core/thema/css.ts`. `THEMA_TOKEN_DEFINITIES` is de
  enige bron voor namen, typen en standaardwaarden.
- **Contrast:** `src/core/thema/contrast.ts` met de veertien verplichte paren.
  `scripts/contrast.ts` toont ze; `scripts/build.ts` stopt bij een fout.
- **Opslag:** `src/core/thema/opslag.ts`, database `pqwidm:v1`, store
  `thema-assets`, actief thema in `pqwidm:v1:actief-thema`.
- **Themamappen:** `themas/<id>/` is de bron. `bun run thema:genereer` schrijft
  `src/core/thema/standaard.ts`; `bun run thema:controleer` faalt als dat
  bestand verouderd is.
- **Assets:** `bun run thema:assets` subset de fonts uit `assets/bron/fonts/`
  en maakt de WebP-beelden. De uitvoer wordt gecommit; de build heeft geen
  Python of netwerk nodig.
- **Budgetten:** display ≤ 60 kB, body ≤ 80 kB per gewicht, mono ≤ 40 kB,
  samen ≤ 250 kB per thema. Eén uitzondering: HVD Poster in Trol Ontwaakt is
  328 kB. Dat is het vaste identity-font van dat thema; het budget is daarvoor
  bewust losgelaten in plaats van het font te vervangen.
- **Tests:** `tests/thema-motor.test.ts` en `tests/formaten-thema.test.ts`.
