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

De fontbestanden staan als bronmateriaal in `widm-theme/` en
`trol-ontwaakt-theme/`. Ze zijn nog niet naar de publieke build gekopieerd.
Bestanden met een open status hieronder worden **niet gepubliceerd** voordat de
licentie is bevestigd; die controle staat als releasegate in M18/M19.

| Font | Bron | Licentie/certificaat | Status |
|------|------|----------------------|--------|
| Recursive | Google Fonts; `widm-theme/fonts/Recursive.zip` | SIL Open Font License 1.1; `OFL.txt` zit in de zip | Vrij te gebruiken en te herdistribueren |
| OCR-A Extended | freefontdownload.org; `widm-theme/fonts/ocr-a-extended_freefontdownload_org.zip` | Geen licentietekst in de zip | **Vóór publieke release verifiëren of vervangen door een OFL-font** |
| Xband Rough | freefontdownload.org; `widm-theme/fonts/xband-rough_freefontdownload_org.zip` | Geen licentietekst in de zip | **Vóór publieke release verifiëren of vervangen door een OFL-font** |
| HVD Poster | 1001fonts.com; `trol-ontwaakt-theme/hvd-poster-header-font.zip` | `Readme.txt` in de zip; voorwaarden niet meegeleverd | **Vóór publieke release verifiëren; anders niet herdistribueren** |

## Beeld en textuur

| Bestand | Herkomst | Status |
|---------|----------|--------|
| `widm-theme/achtergrond-algemeen.png` | Bestaande projectmap | Herkomst vastleggen of vervangen vóór publieke release |
| `widm-theme/widm-bg-image.webp` | Bestaande projectmap | Herkomst vastleggen of vervangen vóór publieke release |
| `trol-ontwaakt-theme/grunge-bg.png` | Bestaande projectmap | Herkomst vastleggen of vervangen vóór publieke release |
| `trol-ontwaakt-theme/plague-texture.jpg` | Bestaande projectmap | Herkomst vastleggen of vervangen vóór publieke release |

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
