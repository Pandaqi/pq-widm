# Licenties en herkomst

De code is MIT. Documentatie en voorbeeldpakketten zijn CC BY-SA 4.0, tenzij een
bestand hieronder anders vermeldt. De Trol-PDF's zijn printmateriaal en horen
niet in deze repository.

## Status in één blik

**Bevestigd:**

- De code, engine en scripts zijn MIT. Zie `LICENSE`.
- De documentatie, de roadmap en de meegeleverde voorbeeldpakketten zijn
  CC BY-SA 4.0.
- De fonts van Recursive hebben een OFL 1.1-tekst in de repository.
- De texturen van Trol Ontwaakt zijn eigen werk bij dat thema.

**Nog te bevestigen door de auteur:**

- De licentie van OCR-A Extended (`themas/widm/fonts/OCRAExtended.woff2`).
- De licentie van Xband Rough (`themas/widm/fonts/XbandRough.woff2`).
- De licentie van HVD Poster (`themas/trol-ontwaakt/fonts/HVDPoster.woff2`).
- De herkomst van het motief in `themas/widm/beelden/vingerafdruk.webp`.
- Of `assets/bron/beelden/widm-papier.webp` vrij is van andermans merk.

Een bestand met een open status **hoort niet in een publieke build**. Bevestig
de licentie, vraag toestemming of vervang het bestand door een versie met een
duidelijke licentie. Draai daarna opnieuw:

```bash
bun run scripts/controleer-licenties.ts
```

Die controle kijkt of elk bestand in `themas/*/fonts/` en `themas/*/beelden/`
hier genoemd staat. Ontbreekt er een bestand, dan stopt de controle met een
fout. De controle zegt niets over de inhoud van een licentie. De auteur moet
die per bestand bevestigen.

## Code en documentatie

| Onderdeel | Licentie | Herkomst |
|-----------|----------|----------|
| Engine, core en scripts | MIT | Eigen werk. Zie `LICENSE` |
| Documentatie en roadmap | CC BY-SA 4.0 | Eigen werk |
| Ingebouwde voorbeeldpakketten | CC BY-SA 4.0 | Eigen werk, tenzij anders vermeld |
| Ingebouwde thema's: code | MIT | Eigen werk |

## Fonts

De originele fontbestanden staan in `assets/bron/fonts/` (uitgepakt) en in de
zips in `widm-theme/` en `trol-ontwaakt-theme/`. De thema's bevatten subsets in
WOFF2 die met `bun run thema:assets` uit die originelen worden gemaakt. Een
subset is een bewerkte versie van het origineel.

| Font en bestand | Bron | Licentie/certificaat | Status en actie |
|-----------------|------|----------------------|-----------------|
| Recursive (`themas/widm/fonts/Recursive-Regular.woff2`, `themas/widm/fonts/Recursive-Black.woff2`, `themas/trol-ontwaakt/fonts/Recursive-Regular.woff2`), licentieteksten in `themas/widm/fonts/OFL-Recursive.txt` en `themas/trol-ontwaakt/fonts/OFL-Recursive.txt` | Google Fonts. Bestanden: `widm-theme/fonts/Recursive.zip` en `trol-ontwaakt-theme/recursive-body-font.zip` | SIL Open Font License 1.1. `OFL.txt` zit in de zip en als `fonts/OFL-Recursive.txt` in beide thema's | **Bevestigd.** Vrij te gebruiken en te herdistribueren |
| OCR-A Extended (`themas/widm/fonts/OCRAExtended.woff2`) | freefontdownload.org. Bestand: `widm-theme/fonts/ocr-a-extended_freefontdownload_org.zip` | Geen licentietekst in de zip | **Open.** Actie: licentie verifiëren of het font vervangen door een OFL-font. Tot dan niet in een publieke build |
| Xband Rough (`themas/widm/fonts/XbandRough.woff2`) | freefontdownload.org. Bestand: `widm-theme/fonts/xband-rough_freefontdownload_org.zip` | Geen licentietekst in de zip | **Open.** Actie: licentie verifiëren of het font vervangen door een OFL-font. Tot dan niet in een publieke build |
| HVD Poster (`themas/trol-ontwaakt/fonts/HVDPoster.woff2`) | 1001fonts.com. Bestand: `trol-ontwaakt-theme/hvd-poster-header-font.zip` | `Readme.txt` in de zip. De voorwaarden zijn niet meegeleverd | **Open.** Actie: voorwaarden opvragen bij de maker en bewaren. Dit is het vaste identity-font van Trol Ontwaakt en wordt niet vervangen. De subset is 328 kB, boven het displaybudget. Tot bevestiging niet in een publieke build |

De WOFF2-subsets staan per thema in `themas/<id>/fonts/`. Ze zijn gesubset naar
de Nederlandse tekenset en hebben `font-display: swap`.

## Beeld en textuur

De originelen staan in `widm-theme/` en `trol-ontwaakt-theme/`. De verkleinde
versies staan in de thema's. Grote originelen en overlays die niet in de build
horen, staan in `assets/bron/beelden/`.

| Bestand | Herkomst | Rol | Status en actie |
|---------|----------|-----|-----------------|
| `themas/widm/beelden/vingerafdruk.webp` | `widm-theme/widm-bg-image.webp` | Textuur van Klassiek | **Open.** Eigen werk, maar bevat het motief "DE MOL". Actie: de herkomst van het motief vastleggen of de textuur vervangen. Tot dan niet in een publieke build |
| `themas/trol-ontwaakt/beelden/plague-texture.webp` | `trol-ontwaakt-theme/plague-texture.jpg` | Textuur van Trol Ontwaakt | **Bevestigd.** Eigen werk bij "De Trol Ontwaakt" |
| `assets/bron/beelden/widm-papier.webp` | `widm-theme/achtergrond-algemeen.png` | Printpapier, buiten de build | **Open.** Eigen werk, maar bevat de merknaam. Actie: aanpassen voor publieke distributie of buiten de release houden |
| `assets/bron/beelden/grunge-overlay.webp` | `trol-ontwaakt-theme/grunge-bg.png` | Herhaalbare overlay, buiten de build | **Bevestigd.** Eigen werk bij "De Trol Ontwaakt" |
| `widm-theme/achtergrond-algemeen.png` | Bestaande projectmap | Origineel printpapier | **Open.** Actie: herkomst vastleggen of vervangen. Blijft buiten de build |
| `widm-theme/widm-bg-image.webp` | Bestaande projectmap | Origineel vingerafdruk | **Open.** Eigen werk. Actie: het motief "DE MOL" controleren, net als bij de verkleinde versie |
| `trol-ontwaakt-theme/grunge-bg.png` | Bestaande projectmap | Origineel overlay | **Bevestigd.** Eigen werk |
| `trol-ontwaakt-theme/plague-texture.jpg` | Bestaande projectmap | Origineel textuur | **Bevestigd.** Eigen werk |

## Trol-PDF's

De PDF's van "De Trol Ontwaakt" zijn geen software en worden niet in deze
repository opgenomen. Het thema `trol-ontwaakt` bevat alleen kleuren,
typografie en texturen. Zie [M00](./docs/roadmap/00-fundament.md#de-trol-ontwaakt).

## Derden

- Bun, TypeScript, Svelte en VitePress vallen onder hun eigen licenties. Ze
  worden via `bun install` als developmentdependency gebruikt. Svelte wordt
  gecompileerd en heeft geen runtime-CDN nodig.
- VitePress is alleen voor de documentsite. De app zelf heeft geen
  runtime-dependencies behalve `qrcode` en `trystero`, die onder hun eigen
  licentie vallen.
- De zip-lezer in `src/core/widmpakket.ts` is eigen code. Hij gebruikt
  `DecompressionStream` uit de browser en leest een `.widm-pakket` lokaal. Er
  gaan geen bestanden naar een server.
- Er zijn geen analytics-, cloud- of betaalde diensten in de core.
