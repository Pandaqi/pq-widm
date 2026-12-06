# Roadmap

PQ WIDM groeit in kleine, afgeronde milestones. Elke milestone heeft een eigen
pagina met het doel, de acceptatiecriteria en het bewijs. Deze pagina is de
inhoudsopgave.

**Status:** M00, M01 en M02 zijn klaar. M03 is de volgende. Een milestone is
pas klaar als de acceptatiecriteria op zijn eigen pagina zijn afgevinkt en
`bun run check` groen is.

## Overzicht

| Milestone | Onderwerp | Status |
|-----------|-----------|--------|
| [M00](/roadmap/00-fundament) | Fundament en beslissingen | Klaar |
| [M01](/roadmap/01-architectuur) | Architectuur en skelet | Klaar |
| [M02](/roadmap/02-pakketformaat) | Pakketformaat en parser | Klaar |
| [M03](/roadmap/03-themas) | Thema's en beeldtaal | Gepland |
| [M04](/roadmap/04-app-en-sessies) | App, hub en sessies | Gepland |
| [M05](/roadmap/05-verbindingen) | Verbindingen en multi-device | Gepland |
| [M06](/roadmap/06-test) | Test | Gepland |
| [M07](/roadmap/07-schermen) | Schermen | Gepland |
| [M08](/roadmap/08-executie) | Executie | Gepland |
| [M09](/roadmap/09-timer) | Timer | Gepland |
| [M10](/roadmap/10-code) | Code | Gepland |
| [M11](/roadmap/11-portofoon) | Portofoon | Gepland |
| [M12](/roadmap/12-hoofdkwartier) | Hoofdkwartier | Gepland |
| [M13](/roadmap/13-mol-rollen) | Mol, rollen en geheimen | Gepland |
| [M14](/roadmap/14-spelleider) | Spelleider en draaiboek | Gepland |
| [M15](/roadmap/15-pakketten) | Pakketten en maatwerk | Gepland |
| [M16](/roadmap/16-documentatie) | Documentatie en onboarding | Gepland |
| [M17](/roadmap/17-kwaliteit) | Kwaliteit, toegankelijkheid en tests | Gepland |
| [M18](/roadmap/18-hosting) | Hosting en releases | Gepland |
| [M19](/roadmap/19-community-en-lancering) | Community en lancering | Gepland |
| [M20](/roadmap/20-spelsystemen-en-geld) | Spelsystemen en geld | Gepland |
| [M21](/roadmap/21-opdrachtvormen) | Opdrachtvormen en bibliotheek | Gepland |
| [M22](/roadmap/22-presentatie-en-media) | Presentatie, media en sfeer | Gepland |
| [M23](/roadmap/23-productie-en-organisatie) | Productie en organisatie | Gepland |

## Hoe we werken

- **Eén milestone tegelijk.** Een milestone heeft een eigen pagina en een
  duidelijke Definition of Done.
- **Bewijs above belofte.** Nieuwe functionaliteit krijgt tests en een
  controle die echt draait; een knop die bestaat is nog geen werkende route.
- **Eerlijk over grenzen.** Wat nog niet werkt, staat als gepland in de
  roadmap en niet als verborgen optie in de app.
- **Klein houden.** Nieuwe afhankelijkheden en bundelgroei moeten zich
  terugverdienen. De documentatiesite is een aparte build en hoort niet in de
  appbundel.

## Klaar voor M03

M02 is klaar: de grammar, parser, validatie, serialisatie, de tekst-, vorm-,
code- en naslagstand, import/export, de wizard, de toolreferentie en de tests
staan. Ook de vijf uitwisselingsformaten zijn klaar: `.widm-thema`,
`.widm-sessie`, `.widm-resultaat`, `.widm-rol` en de JSON-export van een
resultaat. Elk formaat heeft een model, parser, schrijver, round-trip en
Nederlandse diagnostiek.

M03 begint bij de themamotor, M04 bij de sessielevenscyclus, M06 bij de test
en M13 bij de rolcheck. Die gebruiken dezelfde geteste modellen; de formaten
zelf hoeven daar niet opnieuw te worden uitgevonden.

## Verder lezen

- [Architectuur](/architectuur) — hoe de onderdelen samenhangen.
- [Het `.widm`-formaat](/formaten/widm) — de grammar en alle sleutels.
- [ADR's](/adr/0001-naam-scope-licenties) — waarom de grote keuzes zo zijn.
- [GitHub](https://github.com/pandaqi/pq-widm) — de volledige repository.
