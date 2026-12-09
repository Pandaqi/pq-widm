# M24 · Laatste acceptatie

[← Community en lancering](./19-community-en-lancering.md) · [Roadmap](./index.md)

> **Status:** Te doen · **Fase:** G — Na de release · **Release:** na v1.0
> **Afhankelijk van:** [M19](./19-community-en-lancering.md) · **Kan starten:** als de library uitkomt

## Doel

Alles wat een echt apparaat, een echte projector, papier of een schermlezer
nodig heeft, staat hier. De oude milestones verwijzen alleen nog naar deze
pagina. Zo hoeft niemand M06, M09, M11 of M17 opnieuw te openen om een
handmatige controle af te vinken.

## Netwerk, projector en papier

### Netwerk en herstel

- [ ] Twee fysieke telefoons chatten via de kamer.
- [ ] De wifi van één telefoon gaat uit. De app zegt **Geen verbinding** en het
  concept of het bericht blijft staan.
- [ ] De wifi komt terug. Het wachtende bericht wordt verstuurd.
- [ ] Een bericht dat al bij de host was, komt niet dubbel aan.
- [ ] De ontvangstbevestiging klopt: **Bij 1 van 2** wordt **Bij 2 van 2**.
- [ ] Een late joiner ziet precies `Geschiedenis` berichten met de markering
  **Eerdere berichten**.

### Meerdere groepen

Dit punt komt uit [M23](./23-productie-en-organisatie.md). De productie plant
de groepen. De live koppeling volgt hier.

- [ ] Elke groep heeft een eigen kanaal.
- [ ] Elke groep heeft een eigen stand die een andere groep niet overschrijft.
- [ ] De host ziet alle groepen naast elkaar.
- [ ] Een groep zonder verbinding gaat op papier verder en voegt later samen.

### Schermlezer en toetsenbord

- [ ] NVDA op Windows leest de berichtenlijst, de live region en de
  verzendknop voor.
- [ ] VoiceOver op iOS doet hetzelfde in de spelerweergave.
- [ ] De chat is volledig met het toetsenbord te bedienen.
- [ ] Op 320 pixels is er geen horizontale scroll en blijven de knoppen
  minstens 48 pixels.
- [ ] De kleur en het symbool zijn nooit de enige informatie.

### Browser- en apparaatmatrix

- [ ] Chrome en Edge, laatste twee versies, op desktop.
- [ ] Firefox, laatste twee versies, op desktop.
- [ ] Safari, laatste twee versies, op desktop.
- [ ] iOS Safari 16 en nieuwer.
- [ ] Android Chrome, laatste twee versies.
- [ ] 320×568, 390×844, 768×1024, 1280×720 en 1920×1080.
- [ ] Muis, toetsenbord, touch en schermlezer.
- [ ] Wifi, 4G, vliegtuigmodus, client-isolatie en traag 3G.
- [ ] Opslag normaal, geblokkeerd, vol en in privémodus.
- [ ] Twintig deelnemers met echte toestellen.

### Offline en bestanden

- [ ] `dist/pq-widm.html` vanaf `file://` in Firefox.
- [ ] `dist/pq-widm.html` vanaf `file://` in Safari.
- [ ] Hetzelfde bestand vanaf een USB-stick op een schone laptop.
- [ ] Thema-assets uit IndexedDB werken offline.
- [ ] Een codepakket zonder netwerk werkt.
- [ ] Een codepakket met `fetch` toont een eerlijke fout.
- [ ] De single-file build werkt op een schone machine.

### Projector en schermen

- [ ] Thema geladen en leesbaar op 1280×720.
- [ ] Thema geladen en leesbaar op 1920×1080, vanaf drie meter.
- [ ] Projectiescherm open en verbonden.
- [ ] Timer van twintig minuten loopt exact op nul, ook na een verborgen tab.
- [ ] Alle timers staan op de duur van de avond.
- [ ] Geluid getest, met alarm en spanning.
- [ ] Alle spelers in de lobby en de mol gecontroleerd.
- [ ] Sessie geëxporteerd of lokaal opgeslagen als backup.
- [ ] Laptop op stroom of de batterij is ruim voldoende.
- [ ] Wifi of hotspot gecontroleerd en de fallback bekend.
- [ ] Noodknop gevonden.

### Print en papier

- [ ] Draaiboek, codekaarten, hintkaarten, testvel en QR-poster op A4.
- [ ] QR scanbaar met twee telefoons.
- [ ] Geen donkere vlakken die toner vreten.
- [ ] Pagina-einden vóór grote blokken.
- [ ] Printen vanuit Chrome, Firefox en Safari.

### Prestaties op echte toestellen

- [ ] Eerste interactie op een mid-range telefoon met 4G binnen 2,5 seconde.
- [ ] CLS onder 0,1.
- [ ] Geen frame-drop bij een timer die vier keer per seconde tikt.
- [ ] Import van een pakket van 2.000 regels binnen 100 ms.
- [ ] Twintig deelnemers zonder geheugenexplosie.

### Releasegate

- [ ] `bun run check` is groen.
- [ ] De demo-avond en de twee-contextentest zijn groen.
- [ ] De docs-linkcheck en de voorbeeldcontrole zijn groen.
- [ ] De changelog en de versie kloppen.
- [ ] Er is een backup of rollback van de vorige release.

## Bewijs

Vul de datum, de apparaten en de browsers in bij de release. Een screenshot of
korte notitie per controle is genoeg. Deze pagina is pas klaar als alle
checkboxen aan staan. De oude milestones verwijzen hierheen en hebben zelf
geen open handmatige controle meer.

## Relaties

- [M11 — Portofoon](./11-portofoon.md): de tool en de twee uitgestelde punten.
- [M17 — Kwaliteit](./17-kwaliteit.md): de algemene kwaliteitsgate en de
  toegankelijkheidsbasis.
- [M19 — Community en lancering](./19-community-en-lancering.md): de release
  waarna deze controle volgt.
- [M23 — Productie en organisatie](./23-productie-en-organisatie.md): de
  planning en het overgedragen punt per groep.
