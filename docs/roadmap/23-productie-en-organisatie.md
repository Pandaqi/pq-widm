# M23 · Productie en organisatie

[← Presentatie](./22-presentatie-en-media.md) · [Roadmap](./index.md) · [Volgende: hosting →](./18-hosting.md)

> **Status:** Klaar · **Fase:** E — Spelsystemen · **Release:** v1.0
> **Afhankelijk van:** [M14](./14-spelleider.md), [M15](./15-pakketten.md) · **Kan starten:** na M15

## Doel

De app is maar de helft van de avond. De andere helft is: briefgeld printen,
enveloppen vullen, een draaiboek met tijden en materialen, vrijwilligers
aansturen, een locatie regelen, nadenken over weer en EHBO, en op tijd
beginnen. M23 maakt van die productie een **eerste-klas burger** in het
systeem.

Deze milestone is vooral voor de organisator die geen programmeur is en die
één keer per jaar een avond voor 20, 40 of 80 mensen draait.

## De onderdelen

| Onderdeel | Wat het levert |
|-----------|----------------|
| **Draaiboek** | Tijdlijn met tijd, opdracht, materiaal, wie en opzet |
| **Printcentrum** | Briefgeld, jokers, vrijstellingen, enveloppen, molboekjes, testformulieren |
| **Materiaallijst** | Alles wat je nodig hebt, per opdracht, met aantallen |
| **Crew** | Rollen, taken en telefoonnummers voor vrijwilligers |
| **Locatie** | Binnen/buiten, weer, bereikbaarheid, vergunning, EHBO |
| **Groepen** | 17–80 spelers, meerdere teams, meerdere presentatoren |
| **Leeftijd** | Varianten voor 8–12, 12–16, 16+, 18+, familie |
| **Budget** | Inkoop, kosten, pot en dekking |
| **Proefdraaien** | Generale repetitie en checklist |
| **Logboek** | Wat er gebeurde, wat er misging, wat je volgende keer anders doet |

## Draaiboek

Het draaiboek uit [M14](./14-spelleider.md) is de live-versie. M23 voegt de
**voorbereiding** toe:

```text
# Opdrachten
## Het gemeentehuis
Tijd => 20m
Materiaal => 4 enveloppen | 1 kluis | 2 sleutels
Crew => Tiamo (spelleider) | Noor (camera)
Opzet => >
  Zet de kluis in de hal. Leg de enveloppen bij de balie.
  Test de code voordat de spelers binnenkomen.
Reserve => >
  Bij regen: gebruik de gang in plaats van de tuin.
```

| Sleutel | Type | Betekenis |
|---------|------|-----------|
| `Tijd` | duur | Geplande duur |
| `Materiaal` | lijst | Nodig materiaal |
| `Crew` | lijst | Wie helpt |
| `Opzet` | tekstblok | Stappen voor de voorbereiding |
| `Reserve` | tekstblok | Alternatief bij regen of uitval |
| `Checklist` | lijst | Afvinklijst vóór de start |
| `Print` | lijst | Wat geprint moet worden |

Het draaiboek is te printen als één overzicht: tijd, opdracht, materiaal,
crew en opzet. De app maakt ook een klein "pocket"-formaat voor de
spelleider.

## Printcentrum

Eén pagina waar de organisator alles downloadt en print:

| Item | Formaat | Bijzonderheden |
|------|---------|----------------|
| **Briefgeld** | A4 | Briefjes van €50, €100, €250, €500 met snijdlijnen |
| **Jokers** | A4 | 8 per vel, met een unieke code |
| **Vrijstellingen** | A4 | Groen, zwart, groep |
| **Enveloppen** | A4 | Voor hints, molbrief en opdrachten |
| **Molboekjes** | A5 | Eén per speler, met naam en ronde |
| **Testformulieren** | A4 | Voor de papieren modus |
| **Naamkaartjes** | A4 | Voor spelers en crew |
| **Bordjes** | A4 | "De test", "De executie", richtingaanwijzers |
| **Checklist** | A4 | Draaiboek en materiaal |

- Elke print gebruikt het actieve thema en de pakketkleuren.
- Een print heeft altijd een snij- en vouwhint.
- Geen persoonlijke gegevens op een print tenzij de organisator dat kiest.
- De app print niet zelf. Hij opent een printbare pagina.
- Een print kan een QR-code bevatten naar de digitale rol of hint.

## Grote groepen

| Grootte | Aanpak |
|---------|--------|
| 3–6 | Eén groep, één spelleider, geen crew nodig |
| 7–16 | Twee teams, één spelleider, één helper |
| 17–40 | Vier teams, meerdere spelleiders, duidelijke locaties |
| 41–80 | Acht teams, een hoofdspelleider per locatie, een centrale host |
| 80+ | Alleen met een draaiboek, crew en een centrale techniek |

- Meerdere presentatoren: de host kan een tweede bediening openen met
  dezelfde sessie.
- Groep, teams en presentatoren zijn in de tool instelbaar. De app bewaart de
  keuze in de sessie.
- Een eigen portofoonkanaal en stand per groep staan in [M24](./24-laatste-acceptatie.md).
  M24 heeft die indeling gebouwd, met het tabblad **Groepen en kanalen**.
- Een groep zonder verbinding kan op papier verder; de host voegt later samen.
- De app waarschuwt boven 40 spelers voor de leesbaarheid van het scherm en
  de duur van de test.

## Leeftijdsvarianten

| Leeftijd | Aanpassingen |
|----------|--------------|
| 8–12 | Korte opdrachten, geen geld, geen dilemma's met verraad, duidelijke regels |
| 12–16 | Iets langere test, teams, geen alcohol of enge locaties |
| 16+ | Volledige set, inclusief geld en dilemma's |
| 18+ | Alles, met verantwoorde dilemma's |
| Familie | Gemengde teams, korte rondes, geen uitsluiting |

De leeftijd is een **filter** op de bibliotheek en de standaardwaarden, geen
harde blokkade. De organisator beslist.

## Locatie, weer en veiligheid

- **Binnen/buiten:** per opdracht vastleggen; de app waarschuwt als een
  buitenopdracht geen binnenalternatief heeft.
- **Weer:** geen live-API; de organisator vult een reserve-opdracht in. De
  app toont een korte weersverwachting alleen als de organisator dat wil.
- **Bereikbaarheid:** adres, parkeren, openbaar vervoer, toegankelijkheid.
- **Vergunning:** voor muziek in het openbaar, vuur, hinder of een
  speurtocht in de openbare ruimte.
- **EHBO:** minimaal één persoon met een EHBO-kit; bij minderjarigen een
  aanspreekpunt.
- **Verzekering:** check of de locatie of vereniging dekking heeft.
- **Noodplan:** wat te doen bij ongeval, brand, stroomuitval of een
  deelnemer die verdwijnt.
- **Privacy:** geen adressen of telefoonnummers op een publiek scherm.

## Proefdraaien

Een generale repetitie is geen luxe. De app ondersteunt:

- een **droge run** zonder spelers, met dezelfde tijden en tools;
- een **testmodus** waarin de spelleider alle stappen doorloopt;
- een **checklist** die afvinkt wat is getest;
- een **terugblik** na de avond: wat duurde langer, wat werkte niet.

## Nieuwe tool `Productie`

```text
# Opdrachten
## De voorbereiding
### Productie
Locatie => Buurthuis De Brug
Binnen => Ja
Presentatoren => 2
Budget => 150
Print => briefgeld | jokers | molboekjes
Checklist => kluis testen | enveloppen vullen | geluid testen

#### Taak: kluis testen
Wie => Bram
Wanneer => 18:00
Status => Open
#### Materiaal: enveloppen
Aantal => 4
Waar => balie
```

Records: `Taak`, `Materiaal`, `Crew`, `Locatie`, `Checklist`, `Budgetpost`.
Elk record heeft een naam en een status, en waar zinvol een verantwoordelijke.

## Acceptatiecriteria

- [x] Een draaiboek met tijd, materiaal, crew en opzet is te printen.
- [x] Briefgeld, jokers, vrijstellingen, enveloppen en molboekjes zijn te printen.
- [x] Een print gebruikt het thema en heeft snij- en vouwhints.
- [x] Een avond met 40 spelers en 4 teams is volledig te plannen.
- [x] Groep, teams en presentatoren zijn in de tool instelbaar en blijven
  bewaard.
- [x] Meerdere presentatoren kunnen dezelfde sessie bedienen.
- [x] Een groep zonder verbinding kan op papier verder en later samenvoegen.
- [x] De leeftijdsfilter past de bibliotheek en de standaardwaarden aan.
- [x] Een buitenopdracht zonder binnenalternatief geeft een waarschuwing.
- [x] De checklist en de generale repetitie zijn te doorlopen.
- [x] Het logboek en de terugblik zijn te exporteren.
- [x] `docs/handleiding/productie.md` beschrijft de hele voorbereiding.

## Overgedragen

Het punt "elke groep heeft een eigen portofoonkanaal en een eigen stand" is
bewust naar [M24](./24-laatste-acceptatie.md) verplaatst en daar gebouwd. M23
levert de planning, de papieren route en de instelbare aantallen. M24 levert de
eigen kanalen en standen per groep. De avond met echte groepen staat in
[M25](./25-menselijke-acceptatie.md).

## Bronnen

- [Scouting Activiteitenbank — Wie is de mol?](https://activiteitenbank.scouting.nl/component/k2/item/12272-wie-is-de-mol):
  penningmeester, pot, draaiboek en een avond voor een grote groep.
- [KLJ — De Mol](https://www.klj.be/spelen/spelen-maken-of-vinden/spelendatabank/de-mol):
  molvoorbereiding, tijdsplanning en begeleiding van een jeugdgroep.
- [Wie is de Mol? — Wikipedia (NL)](https://nl.wikipedia.org/wiki/Wie_is_de_Mol%3F):
  de rolverdeling en de opbouw van een aflevering.

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Te veel papierwerk | Organisator haakt af | Eén printcentrum, duidelijke defaults |
| Grote groep | Chaos en wachtrijen | Teams, meerdere hosts, duidelijke locaties |
| Slecht weer | Buitenopdracht mislukt | Verplicht binnenalternatief |
| Geen vergunning | Avond stilgelegd | Checklist en uitleg per locatietype |
| Privacy op print | Gegevens lekken | Geen persoonlijke data tenzij gekozen |
| Verantwoordelijkheid bij ongeval | Ernstige gevolgen | EHBO, noodplan, verzekering en duidelijke rol |

## Relaties

- [M14 — Spelleider](./14-spelleider.md): het live-draaiboek.
- [M20 — Spelsystemen](./20-spelsystemen-en-geld.md): briefgeld, jokers en kas.
- [M21 — Opdrachtvormen](./21-opdrachtvormen.md): materiaal per opdracht.
- [M22 — Presentatie](./22-presentatie-en-media.md): print en media.
- [M24 — Laatste acceptatie](./24-laatste-acceptatie.md): een eigen
  portofoonkanaal en stand per groep.
- [M25 — Menselijke acceptatie](./25-menselijke-acceptatie.md): de test met
  echte groepen en meerdere apparaten.
- [M18 — Hosting](./18-hosting.md): delen en downloaden.
