# M25 · Menselijke acceptatie

[← Laatste acceptatie](./24-laatste-acceptatie.md) · [Roadmap](./index.md)

> **Status:** Open · **Fase:** G — Na de uitgave · **Release:** v1.0
> **Afhankelijk van:** [M18](./18-hosting.md), [M19](./19-community-en-lancering.md), [M24](./24-laatste-acceptatie.md)
> **Dit is de enige milestone met open taken.**

## Doel

Alles wat nog moet gebeuren, kan alleen door een mens. Deze pagina vraagt om een
account, een echt apparaat, echt papier, echte mensen of een juridische keuze.
De code, de tests en de documentatie zijn klaar. Wat hieronder staat, kun je in
één middag afvinken als je de spullen bij de hand hebt.

De automatische controle `bun run licenties:controleer` is al groen en staat
daarom niet als taak in deze lijst. Werk van boven naar beneden. De eerste twee
blokken moeten klaar zijn voordat de site publiek gaat. De rest mag in de week
van de lancering.

## 1. Voor je publiceert

- [ ] De GitHub-repository `Pandaqi/pq-widm` staat op openbaar. Controleer dat er
  geen sleutels of wachtwoorden in de historie staan.
- [ ] De licentie van de drie open fonts is bevestigd of het font is vervangen:
  OCR-A Extended, Xband Rough en HVD Poster. Zie [LICENTIES.md](https://github.com/pandaqi/pq-widm/blob/main/LICENTIES.md).
- [ ] De herkomst van de vingerafdruk-textuur en van `assets/bron/beelden/widm-papier.webp`
  is bevestigd, of die bestanden staan niet in de publieke build.
- [ ] De disclaimer staat op de site, in de README en in de app bij **Over dit project**.
- [ ] Er is een npm-account met tweestapsverificatie. De naam `@pandaqi/pq-widm`
  is vrij of de eigenaar van de scope is bekend.
- [ ] Er is een Cloudflare-account met een Pages-project `pq-widm`.

## 2. Cloudflare Pages koppelen

Kies één route. Route A is de GitHub-koppeling die je zelf in Cloudflare doet.
Route B gebruikt de workflow uit deze repository.

### Route A: GitHub-koppeling

- [ ] Koppel de repository aan Pages. Framework: **None**. Build:
  `bun install --frozen-lockfile && bun run build:site`. Output: `dist`.
- [ ] Voeg het eigen domein `widm.pandaqi.com` toe. Staat `pandaqi.com` bij
  Cloudflare, dan maakt Cloudflare de CNAME zelf. Anders: CNAME `widm` naar
  `pq-widm.pages.dev`.
- [ ] Wacht op het SSL-certificaat en test `https://` en `http://`.

### Route B: workflow

- [ ] Zet de repository-secrets `CLOUDFLARE_API_TOKEN` en `CLOUDFLARE_ACCOUNT_ID`.
- [ ] Start **Deploy** handmatig. Controleer dat de productie-job slaagt en dat
  een pull request een preview krijgt.
- [ ] Zonder secrets slaat de workflow de deploy over en blijft hij groen. Dat is
  de bedoelde route zolang Cloudflare nog niet is gekoppeld.

## 3. De live site controleren

- [ ] `https://widm.pandaqi.com/` geeft 200 en de juiste titel.
- [ ] `Content-Type` klopt voor HTML, JS, CSS, fonts en afbeeldingen.
- [ ] De demo start en de timer loopt.
- [ ] De service worker registreert en offline herladen werkt.
- [ ] `/tool/test/`, `/pakket/demo/` en `/rol/` bestaan. Een pakket-tool opent
  via de hub als hash-route.
- [ ] `sitemap.xml`, `robots.txt` en `og.jpg` zijn bereikbaar.
- [ ] De beveiligingsheaders staan erop. `_redirects` stuurt `/demo` door.
  `404.html` toont Nederlandse uitleg en een link naar de hub.
- [ ] Geen consolefouten en geen mislukte requests.
- [ ] De site werkt op een telefoon en op 320 pixels.
- [ ] `pq-widm.html` opent vanaf `file://` in Chrome, Firefox en Safari.
- [ ] De Open Graph-kaart toont goed in een linkvoorbeeld.

## 4. Eerste release en npm

- [ ] Zet `NPM_TOKEN` als repository-secret.
- [ ] Bij een beschermde `main`: sta de GitHub Actions-bot toe om te pushen.
  Zonder dat stopt de release na de build.
- [ ] Draai **Release** met `dry_run` aan. Controleer de drie bestanden en de
  checksum in het artifact.
- [ ] Draai **Release** met `major`. De eerste release is v1.0.0. Controleer de
  commit, de tag, de GitHub Release en de npm-pagina.
- [ ] Test `npx @pandaqi/pq-widm` op een schone machine.
- [ ] Test de rollback: promoveer in Cloudflare de vorige deployment en controleer
  dat de site terug is.
- [ ] Controleer de checksum van `pq-widm.html` uit de release.

## 5. Een echte avond

- [ ] Drie organisatoren draaien een avond. Niet het team zelf.
- [ ] Iemand zonder technische achtergrond start de demo in minder dan twee
  minuten.
- [ ] De demo duurt ongeveer 75 minuten.
- [ ] De top vijf van hun problemen is opgelost of gedocumenteerd.
- [ ] De demo en de drie meegeleverde pakketten zijn getest.

## 6. Netwerk met echte telefoons

- [ ] Twee fysieke telefoons chatten via de kamer.
- [ ] De wifi van één telefoon gaat uit. De app zegt **Geen verbinding** en het
  concept blijft staan.
- [ ] De wifi komt terug. Het wachtende bericht wordt verstuurd.
- [ ] Een bericht dat al bij de host was, komt niet dubbel aan.
- [ ] **Bij 1 van 2** wordt **Bij 2 van 2**.
- [ ] Een late joiner ziet precies `Geschiedenis` berichten met **Eerdere berichten**.
- [ ] Een groep zonder verbinding gaat op papier verder en voegt later samen.
- [ ] Twintig deelnemers met echte toestellen blijven werken.

## 7. Schermlezer en toetsenbord

- [ ] NVDA op Windows leest de berichtenlijst, de live region en de verzendknop
  voor.
- [ ] VoiceOver op iOS doet hetzelfde in de spelerweergave.
- [ ] De chat is volledig met het toetsenbord te bedienen.
- [ ] Op 320 pixels is er geen horizontale scroll en zijn de knoppen minstens
  48 pixels.
- [ ] Kleur en symbool zijn nooit de enige informatie.

## 8. Browser- en apparaatmatrix

- [ ] Chrome en Edge, laatste twee versies, op desktop.
- [ ] Firefox, laatste twee versies, op desktop.
- [ ] Safari, laatste twee versies, op desktop.
- [ ] iOS Safari 16 en nieuwer.
- [ ] Android Chrome, laatste twee versies.
- [ ] 320×568, 390×844, 768×1024, 1280×720 en 1920×1080.
- [ ] Muis, toetsenbord, touch en schermlezer.
- [ ] Wifi, 4G, vliegtuigmodus, client-isolatie en traag 3G.
- [ ] Opslag normaal, geblokkeerd, vol en in privémodus.

## 9. Offline en bestanden

- [ ] `dist/pq-widm.html` opent vanaf `file://` in Firefox.
- [ ] `dist/pq-widm.html` opent vanaf `file://` in Safari.
- [ ] Hetzelfde bestand opent vanaf een USB-stick op een schone laptop.
- [ ] Thema-assets uit IndexedDB werken offline.
- [ ] Een codepakket zonder netwerk werkt.
- [ ] Een codepakket met `fetch` toont een eerlijke fout.
- [ ] De losse build werkt op een schone machine.

## 10. Projector en schermen

- [ ] Het thema is leesbaar op 1280×720.
- [ ] Het thema is leesbaar op 1920×1080, vanaf drie meter.
- [ ] Het projectiescherm staat open en is verbonden.
- [ ] De timer van twintig minuten loopt exact op nul, ook na een verborgen tab.
- [ ] Alle timers staan op de duur van de avond.
- [ ] Geluid is getest, met alarm en spanning.
- [ ] Alle spelers staan in de lobby en de mol is gecontroleerd.
- [ ] De sessie is geëxporteerd of lokaal opgeslagen als back-up.
- [ ] De laptop staat op stroom of de batterij is ruim voldoende.
- [ ] Wifi of hotspot is gecontroleerd en de fallback is bekend.
- [ ] De noodknop is gevonden.

## 11. Print en papier

- [ ] Draaiboek, codekaarten, hintkaarten, testvel en QR-poster passen op A4.
- [ ] De QR is scanbaar met twee telefoons.
- [ ] Geen donkere vlakken die toner vreten.
- [ ] Pagina-einden vallen vóór grote blokken.
- [ ] Printen werkt vanuit Chrome, Firefox en Safari.

## 12. Prestaties op echte toestellen

- [ ] Eerste interactie op een mid-range telefoon met 4G binnen 2,5 seconde.
- [ ] CLS onder 0,1.
- [ ] Geen frame-drop bij een timer die vier keer per seconde tikt.
- [ ] Import van een pakket van 2.000 regels binnen 100 ms.
- [ ] Twintig deelnemers zonder geheugenexplosie.

## 13. Lancering

- [ ] De perskit staat klaar. Zie [Perskit](/perskit).
- [ ] De release is aangekondigd op de eigen site of blog en in de nieuwsbrief.
- [ ] De release is gedeeld in Nederlandstalige feest- en bordspelcommunities
  waar dat mag.
- [ ] Geen betaalde advertenties in de eerste ronde.
- [ ] De eerste twintig reacties zijn serieus beantwoord.
- [ ] De eerste week is dagelijks getriageerd.

## 14. Onderhoud daarna

- [ ] Afhankelijkheden zijn elk kwartaal bijgewerkt.
- [ ] De roadmap is elk kwartaal herzien en afgeronde milestones zijn gearchiveerd.
- [ ] Er is een back-up van de repository en van de releases.

## Bewijs

Schrijf bij elke afvinking de datum, het apparaat en de browser. Een korte
notitie of één screenshot is genoeg. Deze pagina is pas klaar als alle
checkboxen aan staan.

De checklists in de toolpagina's, zoals de projectorlijst bij Spelleider, zijn
voor elke avond. Ze zijn geen open projecttaak.

| Blok | Datum | Apparaten | Notitie |
|------|-------|-----------|---------|
| 1. Voor je publiceert | | | |
| 2. Cloudflare | | | |
| 3. Live site | | | |
| 4. Release en npm | | | |
| 5. Echte avond | | | |
| 6. Netwerk | | | |
| 7. Schermlezer | | | |
| 8. Matrix | | | |
| 9. Offline | | | |
| 10. Projector | | | |
| 11. Print | | | |
| 12. Prestaties | | | |
| 13. Lancering | | | |
| 14. Onderhoud | | | |

## Klaar als

- De site live staat op `https://widm.pandaqi.com` met HTTPS.
- De eerste release op GitHub en npm staat.
- Drie organisatoren een avond hebben gedraaid en de bevindingen zijn verwerkt.
- De netwerk-, schermlezer-, projector- en papiertest zijn afgevinkt.
- De roadmap geen andere open milestone meer heeft.

## Relaties

- [M18 — Hosting](./18-hosting.md): de workflows, de headers en de release.
- [M19 — Community](./19-community-en-lancering.md): de licenties en de bijdragepagina.
- [M24 — Laatste acceptatie](./24-laatste-acceptatie.md): de gebouwde groepen,
eigen portofoonkanalen en standen.
- [Kwaliteit en release](/release): de automatische poort die al groen is.
