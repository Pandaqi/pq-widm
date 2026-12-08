# M04 · App, hub en sessies

[← Thema's](./03-themas.md) · [Roadmap](./index.md) · [Volgende: verbindingen →](./05-verbindingen.md)

> **Status:** Klaar · **Fase:** A, Fundament · **Release:** v0.1
> **Afhankelijk van:** [M01](./01-architectuur.md), [M03](./03-themas.md) · **Kan starten:** na M03

## Doel

De app voelt als één product, niet als een map met losse tools. Deze milestone bouwt de home, de rolscheiding, de sessielevenscyclus, de eerste-keer-onboarding, instellingen en de offline/PWA-laag. Na M04 kan iemand de app openen, een demo starten, een thema kiezen en een sessie hervatten — ook zonder internet.

## Wat er nu staat

M04 is klaar:

- de hub met doorgaan, demo, onboarding, tools zoeken, pakketten, archief en importeren;
- de startwizard van pakket tot controle, met 4–20 spelers, een mol en een thema;
- sessies in `localStorage`, inclusief starten, pauzeren, hervatten, afronden, heropenen, archiveren, dupliceren, opnieuw spelen, verwijderen en exporteren;
- import van een sessie, resultaat en rol zonder de hostsessie te overschrijven;
- de rollen spelleider, speler en scherm met een UX-guard en een nieuwe tab per rol;
- instellingen voor thema, grote tekst, beweging, geluid, wake lock en projectorveilige modus, plus opslaggebruik en alles wissen;
- een PWA-manifest en serviceworker voor de gehoste build, en een offline-tip in het losse bestand;
- de toegankelijkheidsbasis: skip-link, landmarks, één `h1` per pagina, focus naar de nieuwe `h1` en printregels.

Handmatig gecontroleerd: de hub, de demo, de startwizard, pauzeren en hervatten na een reload, de instellingen en de rolguard. De Playwright-tests dekken de rol-tabs, **Alles wissen**, de 320- en 640-px-layout, de printmedia, de skip-link, het losse bestand, de PWA offline en update, en de lobbyflow. De PWA installeren op een fysiek toestel, echte browserzoom en print op papier zijn handmatige controles in M24. De lobby en QR staan in M05. De schermstand (M07) en het draaiboek (M14) staan in hun eigen milestone. De brede kwaliteitsmatrix is in M17 gebouwd.

## Informatiearchitectuur

| Route | Doel | Wie |
|-------|------|-----|
| `/` | Hub: doorgaan, starten, pakketten, tools, importeren | iedereen |
| `/pakket/<id>/` | Pakket bekijken, spelers kiezen, starten | spelleider |
| `/spelleider/` | Draaiboek en bediening (M14) | spelleider |
| `/speler/` | Joinen, lobby, eigen tools | speler |
| `/rol/` | Privérolcheck met persoonlijke code of `.widm-rol` | speler |
| `/scherm/` | Projectieweergave | scherm |
| `/tool/<id>/` | Losse tool zonder sessie | iedereen |
| `/instellingen/` | Thema, geluid, data, opslag, info | iedereen |
| `/help/` | Snelstart, sneltoetsen, probleemoplossing | iedereen |

In de SPA en het losse bestand zijn dit hash-routes. In de site-build bestaat elke route als echt bestand en houdt de pagina zijn eigen pad; de router leest dat pad en werkt de geschiedenis bij zonder reload.

## Rollen

Het systeem kent drie gebruikersrollen. Ze zijn **niet** hetzelfde als de spelrol (mol of kandidaat); die komt in [M13](./13-mol-rollen.md).

| Rol | Ziet | Mag | Ziet nooit |
|-----|------|-----|------------|
| **Spelleider** | Alles: draaiboek, antwoorden, mol, resultaten, instellingen | Alles starten, pauzeren, overschrijven, exporteren | niets |
| **Speler** | Eigen lobby, toegewezen tools, eigen voortgang | Eigen antwoorden, chat, codes, rolcheck | De mol, andermans antwoorden, het draaiboek |
| **Scherm** | Alleen de projectieweergave | Niets; wacht op commando's | Bediening, namen van afvallers vóór de reveal |

### Rolwissel op één apparaat

- De spelleider kan "Open als scherm" kiezen; dat opent een **nieuw venster** of tab in de schermrol. Het huidige venster blijft spelleider.
- "Bekijk als speler" opent een nieuwe tab met een tijdelijke spelerssessie; handig om te testen.
- De rol staat in de URL (`?als=`) en in het sessiegeheugen, niet in een account.
- Een speler kan via de UI niet naar de spelleiderrol switchen: de knop ontbreekt en een hostroute toont de rolgrens. Wie zelf `?als=spelleider` in de URL zet, is technisch weer host; dat is de eerlijke UX-grens.

### Geen auth, wel grenzen

Er is geen account en geen server die rechten afdwingt. De scheiding is een **UX- en fatsoensgrens**, geen beveiligingsgrens. De documentatie zegt dat eerlijk: iemand die de code leest, kan bij de mol. Zie [M05](./05-verbindingen.md) voor de verwachtingen en [M17](./17-kwaliteit.md) voor de tests.

## Terminologie

Dezelfde persoon kan meerdere rollen hebben; de UI gebruikt steeds hetzelfde woord.

| Term | Betekenis |
|------|-----------|
| **Spelleider** | De rol die de avond bedient en alles ziet. In code en URL's `host`. |
| **Presentator** | De mens op het podium. Meestal dezelfde als de spelleider, maar niet per se. |
| **Host** | Technisch synoniem voor spelleider; alleen in code en ontwikkelaarsdocumentatie. |
| **Scherm** | De projectorrol; passief, wacht op commando's. |
| **Speler** | Deelnemer; kan kandidaat of mol zijn. |
| **Mol** | Geheime spelrol; alleen de spelleider en de mol kennen hem. |
| **Sessie** | Eén avond op één apparaat, inclusief pakketkopie, resultaten en log. |
| **Pakket** | Een `.widm`-bestand met spelers, opdrachten en tools. |
| **Thema** | Een `.widm-thema`-zip met tokens en assets. |

## Sneltoetsen

Deze lijst is globaal. Een tool mag alleen een toets gebruiken die hier staat of in zijn eigen documentatie; in een tekstveld gaan toetsen altijd naar het veld.

Deze set is nog niet gebouwd. In M04 werken de skip-link, Tab/Enter en de focus naar de nieuwe `h1`; de globale sneltoetsen komen met de tools die ze nodig hebben.

| Toets | Actie |
|-------|-------|
| `?` | Dit overzicht |
| `Esc` | Sluit het bovenste dialoog of menu; doet niets als er geen laag open is. |
| `Ctrl/Cmd + .` | Pauzeer of stop de actieve tool, met bevestiging. |
| `Ctrl/Cmd + K` | Zoeken in de hub |
| `E` | Exporteer de actieve sessie |
| `F` | Volledig scherm, waar de browser dat toestaat |
| `M` | Geluid aan/uit |
| `Spatie` | Volgende of start in timer, executie en schermen |
| `1`–`7` | Geluidsbord in de spelleider |
| `H` | Help |

## De hub

De home is één scrollbare pagina met een duidelijke hiërarchie:

1. **Merk en status** — naam, "Online. Je gegevens blijven op dit apparaat." en een offline-indicator.
2. **Doorgaan** — als er een recente sessie is: pakketnaam, status, tijd en de acties van die sessie.
3. **Starten** — de demo, een nieuw pakket via de wizard of importeren. De importkaart is ook de sleepzone voor `.widm`, `.widm-pakket`, `.widm-sessie`, `.widm-resultaat`, `.widm-thema` en `.widm-rol`. Bij een `.widm-pakket` met code volgt eerst de vertrouwensvraag.
4. **Alle tools** — een raster met zoekveld; elke tool opent ook los, zonder sessie.
5. **Pakketten** — geïmporteerde pakketten met spelers, opdrachten en tools; een codepakket toont zijn codehash.
6. **Archief** — gearchiveerde sessies, ingeklapt en nog exporteerbaar.
7. **Editor** — de link naar de vier editorstanden, als dat onderdeel in de build zit.
8. **Voettekst** — versie, online-status, hulp en de bronlink.

Een `.widm-resultaat` wordt alleen op de host samengevoegd; een `.widm-rol` opent alleen de rolcheck op het apparaat waar hij wordt geopend en komt nooit in de hostsessie. Zo blijft de volledige sessie van de spelleider gescheiden van wat een speler deelt.

Ontwerpregels:

- Eén duidelijke start: de demo of een eigen pakket; de wizard opent vanuit een geladen pakket.
- De hub werkt zonder sessie; een bezoeker mag eerst een losse timer proberen.
- Geen account- of nieuwsbriefblokken, geen cookiemelding, geen analytics.
- Een lege staat zegt wat je kunt doen, niet "geen data".

## Sessielevenscyclus

```text
nieuw → lobby → actief → gepauzeerd → afgerond → gearchiveerd
```

| Stap | Wat er gebeurt |
|------|----------------|
| **Nieuw** | Pakket gekozen, sessie nog niet gestart; spelers en mol kunnen worden aangepast |
| **Lobby** | Spelers joinen, scherm opent, spelleider controleert de opstelling |
| **Actief** | Draaiboek loopt; tools zijn in gebruik; autosave aan |
| **Gepauzeerd** | Timer staat stil, scherm toont "pauze", verbindingen blijven |
| **Afgerond** | Resultaten en pot staan vast; geen wijzigingen meer zonder "heropenen" |
| **Gearchiveerd** | Alleen-lezen, telt niet mee voor "doorgaan", blijft exporteerbaar |

In M04 zet de startwizard een nieuwe sessie meteen op **actief**. De statussen `nieuw` en `lobby` bestaan in het model. De joinflow staat in M05. Er is één actieve sessie per tab: een tweede sessie starten of hervatten pauzeert de vorige.

### Wat een sessie bewaart

- Een **kopie van de pakkettekst** en de **installatie-id/codeHash** op het moment van starten. De sessie is daarna niet afhankelijk van het bestand op schijf; een latere pakketupdate verandert de lopende sessie niet.
- De geparseerde instellingen, spelers, mol, thema en toolstatussen.
- Resultaten, pot, logboek en de gebruikte versie van de app.
- Een **schema-versie** en een **app-versie**, zodat een onvolledige of afwijkende sessie herkenbaar is.

### Acties

| Actie | Gedrag |
|-------|--------|
| **Hervatten** | Laatste sessie openen; de pakkettekst zit in de sessie. Ontbreekt een codepakket, dan waarschuwt de app en vraagt om dezelfde `.widm-pakket` opnieuw te importeren |
| **Opnieuw spelen** | Nieuwe sessie met hetzelfde pakket, lege resultaten, dezelfde spelers |
| **Dupliceren** | Kopie om te testen; beide sessies blijven bestaan |
| **Archiveren** | Alleen-lezen; verdwijnt uit "doorgaan" |
| **Verwijderen** | Expliciete bevestiging; nooit stil bij een update |
| **Exporteren** | `.widm-sessie` JSON met alles behalve thema-assets |
| **Importeren** | Sessie openen; de tekst zit erin, maar een codepakket moet lokaal geïnstalleerd zijn |
| **Resultaat importeren** | `.widm-resultaat` van één speler samenvoegen; nooit de sessie overschrijven |

De acties staan op de hub en in het archief. Een tweede sessie starten of hervatten pauzeert de vorige actieve sessie; er is één actieve sessie per tab.

## Startwizard

Vijf korte stappen, met een "alles klopt"-overzicht aan het eind:

1. **Pakket** — toont het gekozen pakket met spelers en opdrachten. De wizard start vanuit een geladen pakket of de demo.
2. **Spelers** — namen toevoegen en verwijderen; minimaal 4, maximaal 20; dubbele namen worden geweigerd.
3. **Mol** — zelf kiezen of willekeurig aanwijzen. De keuze is alleen zichtbaar op het spelleiderscherm en wordt nooit naar spelers gestuurd.
4. **Thema** — `basis`, `Klassiek`, `Trol Ontwaakt` of het nu actieve geïmporteerde thema. Het thema wordt bij **Start avond** toegepast.
5. **Controle** — aantal spelers, mol, thema, aantal opdrachten en of de code geladen is. Bij fouten in het pakket blijft **Start avond** uit.

De wizard bewaart niets voordat je op **Start avond** drukt. **Annuleer** laat bestaande sessies staan; er is nog geen aparte knop **Opslaan als concept**.

## Spelerjoin en lobby (M05)

Deze flow staat in M05. De spelleider opent de lobby en toont een **QR-code** en een korte code van 6 tekens. De speler opent de link, kiest de eigen naam uit de lijst en wacht op goedkeuring. De lobby toont wie er is. De spelleider kan een speler toelaten of weigeren. Een apparaat is één speler. Wil iemand met twee spelers op één telefoon, dan kan dat via **Wissel van speler** in de lobby. De lobby is de enige plek waar namen zichtbaar zijn voor andere spelers. Daarna ziet een speler alleen wat de tool nodig heeft.

## Schermstand (M07)

De rol **scherm** bestaat en **Open als scherm** opent een nieuw tabblad met die rol. Het scherm volgt in M05 de sessie via de kamer. De echte schermstand met scènes volgt in M07. De lijst hieronder is de doelstand voor M07.

- Opent in een nieuw venster, bij voorkeur op de projector.
- Vraagt fullscreen aan na een gebruikersactie; zonder toestemming blijft het een gewoon venster met een "Fullscreen"-knop.
- Verbergt de cursor na 2 seconden inactiviteit.
- Houdt het scherm wakker via Wake Lock; als dat niet mag, toont het een tip.
- Toont een verbindingsstatus en een "opnieuw verbinden"-knop.
- Bij een pagina-herlaad gaat de schermstand terug naar de laatste scène (via de sessie/verbinding).
- De schermstand heeft geen instellingen, geen mol, geen bediening.

## Eerste keer

Een nieuwe gebruiker ziet geen lange uitleg, maar drie korte stappen:

1. **Dit werkt offline.** "Je kunt dit bestand op je laptop zetten en op een plek zonder wifi gebruiken."
2. **Eén bestand is één avond.** "Pakketten zijn leesbare tekstbestanden; je kunt ze openen, aanpassen en delen."
3. **Jij houdt de regie.** "De spelleider start, pauzeert en onthult; spelers doen alleen hun eigen onderdeel."

Daarna: "Probeer de demo" of "Start met een leeg pakket". De uitleg is overslaanbaar en komt niet terug als de gebruiker hem één keer heeft gezien. Zowel de demo openen als overslaan markeert hem als gezien.

## Instellingen

| Groep | Instellingen |
|-------|--------------|
| **Weergave** | Thema, grote tekst, beweging |
| **Geluid** | Aan/uit, volume, testtoon |
| **Spel** | Wake lock, projectorveilige modus |
| **Data** | Aantal sessies, opslaggebruik, alle sessies exporteren, alles wissen |
| **Info** | Versie, wijzigingen, licenties, privacy, zelftest, hulp |

- Instellingen zijn **apparaatgebonden** en blijven bewaard.
- **Alles wissen** vraagt twee keer om bevestiging en verwijdert daarna alle sessies, concepten, thema's en instellingen van dit apparaat; de app herlaadt.
- **Exporteer alle sessies** downloadt één `.widm-sessie` per sessie.
- Er is geen account, geen sync en geen "inloggen".
- Taal staat op Nederlands; de selector is verborgen tot er een tweede taal is.

## PWA en offline

### Gehoste build

- `manifest.webmanifest`: naam, korte naam, start-URL, display `standalone`, themakleur, achtergrondkleur, 192/512-iconen.
- De serviceworker cachet de app-shell en statische chunks; de versie zit in de cachenaam.
- Bij een nieuwe versie: "Er is een update. Herladen?" De app herlaadt nooit stil tijdens een sessie. Een nieuwe serviceworker levert de prompt. Herladen en een echte release zijn handmatige controles in M24.
- Offline fallback: de app-shell, geen browserfout.
- De serviceworker wordt niet gebruikt in de single-file build.

De Playwright-test controleert offline herladen en de updateprompt op een lokale statische build. De installatie op een fysiek toestel is een handmatige controle in M24.

### Single-file build

- Geen serviceworker, geen externe fonts, geen externe afbeeldingen.
- De app detecteert `file://` en toont een kleine tip: "Je gebruikt het losse bestand. Je data blijft in deze browser."

### Installatie

Er is nog geen eigen installeerknop. De browser kan de gehoste app zelf aanbieden. Een test op een fysiek Android- of desktoptoestel staat in M24. Een aparte iOS-uitleg staat nog niet in de help.

## Printbasis

De basis staat in `src/app/app.css`:

- `@media print`: papierkleuren, geen achtergrond, geen schaduw en geen navigatie.
- Grote blokken krijgen `break-inside: avoid`.
- Het draaiboek, de spelerslijst, codekaarten en testvellen krijgen eigen printstijlen in [M14](./14-spelleider.md) en [M15](./15-pakketten.md).

De printmedia-regels zijn in Playwright gecontroleerd. Papier en kleur zijn handmatige controles in M24.

## Toegankelijkheid in de shell

De basis staat:

- Skip-link naar de hoofdinhoud.
- Landmarks (`header`, `nav`, `main`, `footer`) en één `h1` per pagina.
- Focus gaat naar de nieuwe `h1` bij een routewissel.
- Knoppen hebben tekst of een `aria-label`; iconen zijn nooit de enige betekenis.
- `prefers-reduced-motion` en een in-app override.
- Schermlezers krijgen statusupdates via een live region, niet via een plotselinge focusverplaatsing.

De skip-link, de focus naar de inhoud en Tab zijn getest. De volledige toetsenbordmatrix, de 48px-controle en de schermlezer staan in M24.

## Copy en toon

- Nederlands, informeel ("je"), direct, concreet.
- Geen jargon: "pakket" en "opdracht", niet "configuratie" of "instance".
- Een fout zegt wat er mis is én wat je kunt doen.
- Geen uitroeptekens in fouten; wel in een viering.
- Alle UI-teksten staan in tekstmodules per onderdeel of tool; de kern staat in `src/core/i18n/teksten/kern.ts`. Een andere taal is een losse, lazy catalogus. Een lintregel verbiedt losse Nederlandse strings in views.

## Het sessieformaat

- [x] **Het `.widm-sessie`-formaat.** Gebouwd in M02: het JSON-model met
  pakkettekst, installatie-id, codeHash, spelers, mol, thema, resultaten en
  log, plus een round-trip en Nederlandse diagnostiek. Zie
  [het sessieformaat](/formaten/sessie).
- [x] **Sessielevenscyclus en importeren in de app.** Bovenop het model uit
  M02: een sessie starten, hervatten, archiveren en verwijderen; importeren
  vraagt bevestiging als er al een sessie loopt; een resultaat of rol
  overschrijft nooit de hostsessie.

## Acceptatiecriteria

- [x] De hub werkt zonder sessie en biedt doorgaan, starten, demo, pakketten, tools en importeren.
- [x] `.widm-pakket`, `.widm-sessie`, `.widm-resultaat`, `.widm-thema` en `.widm-rol` volgen de importregels uit [M02](./02-pakketformaat.md). Een resultaat of rol overschrijft nooit de hostsessie.
- [x] De startwizard maakt een sessie met spelers, mol en thema, en toont een controleoverzicht.
- [x] De drie rollen zijn in de UI gescheiden. Een speler krijgt op een hostroute de rolgrens. Dit is geen beveiligingsgrens.
- [x] Een sessie hervatten werkt na refresh en na het sluiten van de tab. Een codepakket vraagt om dezelfde installatie als de code ontbreekt.
- [x] "Opnieuw spelen", dupliceren, archiveren en verwijderen werken met de juiste bevestiging.
- [x] De gehoste build heeft een manifest, een serviceworker en een offline fallback. Lokaal gecontroleerd.
- [x] De single-file build opent vanaf `file://` (Playwright). De PWA werkt offline en toont de updateprompt (Playwright). Installatie op een fysiek toestel is een handmatige controle in M24.
- [x] Een nieuwe serviceworker levert de updateprompt en de app herlaadt nooit stil. De prompt is getest. Herladen en een echte release zijn handmatige controles in M24.
- [x] Instellingen blijven bewaard.
- [x] "Alles wissen" vraagt twee keer om bevestiging en wist alle sessies, concepten, thema's en instellingen. De Playwright-test controleert dit.
- [x] De skip-link en de focus naar de inhoud werken met het toetsenbord. De volledige matrix en de 48px-controle staan in M24.
- [x] 320 px geeft geen horizontale scroll op de hub, de instellingen en de lobby.
- [x] 640 px geeft geen horizontale scroll. Dat dekt de layout van 200% zoom op een breed scherm. Echte browserzoom is een handmatige controle in M24.
- [x] Print verbergt de navigatie en houdt de inhoud zichtbaar (Playwright). Papier en kleur zijn handmatige controles in M24.
- [x] Alle UI-copy staat in de taalcatalogus. Geen losse strings in views. De app bouwt met één taal en laadt andere talen lazy (zie [docs/i18n.md](../i18n.md)).

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Rollen lijken beveiligd maar zijn dat niet | Verkeerde verwachting | Expliciet documenteren. Geen "beveiligd"-taal in de UI |
| Sessie raakt pakket kwijt | Avond niet te hervatten | Pakkettekst in de sessie opslaan |
| PWA-cache serveert een oude versie | Verwarrende bugs | Versie in cachenaam, updateprompt, nooit stil verversen |
| `file://`-opslag is geïsoleerd | Data lijkt verdwenen | Waarschuwen en exporteren aanbieden |
| Hub wordt een dashboard met te veel | Gebruiker verdwaalt | Eén primaire actie, rest achter "alle tools" |
| Rolwissel op één device is onduidelijk | Spelleider bedient per ongeluk spelersscherm | Nieuwe tab + duidelijke rolbadge |

## Relaties

- [M05 — Verbindingen](./05-verbindingen.md): vult de lobby, QR-join en schermverbinding.
- [M07 — Schermen](./07-schermen.md): vult de schermstand met scènes.
- [M14 — Spelleider](./14-spelleider.md): vult het draaiboek achter `/spelleider/`.
- [M16 — Documentatie](./16-documentatie.md): de snelstart en help.
- [M17 — Kwaliteit](./17-kwaliteit.md): offline-, PWA- en toegankelijkheidstests.
