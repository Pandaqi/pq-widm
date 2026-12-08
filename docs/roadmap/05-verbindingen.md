# M05 · Verbindingen en multi-device

[← App en sessies](./04-app-en-sessies.md) · [Roadmap](./index.md) · [Volgende: test →](./06-test.md)

> **Status:** Klaar · **Fase:** B, Verbindingen · **Release:** v0.1
> **Afhankelijk van:** [M04](./04-app-en-sessies.md) · **Kan starten:** na M04

## Doel

Meerdere apparaten laten samenwerken zonder server: spelers joinen met een QR-code, de spelleider ziet resultaten binnenkomen, het projectiescherm volgt de presentator en de portofoon werkt op elk toestel. Alles via directe verbindingen; als het netwerk faalt, blijft de avond draaien via bestanden.

Deze milestone levert de transportlaag, het protocol, de joinflow, de foutafhandeling en de privacyregels. De tools gebruiken de laag daarna zonder zelf WebRTC te kennen.

## Wat er nu staat

De verbindingslaag staat:

- een kamercode, envelop, validatie en limieten.
- BroadcastChannel voor hetzelfde apparaat en Trystero voor andere apparaten.
- joinregels, goedkeuring en een veilige snapshot zonder mol of antwoorden.
- de lobby op de spelleiderspagina, de spelerspagina en het scherm.
- een proefbericht van speler naar host.
- diagnose, privacyuitleg en de bestandsfallback.
- herstel na een reload van de spelleider of speler.

De echte test met vragen en resultaten is M06. Twee fysieke telefoons op wifi, een geblokkeerde tracker en een strikte firewall zijn handmatige controles in M24.

## Wat wel en niet

| Wel | Niet |
|-----|------|
| Directe verbindingen tussen apparaten in dezelfde kamer | Een eigen server, database of account |
| QR-code en korte code om te joinen | Een cloudlink die later nog werkt |
| Host die de sessie bezit en spelers die intenties sturen | Volledige consensus of hostmigratie |
| Bestandsfallback als het netwerk blokkeert | Gegarandeerde verbinding op elke locatie |
| Chat, testresultaten, schermcommando's, timerbediening | Live video in v1.0 (dat is M12) |

## Transportabstractie

Tools praten nooit rechtstreeks met Trystero of BroadcastChannel. Ze gebruiken één interface:

```ts
export interface Kamer {
  id: string;
  rol: 'spelleider' | 'speler' | 'scherm';
  deelnemers(): Deelnemer[];
  stuur(soort: BerichtSoort, data: unknown, naar?: string): void;
  opBericht(cb: (b: Bericht) => void): () => void;
  opDeelnemers(cb: (d: Deelnemer[]) => void): () => void;
  status(): Verbindingsstatus;
  sluit(): void;
}
```

Twee implementaties:

| Transport | Wanneer | Eigenschappen |
|-----------|---------|---------------|
| **BroadcastChannel** | Tabs en vensters op hetzelfde apparaat | Geen netwerk, synchroon, ideaal voor het tweede scherm |
| **Trystero** | Andere apparaten | WebRTC via een publieke tracker/relay; internet nodig voor de signalering |

De app kiest automatisch: dezelfde browser +zelfde origin → BroadcastChannel; anders Trystero. Een gevorderde instelling kan "alleen lokaal" forceren, bijvoorbeeld op een plek waar P2P geblokkeerd is.

### Trystero (v0.27)

- Strategie: de standaardstrategie van Trystero. De app bouwt geen eigen tracker en geen automatische fallback.
- De kamernaam is `pqwidm:v1:<id>`; de app-id is een vaste namespace, geen geheim.
- Geen TURN-server. Daardoor kan een strikte NAT of een gasten-wifi met client-isolatie de verbinding blokkeren. Dat is een bekende beperking, geen bug; de app zegt het en biedt de bestandsfallback.
- Maximaal 20 deelnemers per kamer; boven de 10 waarschuwt de app voor drukte op het netwerk.
- De verbinding opent alleen als de lobby of een tool hem nodig heeft. De kamer stuurt elke 5 seconden een klein levendigheidsbericht.

## Protocol

Elk bericht is JSON met een vaste envelop:

```ts
export interface Bericht {
  v: 1;
  kamer: string;
  van: string;              // peer-id
  naar?: string;            // alleen bij een gericht bericht
  soort: 'hallo' | 'welkom' | 'stand' | 'intentie' | 'gebeurtenis' | 'ping' | 'pong' | 'weg';
  id: string;               // uniek bericht-id
  tijd: number;             // Date.now() van de afzender
  data: unknown;
}
```

| Soort | Richting | Inhoud |
|-------|----------|--------|
| `hallo` | client → host | Rol, spelersnaam, sessie-id, apparaatnaam, protocolversie |
| `welkom` | host → client | Speler-id, toegewezen rol, huidige `revisie`, samenvatting |
| `stand` | host → allen | Volledige snapshot of delta met `revisie` |
| `intentie` | client → host | "Ik heb vraag 3 beantwoord", "stuur dit bericht", "start de timer" |
| `gebeurtenis` | host → allen | "Onthul de uitslag", "volgende scène", "jouw scherm is rood" |
| `ping` / `pong` | beide | Levendigheid en latentie |
| `weg` | beide | Netjes vertrekken |

### Host is de baas

- De **spelleider** bezit de sessie en is de enige die de officiële stand schrijft.
- Een speler stuurt een **intentie**, nooit een volledige sessie. De host valideert (naam, vraag, tijd, rechten) en broadcast de nieuwe stand.
- Elke stand heeft een oplopende `revisie`. Een client met een oudere revisie vraagt om een snapshot; hij past nooit stil een delta toe op een gat.
- De host bewaart het volledige verleden niet; alleen de laatste snapshot en het sessielog. Een late joiner krijgt de snapshot, niet de geschiedenis van de chat (tenzij de tool expliciet "recente berichten" meestuurt).

### Grenzen

- Bericht ≤ 64 KB; grotere bijlagen gaan via een apart bestand, niet door de kamer.
- Maximaal 10 berichten per seconde per peer; daarboven wordt het bericht genegeerd en verschijnt een waarschuwing in het diagnosepaneel.
- Geen HTML of scripts in berichten; alles wordt als tekst gerenderd.
- Onbekende `soort` of `v` wordt genegeerd en geteld in de diagnose.

## Kamers en joinen

### Kamer maken

1. De spelleider start een sessie. De app maakt een kamer-id van 6 tekens uit een veilig alfabet zonder `0/O` en `1/I`.
2. De id wordt opgeslagen in de sessie. Een herlaad hergebruikt dezelfde kamer.
3. De spelleider keurt spelers goed. Een scherm in dezelfde browser gaat automatisch.
4. De lobby toont een QR-code met de URL, de korte code en een kopieerknop.

### QR en link

```text
https://widm.pandaqi.com/speler/?als=speler&kamer=4F7K2M
```

- De link bevat **geen** mol, antwoorden of sessietoken.
- De kamer-id is een toegangscode, geen wachtwoord. Wie de link heeft, kan proberen te joinen. De host keurt goed.
- De QR wordt lokaal gegenereerd; geen externe QR-dienst.
- De link werkt ook in de single-file build, maar dan alleen op hetzelfde apparaat (BroadcastChannel). De app legt dat uit.

### Speler joinen

1. Link openen of code typen.
2. Naam kiezen uit de spelerslijst van de sessie. Een onbekende naam wordt geweigerd.
3. Wachten op goedkeuring. Daarna volgt de lobby.
4. Bij een test die al loopt, beslist de host of de speler nog mag instappen. Dat gedrag hoort bij M06.

### Scherm joinen

- De spelleider opent `/scherm/` op het projectieapparaat en toont een korte code of QR.
- Het scherm krijgt alleen `gebeurtenis`-berichten en de projectiestand, nooit de volledige sessie.
- Een scherm dat de verbinding verliest, toont de status en een knop **Opnieuw verbinden**.
- Een scherm op een ander apparaat moet de spelleider eerst toelaten.

## Verbindingsstatussen

```text
offline → zoeken → verbonden → verzwakt → verbroken → opnieuw
```

| Status | Betekenis | UI |
|--------|-----------|-----|
| `offline` | Geen transport gekozen of geen internet | "Lokaal delen" blijft werken |
| `zoeken` | Kamer gemaakt, wacht op peers | "Wachten op spelers…" |
| `verbonden` | Minstens één peer, recente pong | Groen, aantal deelnemers |
| `verzwakt` | > 15 s geen bericht | Oranje, "Netwerk traag" |
| `verbroken` | > 30 s geen bericht | Rood, fallback aanbieden |
| `opnieuw` | De app probeert het opnieuw | "Opnieuw verbinden" |

## Herstel en fallbacks

| Situatie | Wat de app doet |
|----------|-----------------|
| Speler verliest wifi | De speler blijft lokaal. Bij herverbinden stuurt hij opnieuw een hallo. Antwoorden opnieuw sturen hoort bij M06. |
| Spelleider herlaadt | Sessie komt uit opslag, kamer-id blijft gelijk, peers verbinden opnieuw, host stuurt snapshot |
| Spelleider sluit de laptop | Clients tonen "Wacht op spelleider". Er is geen hostmigratie in v1.0. Export blijft mogelijk. |
| Trackers geblokkeerd | De app toont de fout en de bestandsroute. Er is geen automatische fallback. |
| Gasten-wifi blokkeert P2P | Deel via bestand. Timer en schermen blijven lokaal werken. |
| 20 spelers tegelijk | Waarschuwing. Een test met 20 peers staat in M24. |
| Dubbele naam | Tweede join wordt geweigerd. De host kan de eerste speler verwijderen. |

### Bestandsfallback

De belangrijkste fallback is geen techniek maar een workflow:

- Een speler maakt na de test een `.widm-resultaat`-bestand of toont een korte **inlevercode**.
- De spelleider importeert dat bestand op het hoofdscherm.
- De uitslag wordt lokaal berekend; er is geen netwerk nodig.
- Dezelfde route bestaat voor de portofoon (transcript exporteren) en het draaiboek (sessie back-uppen).

Deze route wordt in de UI even prominent als "live verbinden", niet verstopt in een menu.

## Privacy en verwachtingen

- **Geen server, geen opslag in de cloud.** De host bewaart de sessie; peers bewaren alleen wat ze nodig hebben.
- **WebRTC is versleuteld** (DTLS), maar peers zien elkaars IP-adres. Dat staat in de privacyuitleg en in de joinflow.
- **Kamer-id's zijn niet geheim te houden** als ze in een QR op een projector staan. De host keurt joins goed en kan de kamer beëindigen.
- **Geen mol in het protocol naar spelers.** De host stuurt alleen wat een speler mag zien; de mol en de antwoordsleutel blijven op het spelleiderapparaat.
- **Geen permanente identiteit.** Een peer-id is per sessie; na "kamer beëindigen" is er niets meer.
- **Geen analytics of telemetrie.** Het diagnosepaneel is lokaal.
- **Rate limits en groottelimieten** houden de chat leefbaar; het zijn geen beveiligingsmuren.
- **Spelers kunnen meelezen en knoeien.** Dat is eigen aan een browser; de avond vertrouwt op een sociale afspraak, niet op DRM.
- **Pakketcode is vertrouwd.** Een host die een codepakket laadt, geeft dat pakket toegang tot de sessie. De waarschuwing staat in [M02](./02-pakketformaat.md).

### Wat we niet beloven

| Situatie | Eerlijke uitkomst |
|----------|-------------------|
| Een speler opent DevTools | Die kan mogelijk de mol of antwoorden zien; dat is een sociale kwestie |
| Iemand heeft de QR | Die kan proberen te joinen; de host keurt goed of weigert |
| Een speler spamt de chat | De host kan dempen, verwijderen of de kamer sluiten |
| Het netwerk blokkeert P2P | Bestandsfallback; geen schijnveiligheid |
| Een codepakket doet iets raars | De app voert het uit na bevestiging; de gebruiker kiest zijn makers |

## Diagnosepaneel

Bereikbaar via de verbindingsstatus en `#/zelftest`:

- transport (BroadcastChannel/Trystero), strategie en tracker;
- aantal peers, rol per peer, laatste pong en latentie;
- aantal herverbindingen en mislukte berichten;
- reservering: "P2P kan geblokkeerd zijn op deze wifi";
- knoppen: "Opnieuw verbinden", "Kamer beëindigen", "Kopieer diagnostiek" (zonder namen).

## Tests

| Test | Bewijst |
|------|---------|
| Twee tabs op één machine | BroadcastChannel, scherm volgt presentator |
| Twee browsers met gescheiden opslag | Trystero basics |
| Twee telefoons op wifi | Echte P2P en QR-join. Handmatige controle in M24. |
| Vliegtuigmodus | Offline fallback en lokale tools |
| Wifi uit tijdens test | Antwoorden blijven lokaal. Hervatten hoort bij M06. |
| Spelleider reload | Sessie en kamer herstellen |
| Verkeerde naam | Join wordt geweigerd met uitleg |
| 20 peers | Grens, waarschuwing en stabiliteit. Handmatige controle in M24. |
| Tracker geblokkeerd | Duidelijke fout en bestandsroute. Geen automatische fallback. |
| Vreemde origin | Geen cross-origin toegang tot de kamer |

De automatische tests dekken het protocol, de joinregels, de lobby, het scherm, de speler, het proefbericht en beide reloads. De Trystero-route is met de hand getest met een incognitovenster. De fysieke matrix staat in M24.

## Acceptatiecriteria

- [x] Een speler joint via QR of code, kiest een bestaande naam en komt in de lobby.
- [x] De spelleider ziet deelnemers en kan joins goedkeuren of weigeren.
- [x] Het projectiescherm volgt de presentator via BroadcastChannel zonder netwerk.
- [x] Een speler kan een proefbericht naar de host sturen. De echte test met vragen en resultaten is M06.
- [x] Een verbroken verbinding herstelt zonder dataverlies. De speler en de host kunnen herladen.
- [x] Een spelleider-reload herstelt de sessie en de kamer.
- [x] De bestandsfallback is even duidelijk als de live-optie en werkt volledig offline.
- [x] De mol en antwoordsleutel gaan nooit naar een speler- of schermpeer.
- [x] Het diagnosepaneel toont transport, peers, berichten en fouten zonder persoonsgegevens.
- [x] Rate limits, groottelimieten en onbekende berichten zijn getest.
- [x] De privacyuitleg noemt IP-zichtbaarheid, goedkeuring en het einde van de kamer.
- [x] `docs/verbindingen.md` legt het protocol en de fallbacks uit.

## Bewijs

- De unit-tests voor protocol en lobby zijn groen.
- De Playwright-test met host, scherm en speler is groen, inclusief proefbericht en beide reloads.
- Een handmatige test met een incognitovenster bevestigde de Trystero-route.
- `bun run check` is groen.

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Geen TURN-server | Verbinding faalt op strikte netwerken | Fallback, eerlijke uitleg, later optionele lokale server |
| Trackers zijn onbetrouwbaar | Join werkt niet | Meerdere strategieën, time-out, bestandsmodus |
| Gasten-wifi isoleert clients | P2P onmogelijk | QR-inleveren en bestandssync als primaire route aanbieden |
| Hostmigratie ontbreekt | Spelleider crash stopt live-verkeer | Sessie herstelt bij reload; export blijft; documenteer grens |
| Te veel peers | Traag of instabiel | Max. 20, waarschuwing, batchmodus |
| Schijnveiligheid | Verkeerde verwachtingen | Rollen als UX-grens benoemen, geen "beveiligd" beloven |

## Open beslissingen

| Vraag | Default |
|-------|---------|
| Standaardstrategie | De standaard van Trystero, geen eigen fallback |
| Goedkeuring van joins | De spelleider keurt spelers altijd goed. Een scherm in dezelfde browser gaat automatisch. |
| Pincode | Niet gebouwd |
| Hostmigratie | Niet in v1.0 |
| Lokale server voor wifi zonder internet | Backlog na v1.0 |

## Relaties

- [M06 — Test](./06-test.md): gebruikt de kamer voor live resultaten.
- [M07 — Schermen](./07-schermen.md): gebruikt BroadcastChannel voor het tweede scherm.
- [M11 — Portofoon](./11-portofoon.md): gebruikt de kamer voor chat.
- [M17 — Kwaliteit](./17-kwaliteit.md): netwerk- en hersteltests.
