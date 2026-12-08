# Roadmap

PQ WIDM groeit in kleine, afgeronde milestones. Elke milestone heeft een eigen
pagina met het doel, de acceptatiecriteria en het bewijs. Deze pagina is de
inhoudsopgave.

**Status:** M00 tot en met M16 zijn klaar. M16 voegt de printbare cheatsheet,
de noodoplossingen, de screenshots, de opgesplitste `docs.md`, de linkcheck, de
voorbeeldcontrole, de schemadekking en de changelog toe. M15 voegt de pakketten,
galerij, pakketbeelden, testloop en print toe. M14 is de basis:
de live spelleider staat, de kas en de productie volgen in M20 en M23. Een milestone is
pas klaar als de acceptatiecriteria op zijn eigen pagina zijn afgevinkt en de
checks groen zijn. De visuele controle op een echte projector, telefoon en
papier is bewust doorgeschoven naar M17. De twee netwerk- en
schermlezercontroles uit M11 staan in M24, helemaal aan het einde van de
roadmap, als de library uitkomt.

De volgorde is bewust veranderd. De spelsystemen, opdrachtvormen, presentatie
en productie (M20 tot en met M23) komen vóór de uitgave (M18 en M19). Zonder
die middelen is een echte avond niet te draaien. De faseletters volgen nu de
bouwvolgorde: E komt voor F, en G is de laatste acceptatie na de release. v1.0
betekent daardoor de complete avond, niet de eerste speelbare versie.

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
| [M10](/roadmap/10-code) | Code | Klaar |
| [M11](/roadmap/11-portofoon) | Portofoon | Klaar |
| [M12](/roadmap/12-hoofdkwartier) | Hoofdkwartier | Klaar |
| [M13](/roadmap/13-mol-rollen) | Mol, rollen en geheimen | Klaar |
| [M14](/roadmap/14-spelleider) | Spelleider en draaiboek | Klaar (basis) |
| [M15](/roadmap/15-pakketten) | Pakketten en maatwerk | Klaar |
| [M16](/roadmap/16-documentatie) | Documentatie en onboarding | Klaar |
| [M17](/roadmap/17-kwaliteit) | Kwaliteit, toegankelijkheid en tests | Gepland |
| [M20](/roadmap/20-spelsystemen-en-geld) | Spelsystemen en geld | Gepland |
| [M21](/roadmap/21-opdrachtvormen) | Opdrachtvormen en bibliotheek | Gepland |
| [M22](/roadmap/22-presentatie-en-media) | Presentatie, media en sfeer | Gepland |
| [M23](/roadmap/23-productie-en-organisatie) | Productie en organisatie | Gepland |
| [M18](/roadmap/18-hosting) | Hosting en releases | Gepland |
| [M19](/roadmap/19-community-en-lancering) | Community en lancering | Gepland |
| [M24](/roadmap/24-laatste-acceptatie) | Laatste acceptatie | Gepland |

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

M07 tot en met M11 maken de avond zelf af. Schermen krijgen scènes, een
presentator, een tweede venster en een veilige projectie. De executie sluit aan
op de ranglijst met een pure ceremoniekern, undo, pauze en een mol die pas na
een klik in beeld komt. De timer bewaart tijdstempels in de sessie, telt op elk
apparaat zelf verder en kent fasen, beurten, een bom, een veilingklok en een
verborgen tijd. Spelers drukken de knop of bieden vanaf hun telefoon.

M10 voegt codes en sloten toe, met hints, pogingen, een mastercode en een
reeks slots. M11 voegt de portofoon toe: een tijdelijke chat per sessie, met een
optionele anonieme modus, een maximum per speler, een snelheidslimiet,
geschiedenis voor late joiners, moderatie door de spelleider,
ontvangstbevestigingen, een offline wachtrij en optionele meldingen. De chat
blijft in de sessie bewaard en stoppen archiveert hem als herinnering. Het
herinneringenpaneel maakt daar samen met het logboek, de resultaten en de test
een tijdlijn van, met een schermvullende afterparty en een tekstexport. De eigen
schermen per speler, de timer, de code, de portofoon en de projectie zijn met
Playwright getest. De netwerk- en schermlezercontrole op echte apparaten staat
in M24, na de release. De visuele releasecontrole op een projector blijft M17.

M12 voegt de controlekamer toe: kanalen met camera, scherm of bord, chat,
notities, status, opnames en een raster. M13 voegt de molsessie toe met
persoonlijke rolcodes, molpost, hints en geheime opdrachten.

M14 maakt de spelleider de thuisbasis van de avond. Het draaiboek komt uit de
opdrachten, met status, tijd en notities. De pot heeft stappen, een doel,
correcties, undo en een projectie. De stand leest de test en verbergt de mol.
Het geluidsbord heeft zeven cues met toetsen 1 tot en met 7. De noodknop zet
scherm, timers en geluid in één keer stil en herstelt daarna alles. De
preflight blokkeert niets en het log is te filteren en te exporteren. Kas,
koffers, veiling en dilemma's staan in M20. Print, materiaal en crew staan in
M23.

M15 voegt de pakketten toe: drie kant-en-klare avonden, een galerij met
beelden, een pakket-editor, een testloop met dummy-spelers en printmateriaal.
Een pakket downloadt weer als één zip.

M16 maakt de documentatie af. De cheatsheet past op één A4, de
noodoplossingen dekken de meest voorkomende problemen en de screenshots komen
uit de echte app. `docs.md` is opgesplitst in een startpagina en een
visiepagina. De docs-build controleert elke link, elk anker, elk volledig
voorbeeld en de dekking van alle tools. De changelog noemt de app-versie en de
formaatversie.

## Overgedragen punten

Deze punten horen niet bij een afgeronde milestone en zijn bewust
doorgeschoven. Ze staan hier zodat ze niet stil verdwijnen.

| Punt | Van | Naar |
|------|-----|------|
| 10-vragen-8-spelers-matrix, 320 px en schermlezer | M06 | M17 |
| 20/30/40-sets, pasvragen, verdubbelaar, inzet, biecht, jury en finale | M06, M08 | M20 |
| Testeditor en voorbeeldtest in `src/tools/test/` | M06 | M15 |
| Twintig minuten timer, verborgen tab en projectieleesbaarheid | M09 | M17 |
| PWA-installatie, browserzoom, print op papier, twee telefoons en 20 peers | M04, M05 | M17 |
| Media in de portofoon en de twee-apparaten- en schermlezercontrole | M11 | M22, M24 |

## Verder lezen

- [Architectuur](/architectuur): hoe de onderdelen samenhangen.
- [Het `.widm`-formaat](/formaten/widm): de grammar en alle sleutels.
- [ADR's](/adr/0001-naam-scope-licenties): waarom de grote keuzes zo zijn.
- [GitHub](https://github.com/pandaqi/pq-widm): de volledige repository.
