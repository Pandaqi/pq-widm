# PQ WIDM — Roadmap

**Naam:** PQ WIDM · **Doel:** een systeem waarmee je zelf een *Wie is de Mol?*-achtige avond kunt organiseren, offline in de browser of op je eigen (sub)domein.

**Stand:** M00 tot en met M17 en M20 tot en met M23 zijn klaar. M23 voegt de productie toe: het draaiboek met tijd, materiaal, crew en opzet, het printcentrum met elf soorten papier, de materiaallijst, de crew, de locatie, het budget, de groepen, de leeftijdsfilter, het proefdraaien, het logboek en de terugblik. Groep, teams en presentatoren zijn instelbaar. Een eigen kanaal en stand per groep staat in M24. M22 voegt de presentatielaag toe: een leader met muziek en ondertitels, de molbrief, het rood/groene scherm, de fotomuur, de aftelling, de sfeer, de mediaregels met limieten en rechten, en de gedeelde mediapijplijn voor de portofoon. M21 voegt de zeven opdrachtvormen en de bibliotheek met 36 kaarten toe: speurtocht met QR, GPS en code, foto en video, de knop, de biecht, het molboekje en de hintwinkel. M20 heeft een pure kern, een spelleiderpaneel, drie voorbeeldpakketten en een browserflow. De spellenstand staat in de sessie, de test en de executie gebruiken hem, en de veilingklok en penningmeesterwissel zitten erin. M17 voegt de kwaliteitspoort toe: een CI-workflow, de axe-controle op de kernflows, de opslagketen lokaal, tabblad en geheugen met een blijvende banner, de groottegate met streefdoel en plafond, de chaosmatrix en de releasechecklist in `docs/release.md`. Alle handmatige controles, inclusief browser-, projector-, papier- en schermlezerwerk, staan in M24. M16 maakte de documentatie af: de printbare cheatsheet, de noodoplossingen, screenshots uit de echte app, de opgesplitste `docs.md`, de linkcheck, de voorbeeldcontrole, de schemadekking en de changelog. M15 voegt de pakketten, de galerij, pakketbeelden, de testloop en print toe. M14 is de basis. M14 voegt de spelleider toe: het draaiboek uit de opdrachten dat bij Start de eerste tool van de opdracht opent en bij Stop weer sluit, ook de executie als het plan veilig is, de pot met undo en correctie, de stand met een verborgen mol, het geluidsbord met zeven cues, de noodknop die scherm, timer en geluid in één keer stilzet, de preflight en het log met filters en export. Kas, koffers, veiling en dilemma's staan in M20. Print, materiaal en crew staan in M23, klaar. M13 voegt de molsessie toe: persoonlijke rolcodes met een privécheck online en offline, molpost, hints op tijd of handmatig, geheime opdrachten met status, en een jokergrootboek met logregel. De molpostlimiet telt per opdracht, het paneel legt een wachtende betaalde hint uit, nieuwe codes vragen om bevestiging, joker- en vrijstellingskaarten zijn te printen, een testjoker kost een joker en een vrijstelling bij de executie verlaagt de teller. De gewone sessie-export laat codes en geheimen weg, met een aparte knop om ze wel te bewaren. De twee netwerk- en schermlezercontroles uit M11 staan in M24, na de release. M02 levert de volledige `.widm`-grammar, parser, validatie, diagnostiek, serialisatie, de vier editorstanden (tekst, vorm, code, naslag), import/export met slepen en plakken, de wizard, de toolreferentie en de gestreepte extensies. Ook de vijf uitwisselingsformaten zijn gebouwd: `.widm-thema`, `.widm-sessie`, `.widm-resultaat`, `.widm-rol` en de JSON-export van resultaten, elk met model, parser, schrijver en tests. M03 bouwt daarop de themamotor: drie ingebouwde thema's (`basis`, `widm` met publieke naam Klassiek, `trol-ontwaakt`), tokens als CSS-variabelen, fonts als WOFF2, een themapagina met live preview, contrastmeter, import/export en opslag in IndexedDB, en een contrastgate in de build. De build kent twee profielen: volledig (drie thema's) en minimaal (alleen Klassiek, dat dan de standaard is, zonder thema-editor en ingebouwde hulp). Elk onderdeel kan daarnaast met `--zonder` en `--met` los aan of uit. De site gebruikt echte paden, de SPA en offline bestanden hash-routes, en teksten en data horen bij hun eigen onderdeel of tool. M04 is klaar: hub, startwizard, sessielevenscyclus in localStorage, rollen, onboarding, instellingen, PWA-manifest en serviceworker. M05 voegt de verbindingslaag toe: kamercode, QR, lobby, goedkeuring, BroadcastChannel voor hetzelfde apparaat en Trystero voor andere apparaten. De fysieke PWA-installatie, echte browserzoom, print op papier en de netwerkmatrix staan in M17. M07 maakt de schermen af: scènes, presentator, tweede venster, popup-fallback, geluidsaanwijzingen en een veilige projectie. Het draaiboek volgt in M14. M06 bouwt de basis van de test: live, los en gedeeld spelen, antwoorden op de telefoon, voortgang op de host, ranglijst, per-vraag-analyse, afvaller, onthulling, eigen resultaat en de stap naar de executie. De M20-systemen zitten in de test en de executie. De netwerkmatrix staat in M24. M08 sluit de executie aan op de ranglijst: een pure ceremoniekern met afvallers, volgorde, undo, pauze en een mol die pas na jouw klik in beeld komt, de catalogustool `Executie` met zeventien sleutels, de spelleiderbediening met spatie, P en Ctrl+., de projector met een compacte hoststand, het eigen scherm per speler en het sessielog met export. M09 maakt de timer af: een pure kern in `src/core/timer/` met tijdstempels in plaats van opgetelde seconden, een sessielaag die de stand bewaart en het log vult, een hostpaneel met start, pauze, verlengen, fasen, beurten, bom, veiling en vergrendelen, een projectie die op elk apparaat zelf doortelt en een compacte kaart per speler, met de knop- en veilingmodus echt speelbaar vanaf de telefoon. De docs staan in `docs/tools/timer.md`. De losse toolpagina blijft voorlopig op de eenvoudige timer uit M02. M13 bouwt de rolcheck. De licentiecontrole van bestaande assets is een releasegate in M18/M19; dat geldt ook voor Xband Rough, OCR-A Extended en HVD Poster. M10 maakt de code af: een pure kern in `src/core/code/` met normalisatie, beoordeling, sloten, reeksen en een projectie zonder antwoorden, een sessielaag met log, een hostpaneel met mastercode, ontgrendelen en resetten, een spelerkaart met invoer, hints en feedback, een schermweergave, een scène per slot via `Scherm => …`, een eigen pakketweergave via `app.override('code', …)` en de koppeling met de timer via `StopTimer`. De docs staan in `docs/tools/code.md`. M12 maakt het hoofdkwartier af: een pure kern in `src/core/hoofdkwartier/` met kanalen, apparaten, chat, notities, status, opnames en een projectie per kijker, een sessielaag met meerdere gelijktijdige kamers en een archief, een hostpaneel met een instelbaar raster, kanaalbeheer, opnames en snapshots, een spelerkaart met camera en scherm delen, en een tijdlijn met opnames bij de herinneringen. Alle waarden zijn instelbaar, er is geen vaste bovengrens op kanalen of camera's en de docs staan in `docs/tools/hoofdkwartier.md`.

Dit bestand is de inhoudsopgave. Elk hoofdstuk staat in `docs/roadmap/` en is zelfstandig leesbaar: doel, aanpak, specificatie, acceptatiecriteria en risico's. Lees de fasen in deze volgorde. De faseletters volgen de bouwvolgorde, dus E komt voor F.

## Zo lees je dit

- **Status** — `Te doen` (nog niet begonnen), `Bezig` (actief), `Klaar (basis)` (de hoofdflow werkt en is getest, de genoemde randen volgen later) of `Klaar` (voldoet aan alle acceptatiecriteria). Elke milestone begint op `Te doen`. De stand hierboven is de stand van nu.
- **Afhankelijk van** — de milestones die eerst af moeten zijn.
- **Release** — het eerste releasepunt waarvoor dit onderdeel nodig is. Een milestone kan eerder gebouwd worden dan zijn release. De volgorde hieronder is de aanbevolen bouwvolgorde, niet een strikte deadline.
- **Kwaliteitslat** — elke milestone eindigt met dezelfde basischecks: offline, 320 px, beide thema's, toetsenbord, geen netwerk, documentatie en een werkende export/import. De volledige lijst staat in [M00 — Definition of Done](./docs/roadmap/00-fundament.md#definition-of-done).

## Fase A — Fundament

Eerst de keuzes, de architectuur, het tekstformaat, de thema's en de app-shell. Zonder dit fundament wordt elke tool later duur om te bouwen.

| # | Milestone | Levert | Release |
|---|-----------|--------|---------|
| 00 | [Fundament en beslissingen](./docs/roadmap/00-fundament.md) | Naam, scope, licenties, repo-inrichting en de kwaliteitslat | v0.1 |
| 01 | [Architectuur en skelet](./docs/roadmap/01-architectuur.md) | Werkende app-shell, toolcontract, buildmodi en CI | v0.1 |
| 02 | [Pakketformaat en parser](./docs/roadmap/02-pakketformaat.md) | Het `.widm`-tekstformaat, validatie, teksteditor en round-trip | v0.1 |
| 03 | [Thema's en beeldtaal](./docs/roadmap/03-themas.md) | Themamotor, drie thema's en twee buildprofielen | v0.1 |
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
| 11 | [Portofoon](./docs/roadmap/11-portofoon.md) | Anonieme chat per kamer, met grenzen, moderatie en herinneringen | v1.0 |
| 12 | [Hoofdkwartier](./docs/roadmap/12-hoofdkwartier.md) | Controlekamer met camera's, schermen, chat, notities, status en opnames | v1.1 |
| 13 | [Mol, rollen en geheimen](./docs/roadmap/13-mol-rollen.md) | Rolcheck, molpost, hints en geheime opdrachten | v1.0 |
| 14 | [Spelleider en draaiboek](./docs/roadmap/14-spelleider.md) | Draaiboek, pot, scorebord, geluidsbord en noodknop | v1.0 |

## Fase D — Inhoud en kwaliteit

Van losse tools naar een avond die iemand zonder programmeerkennis kan draaien.

| # | Milestone | Levert | Release |
|---|-----------|--------|---------|
| 15 | [Pakketten en maatwerk](./docs/roadmap/15-pakketten.md) | Kant-en-klare pakketten, galerij, wizard, pakket-editor en eigen code | v1.0 |
| 16 | [Documentatie en onboarding](./docs/roadmap/16-documentatie.md) | Handleiding, toolreferentie, voorbeelden en probleemoplossing | v1.0 |
| 17 | [Kwaliteit, toegankelijkheid en tests](./docs/roadmap/17-kwaliteit.md) | Testmatrix, WCAG AA, offline- en prestatietests, releasegate | v1.0 |

## Fase E — Spelsystemen, media en productie

De basis staat. Deze fase vult de avond aan met spelsystemen, opdrachtvormen, presentatie en productie. Dit is geen extraatje: zonder deze middelen is een echte avond niet te draaien. Daarom komt deze fase vóór de uitgave.

| # | Milestone | Levert | Release |
|---|-----------|--------|---------|
| 20 | [Spelsystemen en geld](./docs/roadmap/20-spelsystemen-en-geld.md) | Jokers, vrijstellingen, pasvragen, veiling, koffers, bommen, dilemma's, kas en jury | v1.0 |
| 21 | [Opdrachtvormen en bibliotheek](./docs/roadmap/21-opdrachtvormen.md) | Speurtocht, foto/video, push-the-button, biecht, molboekje, hints en 30+ voorbeelden | v1.0 |
| 22 | [Presentatie, media en sfeer](./docs/roadmap/22-presentatie-en-media.md) | Leader, muziek, ondertitels, molbrief, fotomuur, sfeer en rechten | v1.0 |
| 23 | [Productie en organisatie](./docs/roadmap/23-productie-en-organisatie.md) | Draaiboek, printcentrum, crew, grote groepen, leeftijd, locatie en noodplan | v1.0 |

Deze fase is het resultaat van een onderzoek naar Wie is de Mol?, De Mol (Vlaams) en The Mole (internationaal), inclusief opdrachten, terugkerende systemen en forums. De bevindingen zijn per milestone uitgewerkt. De bestaande milestones M06, M08, M09 en M14 krijgen de systeemhaken die ze nodig hebben.

## Fase F — Uitgave

Publiceren, delen en onderhouden. Dit is de laatste stap, niet de eerste plek waar de avond compleet moet zijn.

| # | Milestone | Levert | Release |
|---|-----------|--------|---------|
| 18 | [Hosting en releases](./docs/roadmap/18-hosting.md) | Cloudflare Pages, subdomein, CI/CD, versies en downloads | v1.0 |
| 19 | [Community en lancering](./docs/roadmap/19-community-en-lancering.md) | Licenties, bijdragen, launchchecklist en onderhoud | v1.0 |

v1.0 betekent de complete avond: de tools, de spelsystemen, de presentatie, de productie, de kwaliteit en pas daarna de uitgave. Dat is bewust een grote release. Een eerdere speelbare versie is een testrelease voor je eigen groep, geen publieke mijlpaal.

## Fase G — Laatste acceptatie

Deze fase komt na de release. Twee controles vragen om echte telefoons, een
echte wifi en een echte schermlezer. Ze stonden in M11, maar horen hier: pas
als de library uitkomt, zijn ze zinvol.

| # | Milestone | Levert | Release |
|---|-----------|--------|---------|
| 24 | [Laatste acceptatie](./docs/roadmap/24-laatste-acceptatie.md) | Netwerktest met twee telefoons en schermlezercontrole | na v1.0 |


