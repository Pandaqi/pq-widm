# M21 · Opdrachtvormen en bibliotheek

[← Spelsystemen](./20-spelsystemen-en-geld.md) · [Roadmap](./index.md) · [Volgende: presentatie →](./22-presentatie-en-media.md)

> **Status:** Klaar · **Fase:** E — Spelsystemen · **Release:** v1.0
> **Afhankelijk van:** [M10](./10-code.md), [M11](./11-portofoon.md), [M13](./13-mol-rollen.md), [M15](./15-pakketten.md) · **Kan starten:** na M15

## Doel

Een avond bestaat niet alleen uit een test en een timer. De beste opdrachten
gebruiken de ruimte, een telefoon, een foto, een stem, een fysieke knop of een
gesprek. M21 bundelt de vormen die in de Nederlandse, Vlaamse en internationale
series steeds terugkomen, plus de bibliotheek waarmee een organisator ze kan
hergebruiken.

De regel blijft: **de vorm is een tool, de inhoud is een pakket.** Een
speurtocht is een tool met locaties en checks; de verhalen, foto's en codes
komen uit het `.widm`-bestand.

M21 is gebouwd voor één gedeeld hostscherm of één telefoon die je rondgeeft. De
nieuwe tools hebben nog geen eigen spelerroute of live synchronisatie tussen
apparaten. De spelleider opent ze vanuit het draaiboek of via **Home**; spelers
gebruiken het toestel dat de spelleider vasthoudt. Foto's, video's en
checkpointbewijzen blijven lokaal op dat toestel.

## De vormen

| Vorm | Kern | Nieuwe tool of sleutel |
|------|------|------------------------|
| **Speurtocht** | Route met checkpoints, QR-codes of GPS-coördinaten | `### Speurtocht` |
| **Fotospeurtocht** | Opdrachten op locatie, foto als bewijs | `### Foto` |
| **Videospeurtocht** | Korte video als bewijs of als opdracht | `### Video` |
| **Push-the-button** | Iedereen heeft een knop; de eerste indrukker wint | `### Knop` |
| **Biecht** | Een speler stelt de mol één vraag; het antwoord is waar of niet | `### Biecht` |
| **Molboekje** | Per ronde opschrijven wie je verdenkt | `### Molboekje` |
| **Hints** | Hints kopen met punten of geld | `### Hints` |
| **Gesprek met de mol** | De mol geeft een tip, maar mag liegen | `### Biecht` |
| **Finale** | Laatste test, laatste vragen, de onthulling | `### Test` + `### Executie` |
| **Jury** | Afgevallen spelers stemmen | `### Executie` (M20) |

### Speurtocht

```text
# Opdrachten
## De zoektocht
### Speurtocht
Start => 52.0907, 5.1214
Eind => 52.0931, 5.1288
Radius => 30m
Volgorde => start | markt | brug | finish
HintKosten => 1

#### start
Locatie => 52.0907, 5.1214
Code => 4711
Tekst => Zoek het bord met de jaartallen.
#### markt
Locatie => 52.0912, 5.1230
Code => 1932
Hint => Tel de kramen aan de noordkant.
```

| Sleutel | Type | Default | Betekenis |
|---------|------|---------|-----------|
| `Start` | coördinaat | leeg | Beginpunt |
| `Eind` | coördinaat | leeg | Eindpunt |
| `Radius` | getal | `25` | Toegestane afstand in meter |
| `Volgorde` | lijst | bestandsvolgorde | Checkpoints |
| `Modus` | keuze `QR`, `GPS`, `Code`, `Foto` | `QR` | Hoe een checkpoint wordt gehaald |
| `HintKosten` | getal | `0` | Punten of geld per hint |
| `Timer` | duur | leeg | Optionele totale tijd |
| `Kaart` | ja/nee | `Nee` | Toon een eenvoudige kaart |

- QR-scannen gebeurt met de camera van de telefoon; geen externe app.
- GPS vraagt om toestemming en werkt alleen met een beveiligde context
  (`https` of `localhost`). Zonder toestemming valt de tool terug op een code.
- Een checkpoint is pas gehaald als de code klopt en de locatie binnen de
  radius is.
- De spelleider ziet de voortgang en kan een checkpoint handmatig vrijgeven.
- Geen verplichte locatieopslag: de app bewaart alleen "gehaald", niet de
  volledige route.

### Foto en video

- Opdracht: maak een foto of video die aan een omschrijving voldoet.
- Inzenden op het gedeelde toestel; de host bekijkt de inzendingen in een
  galerij op datzelfde toestel.
- Jurering: spelleider, publiek of allebei; cijfers 1–5 of een winnaar kiezen.
- Privacy: een inzending blijft lokaal of in de sessie; geen openbare upload.
- Bewaar limieten: maximaal 20 MB per inzending, maximaal 100 inzendingen. Een
  checkpointfoto heeft dezelfde grens van 20 MB.
- Een foto kan als bewijs dienen voor een checkpoint (modus `Foto`).
- Een opdracht met `Voor` accepteert alleen de genoemde speler. De app weigert
  een andere speler en een onbekende opdracht.

### Push-the-button

- Eén gedeeld scherm toont per speler een grote knop.
- De host start de ronde; de eerste die drukt, wint.
- Gelijktijdige drukken binnen 50 ms gelden als gelijk; de host beslist.
- De knop kan een vraag onthullen, een beurt geven of een straf opleggen.
- Elke speler kan ook een eigen toetsenbordtoets krijgen.
- Bij `Onthul => Nooit` opent alleen de host de uitslag, met de hostcode.

### Biecht en gesprek met de mol

- Eén speler (of iedereen) stelt de mol één vraag.
- De mol antwoordt met `Waar`, `Onwaar` of een kort tekstantwoord.
- De app toont alleen het antwoord, niet of de mol liegt.
- De spelleider bepaalt vooraf of de mol moet liegen, wisselt of vrij is.
- Een biecht kan punten kosten of een hint opleveren.
- Het gesprek kan tekst, audio of video zijn; tekst is de fallback.

### Molboekje

- Elke ronde noteert een speler één verdachte en een korte reden.
- Elk boekje opent met een eigen pincode van vier cijfers. Zonder die code
  blijven de notities en redenen weg; de spelleider ziet alleen aantallen.
- De hoststand opent met een hostcode. Zet `Hostcode => 1234` in het pakket,
  dan kan een speler de code niet als eerste claimen. De host kan alle pincodes
  vooraf zetten, zodat een speler geen open boekje kan claimen.
- De pincode en de hostcode zijn praktische grendels, geen versleuteling. De
  lokale opslag blijft technisch leesbaar.
- De laatste notitie voedt de jury en de finale.
- Een speler kan zijn eigen boekje exporteren als tekst.
- Geen automatische onthulling van de mol.

### Hints

- Een hint heeft een tekst, een moment en een prijs.
- De prijs is punten, geld of een joker.
- De speler koopt de hint op het hostscherm en de tekst verschijnt meteen.
- De hint kan een letter, een locatie, een code of een aanwijzing zijn.
- Een hint is nooit verplicht; de spelleider kan hem achter **Spelleider**
  gratis geven of terugbetalen.

## De bibliotheek

Naast de tools komt een **opdrachtbibliotheek**: kant-en-klare vormen met
materiaal, duur, aantal spelers, moeilijkheid en een voorbeeld. De bibliotheek
is data, geen code; een pakket kan een vorm kopiëren en aanpassen.

| Categorie | Voorbeelden |
|-----------|-------------|
| **Zoeken** | Speurtocht, GPS-route, QR-jacht, foto-opdracht, nachtelijke zoektocht |
| **Denken** | Raadsels, cryptogram, codekraken, logica, rebus, woordspel |
| **Samenwerken** | Teamopdracht, brug bouwen, blinddoek, touw, transport, memory |
| **Durven** | Hoogtevrees, donker, smaaktest, kou, vreemde opdracht |
| **Creatief** | Foto, video, toneel, lied, schilderij, verhaal, kostuum |
| **Sociaal** | Biecht, dilemma, onderhandeling, verraad, vertrouwensspel |
| **Fysiek** | Estafette, balans, mikken, sjouwen, tikkertje, hindernisbaan |
| **Geld** | Veiling, koffers, handel, inzet, markt, casinospel |
| **Muziek** | Raad het lied, playback, karaoke, geluidsbingo |
| **Kennis** | Quiz, actualiteit, geschiedenis, muziek, film, sport |
| **Groot** | 17–80 spelers, meerdere teams, meerdere presentatoren |
| **Klein** | 3–6 spelers, één kamer, één uur |

Elke bibliotheekkaart heeft:

- een titel, een korte uitleg en een voorbeeld;
- minimaal en maximaal aantal spelers;
- duur en benodigd materiaal;
- binnen of buiten;
- moeilijkheid en begeleidingsniveau;
- een `.widm`-fragment dat de vorm invult;
- een licentie en een bron als de vorm van iemand anders is.

De bibliotheek groeit na de release; een maker kan een eigen kaart toevoegen
zonder de core te wijzigen.

## Randgevallen

| Situatie | Gedrag |
|----------|--------|
| Geen camera of GPS | Terugvallen op code-invoer; duidelijke uitleg |
| Locatie geweigerd | Checkpoint blijft bereikbaar via code |
| Twee spelers drukken gelijk | Binnen 50 ms gelijk; host beslist |
| Foto te groot | Weigeren met uitleg en een compressiehint |
| Inzending zonder toestemming | De host kan verwijderen; niets gaat naar buiten |
| Hint gekocht maar niet geleverd | De host kan terugbetalen; logregel |
| Molboekje kwijt | Laatste opgeslagen versie uit de sessie |
| Biecht zonder antwoord | Telt als "geen antwoord"; geen automatische straf |
| Speurtocht buiten bereik | De code blijft werken; GPS is een gemak |

## Acceptatiecriteria

- [x] Een speurtocht met vier checkpoints, QR en code is volledig te draaien.
- [x] GPS werkt met toestemming en valt zonder toestemming terug op code.
- [x] Foto- en video-inzendingen zijn te bekijken, te beoordelen en te verwijderen.
- [x] Push-the-button kiest één winnaar, ook bij bijna gelijktijdige drukken.
- [x] Een biecht stelt een vraag, toont een antwoord en verraadt de mol niet.
- [x] Het molboekje is privé per speler en voedt de finale.
- [x] Hints zijn te kopen met punten, geld of een joker.
- [x] De bibliotheek bevat minimaal 30 kaarten in minimaal 8 categorieën.
- [x] Elke kaart heeft een werkend `.widm`-fragment dat de linter haalt.
- [x] `docs/tools/opdrachten.md` beschrijft alle vormen en sleutels.

## Bronnen

- [Opdrachtenoverzicht Wie is de Mol? 2026](https://www.wieisdemol.com/widm28-overzicht-opdrachten):
  speurtochten, dilemma's, geldkoffers en de opbouw per aflevering.
- [Opdrachtenoverzicht De Mol 2024](https://be.wieisdemol.com/dm2024-overzicht-opdrachten):
  verdubbelaars, knoppen, vrijstellingen en de rol van een verantwoordelijke.
- [Scouting Activiteitenbank — Wie is de mol?](https://activiteitenbank.scouting.nl/component/k2/item/12272-wie-is-de-mol):
  een complete avond met penningmeester, quiz en grote groepen.
- [MafiaWiki — The Mole](https://wiki.mafiascum.net/index.php?title=The_Mole):
  quiz, missies en eliminatie in een speelbare variant.

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Camera/GPS vraagt rechten | Opdracht stokt | Code-fallback en uitleg vooraf |
| Foto's en video's zijn groot | Opslag loopt vol | Limieten, compressie, lokaal verwijderen |
| Te veel vormen | Editor wordt onoverzichtelijk | Bibliotheek als aparte laag, niet in de grammar |
| Rechten van andermans formats | Juridische claim | Eigen voorbeelden, bron en licentie per kaart |
| Buitenopdracht bij slecht weer | Avond mislukt | Binnenalternatief per kaart |
| Grote groepen | Wachtrijen en chaos | Aantal spelers en begeleiding per kaart |

## Relaties

- [M10 — Code](./10-code.md): de invoer- en feedbackpatronen.
- [M11 — Portofoon](./11-portofoon.md): communicatie op afstand.
- [M13 — Mol en rollen](./13-mol-rollen.md): de biecht en het molboekje.
- [M20 — Spelsystemen](./20-spelsystemen-en-geld.md): jokers, geld en vrijstellingen.
- [M22 — Presentatie](./22-presentatie-en-media.md): foto, video en geluid.
- [M23 — Productie](./23-productie-en-organisatie.md): materiaal en locatie.
