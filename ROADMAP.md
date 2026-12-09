# PQ WIDM — Roadmap

**Naam:** PQ WIDM · **Doel:** een systeem waarmee je zelf een
*Wie is de Mol?*-achtige avond kunt organiseren, offline in de browser of op je
eigen (sub)domein.

**Stand:** M00 tot en met M24 zijn klaar. De complete avond staat er: de tools,
de spelsystemen, de opdrachtvormen, de presentatie, de productie, de groepen met
een eigen portofoonkanaal en stand, de kwaliteit, de hosting en de
release-workflow.
Alleen [M25 — Menselijke acceptatie](./docs/roadmap/25-menselijke-acceptatie.md)
heeft nog open taken. Daar staat alles wat een echt account, een echt apparaat,
echt papier, echte mensen of een juridische keuze vraagt.

Dit bestand is de inhoudsopgave. Elk hoofdstuk staat in `docs/roadmap/` en is
zelfstandig leesbaar: doel, aanpak, specificatie, acceptatiecriteria en risico's.
Lees de fasen in deze volgorde. De faseletters volgen de bouwvolgorde, dus E komt
voor F.

## Zo lees je dit

- **Status** — `Open` (nog taken), `Bezig` (actief), `Klaar (basis)` (de
  hoofdflow werkt en is getest, de genoemde randen volgen later) of `Klaar`
  (voldoet aan alle acceptatiecriteria die een automaat kan dekken). Menselijke
  controles staan in M25.
- **Afhankelijk van** — de milestones die eerst af moeten zijn.
- **Release** — het eerste releasepunt waarvoor dit onderdeel nodig is. Een
  milestone kan eerder gebouwd worden dan zijn release. De volgorde hieronder is
  de aanbevolen bouwvolgorde, niet een strikte deadline.
- **Kwaliteitslat** — elke milestone eindigt met dezelfde basischecks: offline,
  320 px, beide thema's, toetsenbord, geen netwerk, documentatie en een werkende
  export/import. De volledige lijst staat in
  [M00 — Definition of Done](./docs/roadmap/00-fundament.md#definition-of-done).

## Fase A — Fundament

Eerst de keuzes, de architectuur, het tekstformaat, de thema's en de app-shell.
Zonder dit fundament wordt elke tool later duur om te bouwen.

| # | Milestone | Levert | Status | Release |
|---|-----------|--------|--------|---------|
| 00 | [Fundament en beslissingen](./docs/roadmap/00-fundament.md) | Naam, scope, licenties, repo-inrichting en de kwaliteitslat | Klaar | v0.1 |
| 01 | [Architectuur en skelet](./docs/roadmap/01-architectuur.md) | Werkende app-shell, toolcontract, buildmodi en CI | Klaar | v0.1 |
| 02 | [Pakketformaat en parser](./docs/roadmap/02-pakketformaat.md) | Het `.widm`-tekstformaat, validatie, teksteditor en round-trip | Klaar | v0.1 |
| 03 | [Thema's en beeldtaal](./docs/roadmap/03-themas.md) | Themamotor, drie thema's en twee buildprofielen | Klaar | v0.1 |
| 04 | [App, hub en sessies](./docs/roadmap/04-app-en-sessies.md) | Home, rollen, sessies, PWA, offline en instellingen | Klaar | v0.1 |

## Fase B — Verbindingen

De enige laag die het internet nodig heeft. Alles blijft optioneel: zonder
verbinding moet de rest van het systeem volledig werken.

| # | Milestone | Levert | Status | Release |
|---|-----------|--------|--------|---------|
| 05 | [Verbindingen en multi-device](./docs/roadmap/05-verbindingen.md) | Kamers, QR-join, host/peer-synchronisatie en fallbacks | Klaar | v0.1 |

## Fase C — Tools

De inhoud van de avond. Elke tool is een eigen milestone met eigen invoervelden,
schermen, randgevallen en acceptatietests.

| # | Milestone | Levert | Status | Release |
|---|-----------|--------|--------|---------|
| 06 | [Test](./docs/roadmap/06-test.md) | De test: vragen, antwoorden, troeven, score en verzamelen | Klaar | v0.5 |
| 07 | [Schermen](./docs/roadmap/07-schermen.md) | Scènes, presentator, tweede scherm en geluidsaanwijzingen | Klaar | v0.5 |
| 08 | [Executie](./docs/roadmap/08-executie.md) | De executieceremonie, individueel of op de projector | Klaar | v0.5 |
| 09 | [Timer](./docs/roadmap/09-timer.md) | Grote timer, fases, interactieve bediening en alarm | Klaar | v0.5 |
| 10 | [Code](./docs/roadmap/10-code.md) | Codes, sloten, hints en escape-roomreeksen | Klaar | v1.0 |
| 11 | [Portofoon](./docs/roadmap/11-portofoon.md) | Anonieme chat per kamer, met grenzen, moderatie en herinneringen | Klaar | v1.0 |
| 12 | [Hoofdkwartier](./docs/roadmap/12-hoofdkwartier.md) | Controlekamer met camera's, schermen, chat, notities, status en opnames | Klaar | v1.1 |
| 13 | [Mol, rollen en geheimen](./docs/roadmap/13-mol-rollen.md) | Rolcheck, molpost, hints en geheime opdrachten | Klaar | v1.0 |
| 14 | [Spelleider en draaiboek](./docs/roadmap/14-spelleider.md) | Draaiboek, pot, scorebord, geluidsbord en noodknop | Klaar | v1.0 |

## Fase D — Inhoud en kwaliteit

Van losse tools naar een avond die iemand zonder programmeerkennis kan draaien.

| # | Milestone | Levert | Status | Release |
|---|-----------|--------|--------|---------|
| 15 | [Pakketten en maatwerk](./docs/roadmap/15-pakketten.md) | Kant-en-klare pakketten, galerij, wizard, pakket-editor en eigen code | Klaar | v1.0 |
| 16 | [Documentatie en onboarding](./docs/roadmap/16-documentatie.md) | Handleiding, toolreferentie, voorbeelden en probleemoplossing | Klaar | v1.0 |
| 17 | [Kwaliteit, toegankelijkheid en tests](./docs/roadmap/17-kwaliteit.md) | Testmatrix, WCAG AA, offline- en prestatietests, releasegate | Klaar | v1.0 |

## Fase E — Spelsystemen, media en productie

De basis staat. Deze fase vult de avond aan met spelsystemen, opdrachtvormen,
presentatie en productie. Dit is geen extraatje: zonder deze middelen is een
echte avond niet te draaien. Daarom komt deze fase vóór de uitgave.

| # | Milestone | Levert | Status | Release |
|---|-----------|--------|--------|---------|
| 20 | [Spelsystemen en geld](./docs/roadmap/20-spelsystemen-en-geld.md) | Jokers, vrijstellingen, pasvragen, veiling, koffers, bommen, dilemma's, kas en jury | Klaar | v1.0 |
| 21 | [Opdrachtvormen en bibliotheek](./docs/roadmap/21-opdrachtvormen.md) | Speurtocht, foto/video, push-the-button, biecht, molboekje, hints en 30+ voorbeelden | Klaar | v1.0 |
| 22 | [Presentatie, media en sfeer](./docs/roadmap/22-presentatie-en-media.md) | Leader, muziek, ondertitels, molbrief, fotomuur, sfeer en rechten | Klaar | v1.0 |
| 23 | [Productie en organisatie](./docs/roadmap/23-productie-en-organisatie.md) | Draaiboek, printcentrum, crew, grote groepen, leeftijd, locatie en noodplan | Klaar | v1.0 |

## Fase F — Uitgave

Publiceren, delen en onderhouden.

| # | Milestone | Levert | Status | Release |
|---|-----------|--------|--------|---------|
| 18 | [Hosting en releases](./docs/roadmap/18-hosting.md) | Cloudflare Pages, subdomein, CI/CD, versies en downloads | Klaar | v1.0 |
| 19 | [Community en lancering](./docs/roadmap/19-community-en-lancering.md) | Licenties, bijdragen, launchchecklist en onderhoud | Klaar | v1.0 |

v1.0 betekent de complete avond: de tools, de spelsystemen, de presentatie, de
productie, de kwaliteit en pas daarna de uitgave. Dat is bewust een grote
release.

## Fase G — Acceptatie

De laatste koppeling per groep staat in M24. Alles wat een echt apparaat, een
echte projector, papier, een schermlezer of een echt account nodig heeft, staat
in M25.

| # | Milestone | Levert | Status | Release |
|---|-----------|--------|--------|---------|
| 24 | [Laatste acceptatie](./docs/roadmap/24-laatste-acceptatie.md) | Groepen met een eigen portofoonkanaal en stand, plus de laatste codecontroles | Klaar | v1.0 |
| 25 | [Menselijke acceptatie](./docs/roadmap/25-menselijke-acceptatie.md) | Cloudflare, npm, drie testavonden, netwerk, schermlezer, projector, print en de aankondiging | **Open** | v1.0 |

M25 is de enige milestone met open taken. Als die klaar is, is het hele systeem
af.

## Verder lezen

- [Roadmap met alle hoofdstukken](./docs/roadmap/index.md)
- [Architectuur](./docs/architectuur.md)
- [Kwaliteit en release](./docs/release.md)
- [Hosting en releases](./docs/hosting.md)
- [Bijdragen](./docs/bijdragen.md)
