# Roadmap

PQ WIDM groeit in kleine, afgeronde milestones. Elke milestone heeft een eigen
pagina met het doel, de acceptatiecriteria en het bewijs. Deze pagina is de
inhoudsopgave.

**Status:** M00 tot en met M09 zijn klaar. M10 is de volgende. Een milestone is
pas klaar als de acceptatiecriteria op zijn eigen pagina zijn afgevinkt en
`bun run check` groen is. De visuele controle op een echte projector, telefoon
en papier is bewust doorgeschoven naar M17.

## Overzicht

| Milestone | Onderwerp | Status |
|-----------|-----------|--------|
| [M00](/roadmap/00-fundament) | Fundament en beslissingen | Klaar |
| [M01](/roadmap/01-architectuur) | Architectuur en skelet | Klaar |
| [M02](/roadmap/02-pakketformaat) | Pakketformaat en parser | Klaar |
| [M03](/roadmap/03-themas) | Thema's en beeldtaal | Klaar |
| [M04](/roadmap/04-app-en-sessies) | App, hub en sessies | Klaar |
| [M05](/roadmap/05-verbindingen) | Verbindingen en multi-device | Klaar |
| [M06](/roadmap/06-test) | Test | Klaar (basis) |
| [M07](/roadmap/07-schermen) | Schermen | Klaar |
| [M08](/roadmap/08-executie) | Executie | Klaar |
| [M09](/roadmap/09-timer) | Timer | Klaar |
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

## Stand

M02 leverde de grammar, parser, validatie, serialisatie, de tekst-, vorm-,
code- en naslagstand, import/export, de wizard, de toolreferentie en de tests.
Ook de vijf uitwisselingsformaten zijn klaar: `.widm-thema`, `.widm-sessie`,
`.widm-resultaat`, `.widm-rol` en de JSON-export van een resultaat.

M03 voegt de themamotor toe: drie ingebouwde thema's, tokens als
CSS-variabelen, WOFF2-fonts, een themapagina met live preview, contrastmeter,
import/export en IndexedDB-opslag, en een contrastgate in de build. De app
heeft daarmee één bron voor kleuren en letters. De site-build gebruikt echte
paden; de SPA en offline bestanden houden hash-routes. Elk onderdeel en elke
tool draagt zijn eigen teksten en kan uit de build.

M04 bouwt daarop de hub, de startwizard, de sessielevenscyclus, de rollen,
de onboarding, de instellingen en de PWA-basis. Sessies staan in
`localStorage` en overleven een refresh. De wizard zet spelers, mol en thema
in één flow. De Playwright-tests dekken de rol-tabs, instellingen, alles
wissen, de smalle layout, printmedia, de skip-link, het losse bestand en de
PWA offline en update.

M05 voegt de verbindingslaag toe. De lobby maakt een kamercode en QR, spelers
kiezen een naam en wachten op goedkeuring, en het scherm volgt de sessie.
BroadcastChannel doet hetzelfde apparaat, Trystero doet andere apparaten. Een
proefbericht test de route. De echte test met vragen en resultaten is M06. Twee
fysieke telefoons, een strikte firewall, de PWA-installatie, echte browserzoom
en print op papier zijn releasecontroles in M17.

M06 maakt de test echt. De spelleider start vanuit de lobby, spelers
beantwoorden de vragen op hun telefoon, de host ziet de voortgang en na het
sluiten volgen de ranglijst, de per-vraag-analyse en de afvaller. De uitslag
gaat met één knop naar de executie. Antwoorden blijven lokaal bewaard, zodat
een speler zonder wifi kan doorgaan en zijn `.widm-resultaat` kan inleveren.
De mol, de sleutel en de uitleg gaan nooit mee naar een speler of scherm. De
grote spelsystemen uit M20 en de netwerkmatrix uit M17 staan nog open.

M07 tot en met M09 maken de avond zelf af. Schermen krijgen scènes, een
presentator, een tweede venster en een veilige projectie. De executie sluit aan
op de ranglijst met een pure ceremoniekern, undo, pauze en een mol die pas na
een klik in beeld komt. De timer bewaart tijdstempels in de sessie, telt op elk
apparaat zelf verder en kent fasen, beurten, een bom, een veilingklok en een
verborgen tijd. Spelers drukken de knop of bieden vanaf hun telefoon. De eigen
schermen per speler, de timer en de projectie zijn met Playwright getest. De visuele releasecontrole op echte apparaten blijft M17.

## Verder lezen

- [Architectuur](/architectuur): hoe de onderdelen samenhangen.
- [Het `.widm`-formaat](/formaten/widm): de grammar en alle sleutels.
- [ADR's](/adr/0001-naam-scope-licenties): waarom de grote keuzes zo zijn.
- [GitHub](https://github.com/pandaqi/pq-widm): de volledige repository.
