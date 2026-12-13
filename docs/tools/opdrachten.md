# Opdrachten en opdrachtvormen

Je wilt een avond met meer dan een test en een timer. Een speurtocht door de
straat, een foto-opdracht, een knop waar iedereen op drukt, een vraag aan de
mol of een hint die je koopt. De app heeft voor elke vorm een eigen tool. De
vorm staat in de tool, het verhaal en de codes staan in je pakket.

De kortste route: kies een vorm uit de tabel, zet het blok in je pakket en open
de tool via **Home**. Elke pagina hieronder heeft een werkend voorbeeld dat je
kunt kopiëren.

## Wanneer gebruik je dit

- **Je zoekt een kant-en-klare opdracht.** Je kiest een vorm en past de tekst
  aan je groep aan.
- **Je wilt een werkend fragment in je pakket.** Je kopieert het voorbeeld en
  plakt het in je eigen tekst.
- **Je weet niet welke hulpmiddelen je nodig hebt.** De bibliotheek laat per
  vorm zien welke tools erbij horen.

## De vormen

| Vorm | Wat het doet | Tool | Pagina |
|------|--------------|------|--------|
| **Speurtocht** | Checkpoints met QR, GPS of een code | `### Speurtocht` | [Speurtocht](/tools/speurtocht) |
| **Foto** | Foto's inzamelen, beoordelen en één winnaar kiezen | `### Foto` | [Foto](/tools/foto) |
| **Video** | Korte video's inzamelen en beoordelen | `### Video` | [Video](/tools/video) |
| **Knop** | Iedereen drukt, de eerste wint | `### Knop` | [Knop](/tools/knop) |
| **Biecht** | Een korte biecht inspreken of filmen | `### Biecht` | [Biecht](/tools/biecht) |
| **Verhoor** | Vragen aan de mol, met of zonder leugens | `### Verhoor` | [Verhoor](/tools/verhoor) |
| **Molboekje** | Privé per speler wie je verdenkt | `### Molboekje` | [Molboekje](/tools/molboekje) |
| **Hints** | Hints kopen met punten, geld of een joker | `### Hints` | [Hints](/tools/hints) |

Een opdracht bevat één of meer tools. Je mag een speurtocht combineren met een
timer, of een foto-opdracht met een test. De volgorde in het pakket is de
volgorde waarin de spelleider ze opent. Staat de tool in een opdracht, dan
verschijnt bij de actieve opdracht in het spelleiderdraaiboek een knop **Open
...** naar de tool.

De zeven opdrachtvormen mogen maar één keer in een pakket staan. Zet je twee
`### Speurtocht`-blokken in hetzelfde bestand, dan meldt de editor
**DUBBELE_TOOL**. Gebruik één blok met meerdere checkpoints of opdrachten.

Deze tools draaien op het hostscherm of op de telefoon die de spelleider
vasthoudt. Er is nog geen aparte spelerroute of live synchronisatie tussen
apparaten. Foto's, video's en checkpointbewijzen blijven op dat toestel.

## De bibliotheek

De app heeft een opdrachtbibliotheek met **36 kaarten** in **10 categorieën**.
Dat zijn er ruim meer dan de **30** die de bibliotheek minimaal moet hebben.
Denk aan Zoeken, Denken, Samenwerken, Durven, Creatief, Sociaal, Fysiek, Geld,
Muziek en Kennis. Elke kaart heeft een titel, uitleg, duur, aantal spelers,
materiaal, moeilijkheid, begeleiding en een licentie.

Open de bibliotheek via **Home** en kies **Opdrachten**. Je kunt zoeken op
titel of tag en filteren op categorie. Bij elke kaart staat een knop **Bekijk
fragment**. Het fragment is een compleet opdrachtblok dat je zo in je pakket
plakt. Met **Kopieer heel pakket** krijg je een klein pakket met twee spelers en
een mol, zodat je de vorm meteen kunt proberen.

De bibliotheek is data, geen code. Een maker kan later een eigen kaart toevoegen
zonder de kern te wijzigen. De kaarten zijn eigen voorbeelden. Gebruik je een
vorm van iemand anders, zet dan de bron en de licentie op de kaart.

## Zo werkt een opdracht

Een opdracht begint met `## Naam`. Daarna volgt per tool een blok met `###` en
de naam van de tool. Een tool met meerdere soorten eigenschappen gebruikt
`#### Soort: naam`. Een tool met één soort eigenschap mag `#### naam` gebruiken.

```text
# Opdrachten
## De avond
### Speurtocht
Naam => Zoektocht
Modus => Code
Volgorde => start | finish

#### Checkpoint: start
Code => 4711
Tekst => Zoek het bord bij de ingang.

#### Checkpoint: finish
Code => 0000
Tekst => Terug bij de spelleider.
```

De editor controleert de namen en de verwijzingen. Een onbekende sleutel geeft
een waarschuwing. Een ontbrekende verplichte waarde geeft een fout. Los die
eerst op voordat je de avond start.

## Wat je vooraf regelt

- **Materiaal.** Een speurtocht heeft plekken en codes nodig. Foto en video
  vragen een telefoon met camera. De knop werkt op één gedeeld scherm.
- **Toestemming.** GPS en camera vragen om toestemming. Zonder toestemming
  blijft de code werken. Leg dat vooraf uit.
- **Opslag.** Foto's en video's blijven op het apparaat. De app uploadt niets.
- **Privacy.** Elk molboekje opent met een eigen pincode. De spelleider ziet
  alleen aantallen. De hoststand van het molboekje en de verborgen uitslag van
  de knop vragen om een hostcode. Zet `Hostcode => 1234` in `# Pakket`, dan
  staat de code vooraf vast. Zonder die regel kiest de eerste bezoeker hem.
  De code staat in het pakket. Deel het pakket niet met spelers als je de code
  geheim wilt houden. De pincode en de hostcode zijn grendels, geen
  versleuteling: de lokale opslag blijft technisch leesbaar.
- **Tijd.** Elke tool heeft een eigen duur. Zet de totale tijd in de timer van de
  opdracht als je die wilt bewaken.

## Technische details

De tools hebben een pure kern in `src/core/<tool>` en een view in `src/app`. De
stand staat per tool in `sessie.extra.opdrachten.<slot>`. Een herlaad leest
dezelfde stand terug. De schema's staan in `src/core/widm/schemas.ts`, de
voorbeelden in `src/core/widm/vorm.ts` en de bibliotheek in
`src/core/bibliotheek`.

De tests dekken de kern, het formaat, de sessie, de bibliotheek en de
documentatie. `bun run check:fast` controleert de types en de unit-tests.
`bun run docs:build` controleert de links, de ankers en elk voorbeeld.
