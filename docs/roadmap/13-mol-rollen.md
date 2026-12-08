# M13 · Mol, rollen en geheimen

[← Hoofdkwartier](./12-hoofdkwartier.md) · [Roadmap](./index.md) · [Volgende: spelleider →](./14-spelleider.md)

> **Status:** Klaar · **Fase:** C — Tools · **Release:** v1.0
> **Afhankelijk van:** [M04](./04-app-en-sessies.md), [M06](./06-test.md) · **Kan starten:** na M06

## Doel

De avond draait om geheimen: wie is de mol, welke hint heeft iemand gekregen, welke stille opdracht moet iemand uitvoeren? Deze milestone geeft die geheimen een plek zonder dat ze voortijdig op het grote scherm of bij de verkeerde speler belanden.

Vier onderdelen:

1. **Rolcheck** — een speler kan privé zien of hij de mol is.
2. **Molpost** — anonieme vragen aan de mol, met de spelleider als tussenpersoon.
3. **Hints** — aanwijzingen die op het juiste moment vrijkomen.
4. **Geheime opdrachten** — individuele sabotage- of samenwerkingsopdrachten.

## Waarom voorzichtig

De bestaande tools zijn openbaar: iedereen ziet dezelfde timer, dezelfde schermen. Een rolcheck is anders. Eén verkeerde klik en de mol is bekend. Daarom:

- geen rolgegevens in het pakket dat spelers krijgen;
- geen namen op het projectiescherm;
- een bevestigingsstap voordat een rol wordt onthuld;
- een duidelijke "verberg weer"-knop;
- de spelleider kan de rolcheck altijd uitzetten.

## Configuratie

```text
### Mol
Naam => Geheimen
Rolcheck => Ja
Molpost => Ja
Hints => Ja
Hulpmiddelen => Ja
```

| Sleutel | Type | Default | Betekenis |
|---------|------|---------|-----------|
| `Naam` | tekst | `Geheimen` | Naam in het draaiboek |
| `Rolcheck` | ja/nee | `Ja` | Privérol onthullen |
| `Molpost` | ja/nee | `Ja` | Anonieme vragen aan de mol |
| `Hints` | ja/nee | `Ja` | Hints vrijgeven |
| `Hulpmiddelen` | ja/nee | `Ja` | Jokers/vrijstellingen bijhouden |
| `Codes` | getal | `1` | Aantal rolcodekaarten per speler |

## Rolcheck

### Hoe het werkt

Er zijn twee routes: online en offline. Beide geven een speler alleen de **eigen** rol; er bestaat geen bestand op het spelersapparaat met alle rollen.

**Online (aanbevolen)**

1. De spelleider opent de rolcheck en ziet per speler een **persoonlijke code** van 6 tekens.
2. De speler opent `/rol/`, typt de eigen code in en wacht op antwoord.
3. De app stuurt de code als intentie naar de host ([M05](./05-verbindingen.md)); de host controleert de code en stuurt alleen "mol" of "kandidaat" terug.
4. Het antwoord gaat nooit door de URL en nooit naar de projector; de speler kan het scherm direct verbergen.
5. De spelleider kan de code intrekken en opnieuw genereren.

**Offline**

- De host genereert per speler een `.widm-rol`-bestand of een printkaart met **alleen die rol**.
- De speler opent het bestand op het eigen apparaat, of leest de kaart in een dichte envelop.
- De 6-tekencode is in deze route alleen een label; de beveiliging is de persoonlijke overdracht, niet de code.
- Er is geen lokale lijst met alle rollen; wie zijn eigen bestand leest, ziet alleen zijn eigen uitkomst.

### Codes

- De code wordt afgeleid uit sessie-id + spelersnaam + een lokaal geheim, niet uit de naam alleen.
- De spelleider kan codes opnieuw genereren; oude codes vervallen.
- De code is geen wachtwoord: iemand die hem raadt, kan de host om een rol vragen. 6 tekens uit een ondubbelzinnig alfabet is voor een feest voldoende.
- De code staat nooit in de URL en nooit op de projector.
- De host bewaart de mapping code → speler → rol; een speler krijgt die lijst nooit.

### Print

Er zijn vier soorten kaarten, met een verschillende functie:

- **JoinKaart:** naam, 6-tekencode, korte instructie en scheurrand. Geen rol, geen "mol".
- **Rolkaart:** dichtgeplakt, met alleen de eigen uitkomst ("Jij bent de mol" of "Jij bent kandidaat"). Nooit een lijst met alle rollen.
- **Jokerkaart:** één kaart per joker in het grootboek, met de spelersnaam en de soort. Geen rol.
- **Vrijstellingskaart:** één kaart per vrijstelling, met dezelfde opbouw. Geen rol.

De spelleider kiest bij het printen welke set hij nodig heeft. De joinKaart gaat in de lobby of op tafel; de rolkaart gaat in een dichte envelop. De kaarten zijn A4 met snijlijnen en passen bij de printstijl van [M04](./04-app-en-sessies.md).

### Waarom niet gewoon een lijst?

Een lijst met "Noor = mol" is sneller, maar één blik op de laptop verpest de avond. De codekaart is een kleine moeite die het spel beschermt.

## Molpost

Een speler wil iets weten of zeggen tegen de mol, maar niet publiek. De molpost is een gerichte, anonieme inbox:

- De speler typt een vraag of mededeling.
- De spelleider ziet de vraag met de afzender (alleen op het spelleiderscherm).
- De spelleider kan antwoorden **als de mol**, of de vraag doorsturen naar de mol als die zelf reageert.
- De speler ziet het antwoord zonder te weten wie het stuurde.
- De geschiedenis is vluchtig; na de sessie verdwijnt hij.

Regels:

- Max. 3 vragen per speler per opdracht (instelbaar).
- Geen bijlagen in v1.1; tekst only.
- De spelleider kan een vraag verwijderen.
- Geen directe verbinding tussen speler en mol; alles gaat via de host, zodat de mol niet per ongeluk zijn identiteit verraadt.
- De molpost is geen chat; het is een brievenbus.

## Hints

Hints zijn aanwijzingen die op het juiste moment vrijkomen.

```text
Hint => Kijk naar de jaartallen op de poster.
Opdracht => Het gemeentehuis
Na => 10m
Voor => Iedereen
Kosten => 0

Hint => De kluis begint met 19.
Opdracht => Het gemeentehuis
Na => 15m
Voor => Noor
Kosten => 1
```

| Sleutel | Type | Default | Betekenis |
|---------|------|---------|-----------|
| `Hint` | tekst | verplicht | De hint |
| `Opdracht` | tekst | huidige opdracht | Waar de hint bij hoort |
| `Na` | duur | leeg | Automatisch na deze tijd |
| `Voor` | tekst | `Iedereen` | `Iedereen` of een spelersnaam |
| `Kosten` | getal | `0` | Aantal jokers dat de hint kost |
| `Onthul` | keuze `Automatisch`, `Handmatig` | `Automatisch` | Vrijgeven op tijd of door de host |
| `Geluid` | ja/nee | `Nee` | Geluid bij vrijgave |

- Een hint verschijnt op het apparaat van de speler, niet op de projector.
- De spelleider kan een hint vroeger vrijgeven of overslaan.
- Een hint met `Kosten` vraagt om bevestiging; de joker wordt afgetrokken.
- Gemiste hints blijven beschikbaar in het draaiboek; ze verdwijnen niet stil.

## Geheime opdrachten

Een individuele opdracht voor één speler: saboteren, iets laten verdwijnen, een gesprek sturen, een voorwerp verplaatsen.

```text
Geheim => De klok terugdraaien
Voor => Noor
Tekst => Zorg dat de timer minstens één minuut te vroeg stopt zonder dat iemand het merkt.
Beloning => 1 joker
Straf => Geen
Onthul => Handmatig
```

| Sleutel | Type | Default | Betekenis |
|---------|------|---------|-----------|
| `Geheim` | tekst | verplicht | Naam/id |
| `Voor` | tekst | verplicht | Speler |
| `Tekst` | tekstblok | verplicht | De opdracht |
| `Beloning` | tekst | leeg | Joker, punt, vrijstelling, eigen keuze |
| `Straf` | tekst | leeg | Wat er gebeurt bij mislukken |
| `Onthul` | keuze `Handmatig`, `BijStart` | `Handmatig` | Wanneer de speler hem ziet |

De status (`Open`, `Geslaagd`, `Mislukt`) staat **in de sessie**, gekoppeld aan de naam van het `Geheim`-record. Het `.widm`-bestand bevat alleen de opdracht en blijft onveranderlijk; de spelleider werkt de status tijdens de avond bij. Hetzelfde geldt voor rolcodes: die worden door de host gegenereerd en horen bij de sessie, niet bij het pakket.

- De speler ziet de opdracht op het eigen apparaat, met een "Ik heb het gedaan"-knop (die alleen de status markeert, niet liegt).
- De spelleider bevestigt het resultaat; de speler kan niet zelf een beloning toekennen.
- Een geheime opdracht verschijnt nooit op de projector.
- Bij een gemiste opdracht blijft de status `Open`; de spelleider kan hem sluiten.

## Jokers en vrijstellingen

Een eenvoudig grootboek:

- De spelleider kent per speler een aantal jokers en vrijstellingen toe.
- Een speler kan een joker inzetten bij de test (M06) of voor een hint. De test vraagt de host om de joker af te boeken.
- Een vrijstelling beschermt één keer tegen executie (M08). De host kiest de speler veilig en de start van de ceremonie boekt de vrijstelling af.
- Elke mutatie heeft een reden en een logregel.
- Printbare kaartjes zijn beschikbaar; digitaal is de admin, papier is de sfeer.

## Privacy en grenzen

- De rolcheck en geheime opdrachten zijn **UX-geheimen**, geen cryptografie. Een technische speler kan de sessie inspecteren.
- De host ziet alles; de projector ziet niets.
- Na de sessie worden codes en geheimen niet geëxporteerd, tenzij de spelleider expliciet "inclusief geheimen" kiest.
- Bij een gedeeld apparaat: altijd "verberg" en een nieuwe code.
- Geen e-mail, geen push, geen account.

## UI en toegankelijkheid

- Rolcheck: grote tekst, hold-to-reveal, trilhaar (indien ondersteund), "Verberg" altijd zichtbaar.
- Codes zijn groot genoeg om over te typen; geen hoofdlettergevoeligheid.
- Molpost: eenvoudige lijst met vraag/antwoord; geen chatbubbels die verkeerd interpreteren.
- Hints: een kaart met tijdlijn; "nog niet vrijgegeven" is duidelijk.
- Geheime opdrachten: één kaart per opdracht, met status en een duidelijke instructie.
- Alles met toetsenbord; kleur is nooit het enige signaal.

## Randgevallen

| Situatie | Gedrag |
|----------|--------|
| Verkeerde code | "Deze code hoort niet bij een speler"; geen hint welke naam wel |
| Code van een andere sessie | Geweigerd; sessie-id matcht niet |
| Speler opent rolcheck op een gedeeld scherm | Waarschuwing + hold-to-reveal |
| Molpost zonder host | "De spelleider is niet verbonden"; bericht blijft concept |
| Hintkosten te hoog | Hint niet vrijgegeven; uitleg |
| Speler is verwijderd | Codes vervallen; geheimen blijven in het log |
| Twee keer dezelfde code | Tweede apparaat krijgt dezelfde rol; de spelleider kan de code vervangen |
| Projector toont per ongeluk een geheim | Alleen via een expliciete "toon op scherm"-actie, met bevestiging |

## De rolbestanden

- [x] **Het `.widm-rol`-formaat.** Gebouwd in M02: één persoonlijke rol per
  bestand, met sessie, verloop en een controle die bij een fout nooit de
  juiste naam of rol noemt. Zie [het rolformaat](/formaten/rol).
- [x] **JSON-export/import van rollen.** Gebouwd in M02: JSON is een export
  van de tekstvorm; standaard bevat het bestand geen codes of geheimen.
- [x] **De rolcheck in de app.** Bovenop het model uit M02: een speler opent
  zijn persoonlijke bestand of typt zijn code, ziet alleen zijn eigen rol en
  krijgt bij een verkeerde of verlopen code geen hint over de juiste naam.

## Acceptatiecriteria

- [x] Een speler kan met een code privé zien of hij de mol is, zonder dat de naam op de projector komt.
- [x] Codes zijn per speler uniek en kunnen opnieuw worden gegenereerd.
- [x] De rolcheck werkt online én offline via een persoonlijk bestand of kaart, zonder alle rollen op het spelersapparaat.
- [x] Molpost bezorgt vragen en antwoorden zonder de mol te onthullen.
- [x] Hints komen op tijd of handmatig vrij, met de juiste ontvanger en kosten.
- [x] Geheime opdrachten zijn alleen voor de juiste speler zichtbaar en hebben een status.
- [x] Jokers/vrijstellingen zijn te muteren met een logregel.
- [x] De molpostlimiet telt per speler per opdracht en de host kan de opdracht wisselen. Bij de start staat de eerste opdracht van het pakket klaar.
- [x] Het paneel legt uit waarom een betaalde hint niet vrijkomt, met de betaler en het tekort.
- [x] Nieuwe rolcodes vragen eerst om bevestiging.
- [x] Printbare joker- en vrijstellingskaarten komen uit het grootboek, één kaart per token.
- [x] Een testjoker kost een joker uit het grootboek en stopt zonder joker. Buiten een actieve test kost hij niets.
- [x] Een vrijstelling in de executie verlaagt de teller bij de start en zet de speler veilig.
- [x] Het vrijstellingsblok verschijnt alleen als de executieconfiguratie een vrijstelling kent.
- [x] Het exportbestand bevat standaard geen codes of geheimen.
- [x] Alles is met toetsenbord en op 320 px te bedienen.
- [x] `docs/tools/mol.md` bevat alle sleutels en printvoorbeelden.

## Bewijs

De molsessie staat in `extra.molSessie` en heeft een eigen paneel in de
spelleider. Spelers zien hun rol, hints, geheimen en tellers via de projectie.
De losse `/rol`-pagina controleert een code online of leest een `.widm-rol`-
bestand. De gewone sessie-export laat codes en geheimen weg, met een aparte
knop om ze wel te bewaren.

De acceptatietests staan in `tests/mol-kern.test.ts`, `tests/mol-sessie.test.ts`
en `tests/mol-docs.test.ts`. Ze dekken de opdrachtwissel, de betaalgegevens, de
testjoker, de executievrijstelling en de joker- en vrijstellingskaarten. De
browserflow staat in `e2e/m13-mol.spec.ts` en controleert de rolcheck, de
molpost en de layout op 320 px. `e2e/m13-paneel.spec.ts` test de opdrachtkeuze,
de betaaluitleg, de bevestiging van nieuwe codes, de testjoker tijdens een
actieve test en de vrijstellingsregel in het paneel.

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Mol lekt via een scherm | Spel kapot | Hold-to-reveal, geen projector, verbergknop |
| Code te makkelijk | Speler raadt andermans rol | 6 tekens, sessiegebonden, opnieuw genereren |
| Te veel geheimen | Spelleider verliest overzicht | Draaiboekstatus, log, één scherm |
| Hints komen te laat | Speler mist een aanwijzing | Tijdlijn en handmatige vrijgave |
| Jokeradministratie klopt niet | Oneerlijk gevoel | Grootboek met reden en undo |
| Rolcheck geeft schijnveiligheid | Verkeerde verwachting | Eerlijke uitleg in de docs |

## Open beslissingen

| Vraag | Default |
|-------|---------|
| Aantal rolcodes | 1 per speler |
| Molpost-limiet | 3 per opdracht |
| Hints standaard automatisch | Ja, als `Na` is ingevuld |
| Geheimen in export | Nee |
| Jokers digitaal | Ja, plus printbare kaartjes |

## Relaties

- [M06 — Test](./06-test.md): jokers en de molsleutel.
- [M08 — Executie](./08-executie.md): vrijstellingen en de molregel.
- [M14 — Spelleider](./14-spelleider.md): het draaiboek toont hints en geheimen.
- [M16 — Documentatie](./16-documentatie.md): printbare codekaarten en uitleg.
