# M20 · Spelsystemen en geld

[← Kwaliteit](./17-kwaliteit.md) · [Roadmap](./index.md) · [Volgende: opdrachtvormen →](./21-opdrachtvormen.md)

> **Status:** Klaar · **Fase:** E, Spelsystemen · **Release:** v1.0
> **Afhankelijk van:** [M06](./06-test.md), [M08](./08-executie.md), [M14](./14-spelleider.md), [M15](./15-pakketten.md) · **Kan starten:** na M15

## Doel

De tools uit Fase C dekken de basis: een test, een executie, een timer, code,
een scherm. Wie de Nederlandse, Vlaamse en internationale versies al jaren
volgt, kent echter tientallen terugkerende systemen die daar doorheen lopen:
jokers, vrijstellingen, pasvragen, veilingen, geldkoffers, bommen, dilemma's
en een penningmeester. Die zijn geen aparte tool, maar een **laag** boven de
tools: ze beïnvloeden de test, de executie, de pot en de spelleider.

M20 bouwt die laag één keer, met één datamodel, zodat elk pakket ze kan
combineren zonder dat elke tool zijn eigen jokeradministratie krijgt.

## Waarom een eigen milestone

- De systemen zijn **cross-cutting**: een joker wordt verdiend in een opdracht,
  ingezet in de test en uitbetaald in de pot.
- Ze hebben **regels en randgevallen** die je niet los in een UI wilt stoppen:
  wat als een speler een joker inzet op een vraag die niet meetelt? Wat als de
  mol een vrijstelling wint? Wat als twee spelers dezelfde koffer kiezen?
- De onderzoeksronde liet zien dat elke serie zijn eigen varianten heeft. Een
  vaste set van twaalf systemen dekt 90% van de avonden; de rest komt via
  pakketcode of een eigen record.

## De systemen

| Systeem | Wat het doet | Waar het leeft |
|---------|--------------|----------------|
| **Joker** | Een extra punt, een extra goed antwoord of een geldwaarde; persoonlijk bezit, eventueel verhandelbaar | Test, opdracht, pot |
| **Groene vrijstelling** | De speler is veilig bij de eerstvolgende executie | Executie |
| **Zwarte vrijstelling** | De speler bepaalt wie afvalt, of is zelf één ronde beschermd | Executie |
| **Groepsvrijstelling** | Het winnende team blijft allemaal; de rest gaat naar de test | Executie, teamopdracht |
| **Pasvragen** | De speler slaat één of meer testvragen over zonder straf | Test |
| **Verdubbelaar** | De punten van één vraag tellen dubbel; vóór het antwoord inzetten | Test |
| **Inzet** | De speler zet punten of geld in op een vraag of een speler | Test, pot |
| **Veiling** | Spelers bieden op een kavel: een joker, een hint, een vrijstelling of informatie | Spelleider, geld |
| **Geldkoffers** | Koffers met bedragen; kiezen, ruilen, openen, stelen | Spelleider, pot |
| **Bom** | Een verkeerde keuze kost tijd of geld; de bom tikt zichtbaar of verborgen | Timer, opdracht |
| **Dilemma** | Twee slechte opties, of een keuze die iemand anders raakt | Opdracht, spelleider |
| **Penningmeester** | Iemand beheert de kas; geld tellen, wisselen, uitgeven, verantwoorden | Spelleider, pot |
| **Molboekje** | Elke ronde noteert een speler wie hij verdenkt; voedt de jury en de finale | Test, finale |
| **Jury** | De afgevallen spelers stemmen op de mol; de "tien mollen"-variant | Finale |
| **Finale** | Laatste test, laatste executie, de mol onthullen | Test, executie |
| **Team-PIN/QR-join** | Spelers joinen met een korte code of QR, zonder account | Lobby, host |
| **Live scorebord** | De stand, de pot en de afvallers live op de projector | Spelleider, schermen |

### Jokers

- Persoonlijk bezit in de sessie: `{ speler, aantal, waarde, verhandelbaar }`.
- Inzetten vóór het antwoord op een vraag; daarna niet meer.
- Effect: `+1 punt`, `+1 goed antwoord`, `+€ 250` of een eigen waarde.
- Een joker op een onbeantwoorde vraag telt niet en blijft behouden.
- Verhandelbaar: spelers kunnen ruilen of verkopen; de spelleider bevestigt en
  het logboek legt de transactie vast.
- De mol mag jokers bezitten en inzetten; de app verklapt niets.

### Vrijstellingen

- **Groen:** automatisch veilig bij de volgende executie; de spelleider ziet
  het, het publiek niet.
- **Zwart:** de eigenaar kiest wie afvalt in plaats van de ranglijst.
- **Groep:** alle leden van het winnende team zijn veilig; de rest gaat naar de
  test.
- **Koopbaar:** een vrijstelling kan in een veiling worden gekocht.
- Een vrijstelling verloopt aan het eind van de aflevering als hij niet is
  gebruikt; de configuratie kan hem langer laten staan.
- De mol kan een vrijstelling winnen. De executie moet dat aankunnen zonder
  de mol te onthullen.

### Geld

- Eén interne eenheid: **euro's**, als geheel getal. Geen floats.
- De pot is de som van wat de groep verdient; de kas is wat de penningmeester
  beheert; een teamkas is een subkas.
- Briefgeld en munten zijn **weergaven**, geen aparte waarden. Het
  printcentrum uit M23 maakt de biljetten.
- Een speler of team kan een **schuld** hebben; de kas kan niet onder nul,
  een schuld wel.
- Elke mutatie heeft een reden, een tijdstip en een actor.
- De veiling gebruikt dezelfde kas; een bod boven de kas is ongeldig.

## Nieuwe tool `Spellen`

Naast de bestaande tools komt één nieuwe ingebouwde tool, `### Spellen`, met
records per systeem. Zo blijft de grammar bij vier niveaus.

```text
# Opdrachten
## De veiling
### Spellen
Munteenheid => euro
Kas => groep
#### Joker: eerste joker
Aantal => 1
Waarde => 1 punt
Verhandelbaar => Ja
#### Koffer: koffer 3
Bedrag => 500
Open => Nee
#### Veiling: kavel 1
Kavel => Joker
Startbod => 100
Stap => 50
Gesloten => Nee
```

| Sleutel | Type | Default | Betekenis |
|---------|------|---------|-----------|
| `Munteenheid` | tekst | `euro` | Naam van de valuta in de UI |
| `Kas` | keuze `groep`, `team`, `speler` | `groep` | Wie het geld bezit |
| `PotDoel` | getal | uit spelleider | Doel van de pot |
| `Jokers` | ja/nee | `Nee` | Jokersysteem aan |
| `Vrijstellingen` | lijst | leeg | `Groen`, `Zwart`, `Groep` |
| `Pasvragen` | ja/nee | `Nee` | Pasvragen aan |
| `Verdubbelaars` | ja/nee | `Nee` | Verdubbelaars aan |
| `Inzet` | getal | `0` | Vast geldbedrag voor een inzet op één testvraag |
| `Veiling` | ja/nee | `Nee` | Veiling aan |
| `Koffers` | ja/nee | `Nee` | Geldkoffers aan |
| `Bommen` | ja/nee | `Nee` | Bommen aan |
| `Dilemmas` | ja/nee | `Nee` | Dilemma's aan |
| `Penningmeester` | tekst | leeg | Naam van de penningmeester |
| `Jury` | keuze `Nee`, `Afgevallen`, `TienMollen` | `Nee` | Wie de finale mede bepaalt |
| `Finale` | ja/nee | `Nee` | Finalemodus aan |

Records: `Joker`, `Vrijstelling`, `Koffer`, `Veiling`, `Bom`, `Dilemma`,
`Schuld`, `Transactie`. Elk record heeft minimaal een naam en een bedrag of
aantal.

## Regels en volgorde

1. **De spelleider is de baas.** Elk systeem kan handmatig worden toegepast;
   de automaat is een gemak, geen gevangenis.
2. **Eén bron per bedrag.** De pot, de kas en de testpunten zijn gescheiden;
   een joker kan punten of geld geven, maar nooit beide tegelijk.
3. **Geen stille correctie.** Elke wijziging is zichtbaar in het log en
   undo-baar zolang de sessie loopt.
4. **De mol is een speler.** Systemen mogen de mol niet automatisch uitsluiten
   of onthullen.
5. **Een systeem dat niet is aangezet, bestaat niet.** De UI toont geen
   jokerknop als jokers uit staan.
6. **Een ongeldige combinatie is een validatiefout.** Bijvoorbeeld: een
   veiling zonder kas, een verdubbelaar zonder punten, een jury zonder
   afgevallen spelers.

## UI

- Een **spelsystemen-paneel** in de spelleider: aan/uit, tellingen en de
  eerstvolgende stap.
- Een **bezit-paneel** per speler: jokers, vrijstellingen, pasvragen, geld.
- Een **kas-paneel**: pot, kas, teamkassen, schulden en de laatste mutaties.
- Een **veiling scherm**: kavel, hoogste bod, klok, biedingen.
- Een **koffer scherm**: koffers, openen, ruilen, stelen.
- Een **dilemma scherm**: twee deuren, keuzes, gevolgen.
- Een **jury scherm**: afgevallen spelers, stemmen, uitslag.
- Alles is met het toetsenbord te bedienen en heeft een tekstalternatief.

## Randgevallen

| Situatie | Gedrag |
|----------|--------|
| Joker op een onbeantwoorde vraag | Joker blijft behouden, met een melding |
| Twee spelers kiezen dezelfde koffer | De eerste keuze wint; de tweede moet opnieuw |
| Bod boven de kas | Bod geweigerd met uitleg |
| Mol wint een vrijstelling | Werkt; de executie toont niets bijzonders aan het publiek |
| Iemand verlaat de avond met een schuld | Schuld blijft in de kas staan; de spelleider kan kwijtschelden |
| Veiling zonder bieders | Kavel gaat naar de hoogste startbieder of terug naar de bank |
| Bom tikt af tijdens een andere tool | Alleen als de bom-timer loopt; de spelleider ziet het |
| Jury stemt op de mol | De stemmen zijn geheim; alleen de uitslag is zichtbaar |
| Finale zonder afgevallen spelers | Jury uit; finale gaat door met de overgebleven spelers |

## Acceptatiecriteria

- [x] Jokers zijn te verdienen, in te zetten, te ruilen en uit te betalen.
- [x] Groene, zwarte en groepsvrijstellingen werken in de executie.
- [x] Pasvragen, verdubbelaars en inzet werken in de test en zijn te loggen.
- [x] Een veiling met kas, biedingen, klok en hoogste bod is volledig te draaien.
- [x] Geldkoffers kunnen worden gekozen, geruild, geopend en gestolen.
- [x] Een bom kan tijd of geld kosten en is zichtbaar of verborgen.
- [x] Een dilemma toont twee opties en legt de gevolgen vast.
- [x] De penningmeester kan geld tellen, wisselen, uitgeven en verantwoorden.
- [x] Het molboekje en de jury leveren een uitslag zonder de mol voortijdig te onthullen.
- [x] Elk systeem is aan en uit te zetten; een uitgeschakeld systeem is onzichtbaar.
- [x] Elke mutatie is undo-baar en staat in het log.
- [x] `docs/tools/spellen.md` bevat alle sleutels, records en voorbeelden.
- [x] Minimaal drie voorbeeldpakketten gebruiken verschillende combinaties.

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Te veel systemen tegelijk | Spelers raken de tel kwijt | Per pakket maximaal drie actieve systemen aanraden |
| Geld en punten lopen door elkaar | Verkeerde stand | Gescheiden eenheden, één bron, duidelijke labels |
| De mol lekt via een systeem | Spel kapot | Geen automatische uitsluiting of onthulling |
| Regels verschillen per serie | Discussie | Alles configureerbaar; standaard de eenvoudigste variant |
| Te veel UI | Spelleider verdwaalt | Alles in één paneel, met "nu" bovenaan |

## Bronnen

Deze milestone is gebaseerd op de formats en de terugkerende elementen van de
Nederlandse, Vlaamse en internationale serie, aangevuld met fanforums en
publieke spelbeschrijvingen. De belangrijkste bronnen:

- [Wie is de Mol? — Wikipedia (NL)](https://nl.wikipedia.org/wiki/Wie_is_de_Mol%3F):
  test, executie, groen/rood scherm, vrijstelling, joker, zwarte vrijstelling,
  finale en tiebreak op tijd.
- [De Mol (TV series) — Wikipedia (EN)](https://en.wikipedia.org/wiki/De_Mol_(TV_series)):
  het format, de quiz van 20 vragen, de finale van 30 vragen en de mol die niet
  afvalt.
- [The Mole (American TV series) — Wikipedia (EN)](https://en.wikipedia.org/wiki/The_Mole_(American_TV_series)):
  de oorsprong van de missies, de pot en de executie.
- [Opdrachtenoverzicht Wie is de Mol? 2026](https://www.wieisdemol.com/widm28-overzicht-opdrachten):
  concrete opdrachten, geldbedragen en dilemma's per aflevering.
- [Opdrachtenoverzicht De Mol 2024](https://be.wieisdemol.com/dm2024-overzicht-opdrachten):
  verdubbelaars, vrijstellingen en de rol van een verantwoordelijke.
- [Realitynet-forum](https://realitynet.org/forum/):
  spelregels, varianten en discussie over wat wel en niet werkt.
- [Wie is de mol? Speluitleg en termen](https://www.lotuswritings.nl/wie-is-de-mol-speluitleg-termen):
  joker, groene en zwarte vrijstelling en de executie in gewone taal.
- [Wie is de mol? — Scouting Activiteitenbank](https://activiteitenbank.scouting.nl/component/k2/item/12272-wie-is-de-mol):
  penningmeester, pot en een complete avond voor een grote groep.

De bronnen zijn gebruikt als inventarisatie, niet als kopie. De app bouwt
eigen regels, eigen UI en eigen voorbeelden; de namen van de series zijn
alleen ter beschrijving gebruikt.

## Relaties

- [M06 — Test](./06-test.md): pasvragen, verdubbelaars, inzet en biecht.
- [M08 — Executie](./08-executie.md): vrijstellingen, jury en finale.
- [M14 — Spelleider](./14-spelleider.md): kas, pot en logboek.
- [M21 — Opdrachtvormen](./21-opdrachtvormen.md): de opdrachten waarin geld
  en jokers worden verdiend.
- [M23 — Productie](./23-productie-en-organisatie.md): briefgeld, koffers en
  materiaal.
