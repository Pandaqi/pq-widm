# Roadmap

PQ WIDM groeit in kleine, afgeronde milestones. Elke milestone heeft een eigen
pagina met het doel, de acceptatiecriteria en het bewijs. Deze pagina is de
inhoudsopgave.

**Status:** M00 tot en met M24 zijn klaar. De hele avond staat er: de tools, de
spelsystemen, de opdrachtvormen, de presentatie, de productie, de groepen met
een eigen portofoonkanaal en stand, de kwaliteit, de hosting en de
release-workflow.
M24 maakt de groepen live. M18 en M19 maken de uitgave klaar. Alleen
[M25](/roadmap/25-menselijke-acceptatie) heeft nog open taken. Daar staat alles
wat een echt account, een echt apparaat, echt papier, echte mensen of een
juridische keuze vraagt.

M23 voegt de
productie toe: draaiboek, printcentrum, materiaallijst, crew, locatie, groepen,
leeftijd, budget, proefdraaien, logboek en terugblik. Groep, teams en
presentatoren zijn in de tool instelbaar. M22 voegt de
presentatielaag toe: leader, muziek, ondertitels, molbrief, rood/groen scherm,
fotomuur, aftelling, sfeer en de gedeelde mediaregels. M21 voegt de zeven
opdrachtvormen en de bibliotheek met 36 kaarten toe. M20 koppelt de spellenstand
aan de sessie, de test en de executie, met een veilingklok en een
penningmeesterwissel. M17 voegt de kwaliteitspoort toe:
een CI-workflow, de axe-controle op de kernflows, de opslagketen met een
blijvende banner, de groottegate, de chaosmatrix en de releasechecklist in
[docs/release.md](/release). M16 voegt de printbare cheatsheet, de
noodoplossingen, de screenshots, de opgesplitste `docs.md`, de linkcheck, de
voorbeeldcontrole, de schemadekking en de changelog toe. M15 voegt de pakketten,
galerij, pakketbeelden, testloop en print toe. M14 is de basis: de live
spelleider staat, de kas staat in M20 en de productie in M23. Een milestone is
pas klaar als de acceptatiecriteria op zijn eigen pagina zijn afgevinkt en de
checks groen zijn. Alle handmatige controles, inclusief projector, telefoon,
papier, schermlezer en de twee netwerkcontroles uit M11, staan in M25. Daar
staat ook de volledige releasegate. Oude milestones verwijzen alleen nog
ernaar en hebben zelf geen open handmatige controle.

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
| [M06](/roadmap/06-test) | Test | Klaar |
| [M07](/roadmap/07-schermen) | Schermen | Klaar |
| [M08](/roadmap/08-executie) | Executie | Klaar |
| [M09](/roadmap/09-timer) | Timer | Klaar |
| [M10](/roadmap/10-code) | Code | Klaar |
| [M11](/roadmap/11-portofoon) | Portofoon | Klaar |
| [M12](/roadmap/12-hoofdkwartier) | Hoofdkwartier | Klaar |
| [M13](/roadmap/13-mol-rollen) | Mol, rollen en geheimen | Klaar |
| [M14](/roadmap/14-spelleider) | Spelleider en draaiboek | Klaar |
| [M15](/roadmap/15-pakketten) | Pakketten en maatwerk | Klaar |
| [M16](/roadmap/16-documentatie) | Documentatie en onboarding | Klaar |
| [M17](/roadmap/17-kwaliteit) | Kwaliteit, toegankelijkheid en tests | Klaar |
| [M20](/roadmap/20-spelsystemen-en-geld) | Spelsystemen en geld | Klaar |
| [M21](/roadmap/21-opdrachtvormen) | Opdrachtvormen en bibliotheek | Klaar |
| [M22](/roadmap/22-presentatie-en-media) | Presentatie, media en sfeer | Klaar |
| [M23](/roadmap/23-productie-en-organisatie) | Productie en organisatie | Klaar |
| [M18](/roadmap/18-hosting) | Hosting en releases | Klaar |
| [M19](/roadmap/19-community-en-lancering) | Community en lancering | Klaar |
| [M24](/roadmap/24-laatste-acceptatie) | Laatste acceptatie | Klaar |
| [M25](/roadmap/25-menselijke-acceptatie) | Menselijke acceptatie | Open |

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
en print op papier zijn handmatige controles in M25.

M06 maakt de test echt. De spelleider start vanuit de lobby, spelers
beantwoorden de vragen op hun telefoon, de host ziet de voortgang en na het
sluiten volgen de ranglijst, de per-vraag-analyse en de afvaller. De uitslag
gaat met één knop naar de executie. Antwoorden blijven lokaal bewaard, zodat
een speler zonder wifi kan doorgaan en zijn `.widm-resultaat` kan inleveren.
De mol, de sleutel en de uitleg gaan nooit mee naar een speler of scherm. De
M20-spelsystemen zitten in de test en de executie. De netwerkmatrix staat in
M25.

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
in M25. De visuele controle op een projector staat daar ook.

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

M17 bouwt de kwaliteitspoort. `bun run check` draait de unit-tests, de builds,
de docs, alle browserflows, axe op de kernflows en de groottegate. De opslagketen
valt terug van vaste opslag naar het tabblad en dan naar het geheugen, met een
blijvende banner. Een volle opslag geeft een melding met een exportknop. De
groottegate meet de shell, de toolchunks en het losse bestand. De shell zit boven
het oude streefdoel van 100 kB en onder het plafond van 200 kB, dat verschil staat
in [Kwaliteit en release](/release). De chaosscenario's hebben een verwacht
gedrag en een test. De handmatige browser-, projector- en papiermatrix staat
in [M25](./25-menselijke-acceptatie.md).

M23 voegt de productie toe. Het draaiboek krijgt tijd, materiaal, crew, opzet,
een binnenalternatief, een checklist en een printlijst. Het printcentrum maakt
elf soorten papier, van briefgeld tot molboekjes en de checklist. De
materiaallijst telt de aantallen, de crew houdt rollen en telefoonnummers bij en
de locatie houdt weer, bereikbaarheid, vergunning, EHBO en het noodplan vast.
Een buitenopdracht zonder binnenalternatief geeft een waarschuwing. De groep kan
tot 80 spelers en acht teams, met een tweede presentator in een eigen venster.
Groep, teams en presentatoren zijn in de tool instelbaar. De leeftijd is een
filter op de bibliotheek. Na de avond exporteer je het logboek en de terugblik.
M24 voegt een eigen portofoonkanaal en stand per groep toe, met het tabblad
**Groepen en kanalen**. Spelers zien alleen hun eigen groepskanaal.

M22 voegt de presentatielaag toe. Een `### Media`-blok noemt een leader, muziek,
een geluid, ondertitels, de sfeer en de duur. Momenten openen op hun tijd: de
molbrief blijft dicht tot het moment, het rood/groene scherm vult de beamer en
de fotomuur toont inzendingen zonder upload. Media staat in `media/` in het
pakket, met maximaal 50 MB per bestand en een bron en licentie in
`media/LEESMIJ.txt`. De portofoon gebruikt dezelfde pijplijn.

## De laatste drie milestones

M24 maakt de groepen af. Elke groep krijgt een portofoonkanaal uit de
kamercode en een eigen stand. De host beheert ze in het tabblad **Groepen en
kanalen** van de tool Productie, ziet alle groepen naast elkaar en voegt een
papieren groep later samen. De stand van de ene groep raakt de andere nooit.
Spelers zien alleen hun eigen groepskanaal en de host kiest een kanaal of
**Alle kanalen**. De pure kern en de sessielaag hebben eigen tests, de
browserflow dekt 320 pixels, een herlaad, een tweede venster en twee spelers in
verschillende groepen.

M18 en M19 maken de uitgave klaar. **Deploy** bouwt en publiceert naar
Cloudflare Pages, **Release** doet in één run de versie, de docs, de artefacten,
de GitHub Release en npm. De site heeft headers, een 404, een sitemap, robots en
een deelbeeld. De licenties, de bijdragepagina, de issue-templates en de perskit
staan klaar.

M25 is de enige pagina met open taken. Daar staat wat een account, een echt
apparaat, echt papier, echte mensen of een juridische keuze vraagt.

## Overgedragen punten

Deze punten horen niet bij een afgeronde milestone en zijn bewust
doorgeschoven. Ze staan hier zodat ze niet stil verdwijnen. Alle handmatige
controles komen samen in [M25](./25-menselijke-acceptatie.md).

| Punt | Van | Naar |
|------|-----|------|
| 10-vragen-8-spelers-matrix, 320 px en schermlezer | M06 | 320 px is getest, de matrix en de schermlezer staan in M25 |
| 20/30/40-sets en biecht | M06 | M21, klaar |
| Pasvragen, verdubbelaar, inzet, jury en finale | M06, M08 | M20, klaar |
| Testeditor en voorbeeldtest | M06 | M15, klaar |
| Twintig minuten timer, verborgen tab en projectieleesbaarheid | M09 | M25 |
| PWA-installatie, browserzoom, print op papier, twee telefoons en 20 peers | M04, M05 | M25 |
| Media in de portofoon en de twee-apparaten- en schermlezercontrole | M11 | M22 klaar, M25 |
| Eigen portofoonkanaal en stand per groep | M23 | M24, klaar. De avond met echte groepen staat in M25 |

## Verder lezen

- [Architectuur](/architectuur): hoe de onderdelen samenhangen.
- [Het `.widm`-formaat](/formaten/widm): de grammar en alle sleutels.
- [ADR's](/adr/0001-naam-scope-licenties): waarom de grote keuzes zo zijn.
- [GitHub](https://github.com/pandaqi/pq-widm): de volledige repository.
