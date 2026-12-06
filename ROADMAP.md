# PQ WIDM — Roadmap

**Naam:** PQ WIDM · **Doel:** een gratis, open source systeem waarmee mensen zelf een *Wie is de Mol?*-achtige avond kunnen organiseren — offline in de browser, of gehost op een eigen (sub)domein.

**Stand:** M00 en M01 zijn klaar; de licentiecontrole van bestaande assets is een releasegate in M18/M19. M01 heeft de Svelte-shell, hub, routes, zichtbare timer, trustdialoog, echte zip-import, buildmodi en een browser-UI-test. De volledige parser/validatie (M02) en sessiepersistentie (M04) volgen nog.

Dit bestand is de inhoudsopgave. Elk hoofdstuk staat in `docs/roadmap/` en is zelfstandig leesbaar: doel, aanpak, specificatie, acceptatiecriteria en risico's. Lees ze in nummervolgorde; ze bouwen op elkaar voort.

## Zo lees je dit

- **Status** — `Te doen` (nog niet begonnen), `Bezig` (actief) of `Klaar` (voldoet aan de acceptatiecriteria). Deze roadmap begint met alles op `Te doen`.
- **Afhankelijk van** — de milestones die eerst af moeten zijn.
- **Release** — het eerste releasepunt waarvoor dit onderdeel nodig is. De volgorde hieronder is de aanbevolen bouwvolgorde, niet een strikte deadline.
- **Kwaliteitslat** — elke milestone eindigt met dezelfde basischecks: offline, 320 px, beide thema's, toetsenbord, geen netwerk, documentatie en een werkende export/import. De volledige lijst staat in [M00 — Definition of Done](./docs/roadmap/00-fundament.md#definition-of-done).

## Fase A — Fundament

Eerst de keuzes, de architectuur, het tekstformaat, de thema's en de app-shell. Zonder dit fundament wordt elke tool later duur om te bouwen.

| # | Milestone | Levert | Release |
|---|-----------|--------|---------|
| 00 | [Fundament en beslissingen](./docs/roadmap/00-fundament.md) | Naam, scope, licenties, repo-inrichting en de kwaliteitslat | v0.1 |
| 01 | [Architectuur en skelet](./docs/roadmap/01-architectuur.md) | Werkende app-shell, toolcontract, buildmodi en CI | v0.1 |
| 02 | [Pakketformaat en parser](./docs/roadmap/02-pakketformaat.md) | Het `.widm`-tekstformaat, validatie, editor en round-trip | v0.1 |
| 03 | [Thema's en beeldtaal](./docs/roadmap/03-themas.md) | Themamotor, `widm` en `trol-ontwaakt` als standaardthema's | v0.1 |
| 04 | [App, hub en sessies](./docs/roadmap/04-app-en-sessies.md) | Home, rollen, sessies, PWA, offline en instellingen | v0.1 |

## Fase B — Verbindingen

De enige laag die het internet nodig heeft. Alles blijft optioneel: zonder verbinding moet de rest van het systeem volledig werken.

| # | Milestone | Levert | Release |
|---|-----------|--------|---------|
| 05 | [Verbindingen en multi-device](./docs/roadmap/05-verbindingen.md) | Kamers, QR-join, host/peer-synchronisatie en fallbacks | v0.1 |

## Fase C — Tools

De inhoud van de avond. Elke tool is een eigen milestone met eigen invoervelden, schermen, randgevallen en acceptatietests.

| # | Milestone | Levert | Release |
|---|-----------|--------|---------|
| 06 | [Test](./docs/roadmap/06-test.md) | De test: vragen, antwoorden, troeven, score en verzamelen | v0.5 |
| 07 | [Schermen](./docs/roadmap/07-schermen.md) | Scènes, presentator, tweede scherm en geluidsaanwijzingen | v0.5 |
| 08 | [Executie](./docs/roadmap/08-executie.md) | De executieceremonie, individueel of op de projector | v0.5 |
| 09 | [Timer](./docs/roadmap/09-timer.md) | Grote timer, fases, interactieve bediening en alarm | v0.5 |
| 10 | [Code](./docs/roadmap/10-code.md) | Codes, sloten, hints en escape-roomreeksen | v1.0 |
| 11 | [Portofoon](./docs/roadmap/11-portofoon.md) | Anonieme chat per kamer, met grenzen en moderatie | v1.0 |
| 12 | [Hoofdkwartier](./docs/roadmap/12-hoofdkwartier.md) | Camera- en audiobewaking tussen apparaten (experimenteel) | v1.1 |
| 13 | [Mol, rollen en geheimen](./docs/roadmap/13-mol-rollen.md) | Rolcheck, molpost, hints en geheime opdrachten | v1.1 |
| 14 | [Spelleider en draaiboek](./docs/roadmap/14-spelleider.md) | Draaiboek, pot, scorebord, geluidsbord en noodknop | v1.0 |

## Fase D — Inhoud en kwaliteit

Van losse tools naar een avond die iemand zonder programmeerkennis kan draaien.

| # | Milestone | Levert | Release |
|---|-----------|--------|---------|
| 15 | [Pakketten en maatwerk](./docs/roadmap/15-pakketten.md) | Kant-en-klare pakketten, galerij, wizard, pakket-editor en eigen code | v1.0 |
| 16 | [Documentatie en onboarding](./docs/roadmap/16-documentatie.md) | Handleiding, toolreferentie, voorbeelden en probleemoplossing | v1.0 |
| 17 | [Kwaliteit, toegankelijkheid en tests](./docs/roadmap/17-kwaliteit.md) | Testmatrix, WCAG AA, offline- en prestatietests, releasegate | v1.0 |

## Fase E — Uitgave

Publiceren, delen en onderhouden.

| # | Milestone | Levert | Release |
|---|-----------|--------|---------|
| 18 | [Hosting en releases](./docs/roadmap/18-hosting.md) | Cloudflare Pages, subdomein, CI/CD, versies en downloads | v1.0 |
| 19 | [Community en lancering](./docs/roadmap/19-community-en-lancering.md) | Licenties, bijdragen, launchchecklist en onderhoud | v1.0 |


