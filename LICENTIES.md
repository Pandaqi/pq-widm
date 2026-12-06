# Licenties en herkomst

De code is MIT. Documentatie en voorbeeldpakketten zijn CC BY-SA 4.0, tenzij een
bestand hieronder anders vermeldt. De Trol-PDF's zijn printmateriaal en horen
niet in deze repository.

## Code en documentatie

| Onderdeel | Licentie | Herkomst |
|-----------|----------|----------|
| Engine, core en scripts | MIT | Eigen werk; zie `LICENSE` |
| Documentatie en roadmap | CC BY-SA 4.0 | Eigen werk |
| Ingebouwde voorbeeldpakketten | CC BY-SA 4.0 | Eigen werk, tenzij anders vermeld |
| Ingebouwde thema's: code | MIT | Eigen werk |

## Fonts

De originele fontbestanden staan in `assets/bron/fonts/` (uitgepakt) en in de
zips in `widm-theme/` en `trol-ontwaakt-theme/`. De thema's bevatten subsets in
WOFF2 die met `bun run thema:assets` uit die originelen worden gemaakt. Een
subset is een bewerkte versie van het origineel.

Bestanden met een open status hieronder worden **niet gepubliceerd** voordat de
licentie is bevestigd; die controle staat als releasegate in M18/M19.

| Font | Bron | Licentie/certificaat | Status |
|------|------|----------------------|--------|
| Recursive (Regular, Black) | Google Fonts; `widm-theme/fonts/Recursive.zip` en `trol-ontwaakt-theme/recursive-body-font.zip` | SIL Open Font License 1.1; `OFL.txt` zit in de zip en als `fonts/OFL-Recursive.txt` in beide thema's | Vrij te gebruiken en te herdistribueren |
| OCR-A Extended | freefontdownload.org; `widm-theme/fonts/ocr-a-extended_freefontdownload_org.zip` | Geen licentietekst in de zip | **Vóór publieke release verifiëren of vervangen door een OFL-font** |
| Xband Rough | freefontdownload.org; `widm-theme/fonts/xband-rough_freefontdownload_org.zip` | Geen licentietekst in de zip | **Vóór publieke release verifiëren of vervangen door een OFL-font** |
| HVD Poster | 1001fonts.com; `trol-ontwaakt-theme/hvd-poster-header-font.zip` | `Readme.txt` in de zip; voorwaarden niet meegeleverd | **Vóór publieke release verifiëren.** Dit is het vaste identity-font van Trol Ontwaakt; het wordt niet vervangen. De subset is 328 kB, boven het displaybudget |

De WOFF2-subsets staan per thema in `themas/<id>/fonts/`. Ze zijn gesubset naar
de Nederlandse tekenset en hebben `font-display: swap`.

## Beeld en textuur

De originelen staan in `widm-theme/` en `trol-ontwaakt-theme/`; de verkleinde
versies staan in de thema's. Grote originelen en overlays die niet in de build
horen, staan in `assets/bron/beelden/`.

| Bestand | Herkomst | Rol | Status |
|---------|----------|-----|--------|
| `themas/widm/beelden/vingerafdruk.webp` | `widm-theme/widm-bg-image.webp` | Textuur van Klassiek | Eigen werk; bevat het motief "DE MOL". Herkomst vastleggen vóór publieke release |
| `themas/trol-ontwaakt/beelden/plague-texture.webp` | `trol-ontwaakt-theme/plague-texture.jpg` | Textuur van Trol Ontwaakt | Eigen werk bij "De Trol Ontwaakt" |
| `assets/bron/beelden/widm-papier.webp` | `widm-theme/achtergrond-algemeen.png` | Printpapier, buiten de build | Eigen werk; bevat de merknaam. Voor publieke distributie aanpassen |
| `assets/bron/beelden/grunge-overlay.webp` | `trol-ontwaakt-theme/grunge-bg.png` | Herhaalbare overlay, buiten de build | Eigen werk bij "De Trol Ontwaakt" |
| `widm-theme/achtergrond-algemeen.png` | Bestaande projectmap | Origineel printpapier | Herkomst vastleggen of vervangen vóór publieke release |
| `widm-theme/widm-bg-image.webp` | Bestaande projectmap | Origineel vingerafdruk | Eigen werk |
| `trol-ontwaakt-theme/grunge-bg.png` | Bestaande projectmap | Origineel overlay | Eigen werk |
| `trol-ontwaakt-theme/plague-texture.jpg` | Bestaande projectmap | Origineel textuur | Eigen werk |

## Trol-PDF's

De PDF's van "De Trol Ontwaakt" zijn geen software en worden niet in deze
repository opgenomen. Het thema `trol-ontwaakt` bevat alleen kleuren,
typografie en texturen. Zie [M00](./docs/roadmap/00-fundament.md#de-trol-ontwaakt).

## Derden

- Bun, TypeScript, Svelte en VitePress vallen onder hun eigen licenties; ze
  worden via `bun install` als developmentdependency gebruikt. Svelte wordt
  gecompileerd en heeft geen runtime-CDN nodig.
- VitePress is alleen voor de documentsite. De app zelf heeft geen
  runtime-dependencies.
- De zip-lezer in `src/core/widmpakket.ts` is eigen code. Hij gebruikt
  `DecompressionStream` uit de browser en leest een `.widm-pakket` lokaal; er
  gaan geen bestanden naar een server.
- Er zijn geen analytics-, cloud- of betaalde diensten in de core.
