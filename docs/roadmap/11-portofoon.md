# M11 · Portofoon

[← Code](./10-code.md) · [Roadmap](./index.md) · [Volgende: hoofdkwartier →](./12-hoofdkwartier.md)

> **Status:** Klaar · **Fase:** C — Tools · **Release:** v1.0
> **Afhankelijk van:** [M05](./05-verbindingen.md) · **Kan starten:** na M05

## Doel

Een tijdelijke chat voor alle spelers, zonder WhatsApp-groep of telefoonnummers.
Spelers kunnen anoniem meedoen met alleen een kleur en een symbool. De
spelleider stelt grenzen aan het aantal berichten en kan ingrijpen. Na de
opdracht stopt hij de chat, maar de berichten blijven bewaard als herinnering in
de sessie.

De portofoon is geen moderatieteam. Het is een lichte chat die precies lang
genoeg bestaat, en daarna terug te kijken is.

## Waarom niet gewoon WhatsApp?

| WhatsApp-groep | Portofoon |
|----------------|-----------|
| Iedereen deelt een telefoonnummer | Alleen een apparaat en een naam uit de sessie |
| De groep blijft na de avond bestaan | Stoppen bewaart de chat in het archief van de sessie |
| Iedereen ziet namen en foto's | Anonieme modus met kleur en symbool |
| Geen limiet per persoon | `MaximaleBerichten` en `Snelheid` |
| Nodig: mobiel internet | Zelfde apparaat via BroadcastChannel, andere apparaten via Trystero |

De tool lost ook een praktisch probleem op. Spelers die elkaar niet kennen,
hoeven geen nummers uit te wisselen om samen te werken.

## Configuratie

```text
### Portofoon
Naam => Kanaal Noord
Kanaal => pq-widm-trol-2026-noord
Anoniem => Ja
MaximaleBerichten => 20
Geschiedenis => 10
Afbeeldingen => Nee
Video => Nee
Audio => Nee
Moderatie => Ja
Snelheid => 10
```

| Sleutel | Type | Default | Betekenis |
|---------|------|---------|-----------|
| `Naam` | tekst | `Portofoon` | Naam in het draaiboek |
| `Kanaal` | tekst | leeg | Herkenbare naam voor jou en je draaiboek |
| `Anoniem` | ja/nee | `Nee` | Toon alleen kleur en symbool aan andere spelers |
| `MaximaleBerichten` | getal | `0` | Maximum per speler, nul betekent onbeperkt |
| `Geschiedenis` | getal | `10` | Eerdere berichten voor een late joiner, maximaal 50 |
| `Afbeeldingen` | ja/nee | `Nee` | Afbeeldingen toestaan, nog niet gebouwd |
| `Video` | ja/nee | `Nee` | Videoboodschappen, nog niet gebouwd |
| `Audio` | ja/nee | `Nee` | Spraakberichten, nog niet gebouwd |
| `Moderatie` | ja/nee | `Ja` | Demp- en verwijderknoppen tonen |
| `Snelheid` | getal | `10` | Maximum berichten per minuut per speler |

## Kanaal en transport

- De chat gebruikt de kamer van de sessie. De kamercode en de goedkeuring van
  de spelleider zijn de echte toegang.
- Elke groep uit de productie heeft daarbinnen een eigen kanaal. Een speler
  ziet alleen zijn eigen kanaal en de leden daarvan. De host ziet alle kanalen
  en kiest er één of **Alle kanalen**.
- Een speler zonder groep ziet een melding en kan niet sturen. Zonder groepen
  blijft de portofoon één kanaal voor de hele sessie.
- `Kanaal` is een label en een waarschuwing, geen tweede transportsleutel. Een
  korte naam levert een waarschuwing op, want hij is makkelijk te raden.
- De host bewaart de berichten en beoordeelt elke actie. Een speler stuurt
  alleen tekst en ziet nooit de volledige sessie.
- Na het beëindigen van de sessie is de kamer onbruikbaar.

## Identiteit

- Een speler is een apparaat in deze sessie, niet een account.
- De naam komt uit de spelerslijst. Een onbekende naam kan niet joinen.
- Elke deelnemer krijgt een vaste kleur en een symbool. Kleur is nooit het
  enige kenmerk.
- `Anoniem => Ja` verbergt de naam voor andere spelers. De spelleider ziet de
  namen in het beheerscherm.
- Een speler die de pagina herlaadt, houdt dezelfde identiteit binnen de sessie.
- Er is geen profiel, avatar of geschiedenis buiten de kamer.

## Berichten

- Tekst, maximaal 500 tekens. Emoji zijn toegestaan.
- Het tijdstip staat in lokale tijd als uur:minuut.
- Een speler kan het eigen laatste bericht binnen 60 seconden verwijderen.
- De host voegt systeemberichten toe bij dempen, weer meedoen en verwijderen.
- Geen bewerken, reacties of threads in v1.0.
- Bij `MaximaleBerichten` stopt de composer en zegt de teller hoeveel berichten
  er nog over zijn.
- Bij `Snelheid` weigert de host een te snel bericht en noemt de wachttijd.
- Een leeg bericht wordt niet verstuurd. Er wordt nooit stilletjes afgekapt.

## Geschiedenis en late joiners

Een late joiner ziet niet automatisch alles. Daarom bewaart de host een
beperkte geschiedenis.

- De host bewaart de laatste `Geschiedenis` berichten voor een nieuwe deelnemer.
- Die berichten krijgen de markering **Eerdere berichten**.
- `Geschiedenis => 0` betekent dat een late joiner alleen nieuwe berichten ziet.
- De host bewaart maximaal 200 berichten per kanaal. Een speler ziet hooguit
  de laatste 40.
- De chat staat in de opgeslagen sessie. Na een herlaad van de host staan de
  berichten er dus nog. Stoppen verplaatst de chat naar het archief in
  `extra.portofoonArchief`.

## Herinneringen en afterparty

Deze chat is geen wegwerpgroep. Alles wat de groep zegt, is onderdeel van de
avond en blijft in de sessie staan. Het herinneringenpaneel in de spelleider
maakt daar één tijdlijn van: chat, logboek, resultaten en de test. Met **Start
Afterparty** toont de host die tijdlijn schermvullend, met pijltjestoetsen,
spatie voor pauze en Escape om te sluiten. De exportknop bewaart de tijdlijn als
tekstbestand voor na de avond. De afterparty toont de echte namen, ook als de
chat anoniem was. Start hem dus pas als de namen geen geheim meer zijn.

## Moderatie

- De spelleider ziet een deelnemerslijst met kleur, symbool, naam en het aantal
  berichten.
- Acties: dempen, weer laten meedoen, uit het kanaal verwijderen, kanaal wissen
  en kanaal sluiten.
- Een gedempte speler ziet meteen een melding en kan niet sturen.
- Een verwijderde speler moet opnieuw goedgekeurd worden voordat hij terugkomt.
- Er is geen automatische scheldwoordenfilter. De host is de moderator. De app
  zegt dat ook.
- Bij `Moderatie => Nee` zijn de demp- en verwijderknoppen verborgen. Sluiten
  kan altijd.

## Offline en fallback

- **Zelfde apparaat:** BroadcastChannel. Handig om de flow te testen of een
  tweede venster te gebruiken.
- **Geen netwerk:** geen chat tussen apparaten. De app zegt dat en biedt geen
  schijnverbinding.
- **Transcript:** de host exporteert de chat als tekstbestand. De app waarschuwt
  dat namen en berichten erin staan.
- **Noodkanaal:** als de chat niet werkt, blijven spelleider en spelers
  bereikbaar via de schermen en de timer. Een opdracht mag niet van de chat
  afhangen.

## Privacy

- Berichten gaan rechtstreeks tussen de apparaten. Er is geen server die ze
  opslaat.
- De host bewaart de chat lokaal in de sessie en in het archief. Er is geen
  server die berichten opslaat.
- Peers zien elkaars IP-adres via WebRTC. Dat staat in de uitleg.
- Anonimiteit is sociaal, niet cryptografisch. De host ziet namen en een
  technische speler kan verbanden zien.
- Geen bestanden of links die automatisch worden geopend. Een link blijft tekst.
- Afbeeldingen, video en audio staan in het formaat, maar zijn nog niet
  gebouwd.
- Na stoppen blijft de chat in het archief van de sessie staan. Een transcript
  is een extra kopie die jij zelf maakt.

## UI en toegankelijkheid

- De berichtenlijst toont per bericht een kleur, een symbool en een naam of
  **Anoniem**.
- De composer staat onderaan, met tegenteller en verzendknop. Enter verstuurt,
  Shift+Enter maakt een nieuwe regel.
- Nieuwe berichten komen in een live region. De focus wordt niet gestolen.
- Grote tekst, knoppen van 48 pixels en een layout die op 320 pixels past.
- Reduce motion: geen stuiterende berichten.
- Contrast: de kleur van een afzender is een aanvulling, nooit de enige
  informatie.

## Wat nog niet is gebouwd

- Afbeeldingen, video en audio. Die staan in het formaat, maar horen bij
  [M22](./22-presentatie-en-media.md) en niet bij deze milestone.
- Een test met een echte schermlezer en een netwerktest met twee fysieke
  telefoons. De live region, labels en de reconnect-logica zijn aanwezig. De
  controle op echte apparaten staat aan het einde van de roadmap in
  [M25](./25-menselijke-acceptatie.md).

Browsernotificaties, de status **Verzonden** en **Bij X van Y**, en de lokale
wachtrij bij een korte storing zijn nu wel gebouwd.

## Randgevallen

| Situatie | Gedrag |
|----------|--------|
| Twee spelers met dezelfde naam | De tweede join wordt geweigerd |
| Speler verlaat en komt terug | Zelfde identiteit en stijl binnen de sessie |
| Host herlaadt | De chat staat er nog, want hij is in de sessie bewaard |
| Speler stuurt te snel | Bericht geweigerd met een wachttijd |
| Maximum bereikt | Composer uit, teller op nul |
| Bericht te lang | Tegenteller kleurt en de knop blijft uit |
| Netwerk valt weg | **Geen verbinding**, het bericht gaat naar de wachtrij en probeert het opnieuw |
| Kanaal vol | De kamer stopt bij 20 deelnemers |
| Spelleider sluit de kamer | Iedereen ziet **Kanaal gesloten** |
| Spelleider stopt de chat | De chat gaat naar het archief en blijft als herinnering staan |

## Acceptatiecriteria

- [x] Twee spelers kunnen chatten via de kamer en de volgorde klopt.
- [x] Elke groep heeft een eigen kanaal en een speler ziet alleen zijn eigen
  groepskanaal.
- [x] Anonieme modus verbergt namen en houdt kleur en symbool stabiel.
- [x] `MaximaleBerichten` en `Snelheid` worden op de host gehandhaafd en de
  client toont de grens.
- [x] Een late joiner krijgt maximaal `Geschiedenis` berichten met een
  markering.
- [x] De host kan dempen, verwijderen, wissen en sluiten.
- [x] Een verbroken verbinding herstelt zonder dubbele berichten. De
  momentopname vervangt de hele stand en een offline bericht wacht in de
  wachtrij. De echte netwerktest met twee telefoons staat in M25.
- [x] De chat werkt op 320 pixels en met het toetsenbord. De schermlezercontrole
  op een echt apparaat staat in M25 en telt daarom niet mee voor dit punt.
- [x] De chat blijft in de sessie bewaard, stoppen archiveert hem en exporteren
  waarschuwt over namen.
- [x] Zonder netwerk zegt de tool eerlijk dat chat tussen apparaten niet kan.
- [x] `docs/tools/portofoon.md` bevat alle sleutels en voorbeelden.

## Bewijs

- `tests/portofoon-kern.test.ts` dekt limieten, snelheid, verwijderen,
  anonimiteit, projectie en geschiedenis.
- `tests/portofoon-sessie.test.ts` dekt starten, stoppen, moderatie, leden,
  ontvangstbevestigingen, transcript en het bewaren van de chat in de sessie en
  het archief.
- `tests/herinneringen.test.ts` dekt de tijdlijn, de afterparty-selectie en de
  tekstexport.
- `tests/portofoon-docs.test.ts` controleert de sleutels en het voorbeeld in de
  handleiding.
- `e2e/m11-portofoon.spec.ts` speelt de flow met een host en een speler. Het
  test starten, chatten, de afleverstatus, dempen, weer meedoen, sluiten, 320
  pixels, het archief en de afterparty.
- `e2e/m24-groepen-kanaal.spec.ts` test twee spelers in verschillende groepen:
  elk ziet alleen zijn eigen kanaal en de host ziet beide.
- `bun run check:fast` is de gewone controle. De volledige `bun run check` is
  alleen na een grote mijlpaal nodig.

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| P2P faalt op het netwerk | Chat werkt niet | Duidelijke melding, de opdracht hangt er niet van af |
| Anonimiteit wordt overschat | Verkeerde verwachting | Uitleg in de app en de docs |
| Spam of ongewenst gedrag | Verpeste sfeer | Snelheidslimiet, maximum en hostmoderatie |
| Late joiner mist context | Verwarring | Beperkte geschiedenis uit de bewaarde chat |
| Bestanden of links | Rommel of ongewenste inhoud | v1.0 is tekst-only |
| De chat groeit te ver | Traagheid | Maximaal 200 berichten per chat, oudere vallen weg |
| Iemand deelt een herinnering te breed | Ongewenste verspreiding | De export waarschuwt dat namen en berichten erin staan |

## Open beslissingen

| Vraag | Default |
|-------|---------|
| Geschiedenis | 10 berichten |
| Maximale berichtlengte | 500 tekens |
| Bijlagen | v1.0 uit, later afbeeldingen |
| Anoniem | Nee |
| Moderatie | Ja |
| Snelheid | 10 per minuut |

## Relaties

- [M05 — Verbindingen](./05-verbindingen.md): kamers, join en privacy.
- [M13 — Mol en rollen](./13-mol-rollen.md): de molpost als gerichte variant.
- [M17 — Kwaliteit](./17-kwaliteit.md): de kwaliteitsgate en de
  toegankelijkheidsbasis.
- [M25 — Menselijke acceptatie](./25-menselijke-acceptatie.md): de netwerk- en
  schermlezercontrole op echte apparaten, na de release.
- [M22 — Presentatie en media](./22-presentatie-en-media.md): afbeeldingen,
  video en audio in de portofoon.
