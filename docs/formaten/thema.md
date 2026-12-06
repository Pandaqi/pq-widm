# Een thema

Een thema bepaalt hoe de app eruitziet: de kleuren, de letters, de hoeken en de
achtergrond. Je kiest een thema en hoeft verder niets in te stellen. Deze pagina
is voor als je een thema wilt maken, aanpassen of met iemand wilt delen.

Een thema is een zip met daarin één leesbaar tekstbestand, `thema.txt`. Je kunt
dat bestand in elke teksteditor openen. De app leest het, controleert het en
zegt in gewone zinnen wat er niet klopt.

## Zo open je een thema

1. Open de app.
2. Sleep het bestand op de hub, of kies **Importeren**.
3. De app leest het thema en toont de naam en het aantal waarden.

De app controleert het bestand en meldt een fout met regelnummer. Een
geïmporteerd thema activeren komt in M03, samen met de themamotor. Tot die tijd
blijft de app bij het ingebouwde uiterlijk.

## Wat zit er in een thema

```text
trol-ontwaakt.widm-thema
├─ thema.txt             # verplicht: de kleuren en instellingen
├─ thema.css             # optioneel: eigen CSS
├─ LICENTIE.txt          # aanbevolen: de herkomst van fonts en beelden
├─ fonts/
│  ├─ HVDPoster.woff2
│  └─ Recursive.woff2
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

- **Model en parser:** `src/core/formaten/thema.ts`.
- **Lees- en schrijffuncties:** `parseThema()`, `serialiseerThema()`,
  `leesWidmThema()` en `schrijfWidmThema()`.
- **Tokens:** `THEMA_TOKEN_DEFINITIES` en `THEMA_DEFAULTS` zijn de enige bron
  voor de naam, het type en de standaardwaarde.
- **Zip:** dezelfde lezer als een `.widm-pakket`, via `leesZipBestanden()`.
- **Tests:** `tests/formaten-thema.test.ts`.
- **Volgende stap:** M03 past de tokens toe, laadt fonts en beelden en toont
  een preview vóór activeren.
