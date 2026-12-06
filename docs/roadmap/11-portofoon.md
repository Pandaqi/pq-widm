# M11 · Portofoon

[← Code](./10-code.md) · [Roadmap](../../ROADMAP.md) · [Volgende: hoofdkwartier →](./12-hoofdkwartier.md)

> **Status:** Te doen · **Fase:** C — Tools · **Release:** v1.0
> **Afhankelijk van:** [M05](./05-verbindingen.md) · **Kan starten:** na M05

## Doel

Een tijdelijke chat voor alle spelers, zonder WhatsApp-groep, telefoonnummers of blijvende sporen. Spelers kunnen anoniem meedoen (alleen een kleur en een symbool), de spelleider kan grenzen stellen aan het aantal berichten, en na de opdracht verdwijnt de kamer.

De portofoon is geen vervanging van een serieus moderatieteam. Het is een lichte, feestspecifieke chat die precies lang genoeg bestaat.

## Waarom niet gewoon WhatsApp?

| WhatsApp-groep | Portofoon |
|----------------|-----------|
| Iedereen moet zijn nummer delen | Alleen een apparaat en een gekozen naam |
| Groep blijft bestaan na de avond | Kamer verdwijnt als de sessie stopt |
| Iedereen ziet namen en foto's | Anonieme modus met kleur en symbool |
| Geen limiet per persoon | `MaximaleBerichten` voor een opdracht |
| Afhankelijk van mobiel internet | Cross-device P2P via internet; op één apparaat BroadcastChannel; bestandsfallback |

De tool lost ook een praktisch probleem op: spelers die elkaar niet kennen, hoeven geen nummers uit te wisselen om samen te werken.

## Configuratie

```text
# Tool => Portofoon
Naam => Kanaal Noord
Kanaal => pq-widm-trol-2026-noord
Anoniem => Nee
MaximaleBerichten => 20
Geschiedenis => 10
Afbeeldingen => Nee
Video => Nee
Audio => Nee
Moderatie => Ja
```

| Sleutel | Type | Default | Betekenis |
|---------|------|---------|-----------|
| `Naam` | tekst | `Portofoon` | Naam in het draaiboek |
| `Kanaal` | tekst | sessie-id | Unieke kamernaam; lang en specifiek |
| `Speler` | tekst | uit sessie | Naam van de gebruiker; in anonieme modus alleen intern |
| `Anoniem` | ja/nee | `Nee` | Toon alleen kleur en symbool |
| `MaximaleBerichten` | getal | `0` | 0 = onbeperkt |
| `Geschiedenis` | getal | `10` | Aantal recente berichten dat een late joiner krijgt; 0 = niets |
| `Afbeeldingen` | ja/nee | `Nee` | Afbeeldingen toestaan (v1.1) |
| `Video` | ja/nee | `Nee` | Videoboodschappen (na v1.1) |
| `Audio` | ja/nee | `Nee` | Spraakberichten (na v1.1) |
| `Moderatie` | ja/nee | `Ja` | Spelleider kan dempen/verwijderen |
| `Snelheid` | getal | `10` | Max. berichten per minuut per gebruiker |

## Kanaalnamen

- De app maakt van `Kanaal` een interne naam: `pqwidm:v1:chat:<hash>`.
- Kies iets langleven en specifieks: `pq-widm-trol-2026-noord`, niet `test`.
- Botsen met een andere groep is theoretisch mogelijk; de host kan het kanaal direct wijzigen en opnieuw een QR tonen.
- Het kanaal is **geen wachtwoord**. Wie de link heeft, kan proberen te joinen; de host keurt goed.
- Na "kamer beëindigen" is het kanaal direct onbruikbaar.

## Identiteit

- Een speler is een **apparaat in deze sessie**, niet een account.
- De naam komt uit de spelerslijst; een onbekende naam kan niet joinen.
- Elke deelnemer krijgt een kleur en een symbool (driehoek, cirkel, vierkant, ster, …). Kleur is nooit het enige kenmerk.
- `Anoniem => Ja` verbergt de naam voor andere spelers; de spelleider ziet hem wel in het beheerscherm.
- Een speler die de pagina herlaadt, houdt dezelfde identiteit binnen de sessie.
- Er is geen "profiel", geen avatar-upload en geen geschiedenis buiten de kamer.

## Berichten

- Tekst, max. 500 tekens; emoji toegestaan.
- Tijdstip in lokale tijd, alleen uur:minuut.
- Status: verzonden, ontvangen door de host, afgeleverd bij peers (niet "gelezen").
- Een speler kan het eigen laatste bericht binnen 60 seconden verwijderen; daarna niet meer.
- Systeemberichten: "Noor is er", "Bram heeft de kamer verlaten", "Je hebt je maximum bereikt".
- Geen bewerken, geen reacties, geen threads in v1.0.
- Bij `MaximaleBerichten` stopt de composer en zegt de UI precies hoeveel je nog hebt.
- Bij `Snelheid` wordt een te snel bericht geweigerd met een korte wachttijd.

## Geschiedenis en late joiners

De notitie in `docs.md` noemt het grootste nadeel van P2P: een late joiner ziet eerdere berichten niet. Deze tool lost dat bewust beperkt op:

- De **host** bewaart de laatste `Geschiedenis` berichten in het geheugen.
- Een nieuwe deelnemer krijgt die bij het joinen, met een markering "eerdere berichten".
- Na het einde van de kamer is er niets meer; er is geen database.
- `Geschiedenis => 0` betekent: alleen berichten vanaf nu.
- De geschiedenis is niet versleuteld op schijf; hij staat alleen in het geheugen van de host.

## Moderatie

- De spelleider ziet een deelnemerslijst met kleur, naam (ook bij anoniem) en berichtenteller.
- Acties: dempen (deze speler), verwijderen (uit de kamer), kanaal wissen, kanaal sluiten.
- Een dempte speler ziet "Je bent gedempt door de spelleider"; zijn berichten worden niet doorgestuurd.
- Een verwijderde speler kan niet opnieuw joinen zonder nieuwe goedkeuring.
- Er is geen automatische scheldwoordenfilter; de host is de moderator. De tool maakt dat expliciet.
- Bij `Moderatie => Nee` zijn de knoppen verborgen; de host kan nog steeds de kamer sluiten.

## Offline en fallback

- **Zelfde apparaat:** BroadcastChannel; handig om de flow te testen of een tweede venster te gebruiken.
- **Geen netwerk:** geen cross-device chat. De app zegt dat eerlijk en biedt geen schijnverbinding.
- **Transcript:** de host kan de kamer exporteren als tekstbestand (met waarschuwing dat namen erin staan).
- **Noodkanaal:** als de chat niet werkt, blijven spelleider en spelers bereikbaar via de schermen/timer; de opdracht mag daar niet van afhangen.

## Privacy

- Berichten gaan rechtstreeks tussen peers; er is geen server die ze opslaat.
- Peers zien elkaars IP-adres (WebRTC); dat staat in de privacyuitleg.
- Anonimiteit is **sociaal**, niet cryptografisch: de host ziet namen en een technische speler kan verbanden zien.
- Geen bestanden of links die automatisch worden geopend; een link is tekst en wordt niet voorvertoond.
- Geen afbeeldingen in v1.0; in v1.1 worden ze gecomprimeerd, op groottelimiet gecontroleerd en als `<img>` met een gegenereerde naam getoond.
- Geen opslag na de sessie; de export is de enige kopie.
- Bij minderjarigen: de organisator is verantwoordelijk; de tool vraagt geen leeftijd en slaat niets op.

## UI en toegankelijkheid

- Berichtenlijst met duidelijke afzender (kleur + symbool + naam of "Anoniem").
- Composer onderaan, met tegenteller en verzendknop; Enter verstuurt, Shift+Enter maakt een nieuwe regel.
- Nieuwe berichten kondigen zich aan via een live region, niet door de focus te stelen.
- Grote tekst, 48 px-knoppen, werkt op 320 px.
- Bij een verborgen tab: optionele browsernotificatie na toestemming; nooit automatisch.
- Reduce motion: geen stuiterende berichten.
- Contrast: de kleur van een afzender is een aanvulling, nooit de enige informatie.

## Randgevallen

| Situatie | Gedrag |
|----------|--------|
| Twee spelers met dezelfde naam | Tweede join geweigerd |
| Speler verlaat en komt terug | Zelfde identiteit binnen de sessie; geschiedenis opnieuw |
| Host herlaadt | Kamer herstelt; recente berichten uit het geheugen zijn weg, tenzij opnieuw opgebouwd |
| Speler stuurt te snel | Bericht geweigerd met wachttijd |
| Maximum bereikt | Composer uit; teller op 0 |
| Bericht te lang | Tegenteller en knop uit; geen stille afkapping |
| Netwerk valt weg | "Opnieuw verbinden"; bericht blijft concept |
| Kanaal vol | Max. 20 deelnemers; waarschuwing |
| Spelleider sluit de kamer | Iedereen ziet "Kanaal gesloten"; geen nieuwe berichten |

## Acceptatiecriteria

- [ ] Twee spelers kunnen chatten via de kamer; berichten komen in de juiste volgorde aan.
- [ ] Anonieme modus verbergt namen maar houdt kleur en symbool stabiel.
- [ ] `MaximaleBerichten` en `Snelheid` worden aan de client- en hostkant gehandhaafd.
- [ ] Een late joiner krijgt maximaal `Geschiedenis` berichten, met markering.
- [ ] De host kan dempen, verwijderen, wissen en sluiten; de actie is zichtbaar.
- [ ] Een verbroken verbinding herstelt zonder dubbele berichten.
- [ ] De chat werkt op 320 px, met toetsenbord en schermlezer.
- [ ] Er is geen opslag na de sessie; exporteren waarschuwt over namen.
- [ ] Zonder netwerk zegt de tool eerlijk dat cross-device chat niet kan.
- [ ] `docs/tools/portofoon.md` bevat alle sleutels en voorbeelden.

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| P2P faalt op het netwerk | Chat werkt niet | Duidelijke melding; opdracht mag er niet van afhangen |
| Anonimiteit wordt overschat | Verkeerde verwachting | Uitleg: host ziet namen, techniek kan verbanden zien |
| Spam of ongewenst gedrag | Verpest de sfeer | Rate limit, maximale berichten, hostmoderatie |
| Late joiner mist context | Verwarring | Beperkte geschiedenis uit het hostgeheugen |
| Bestanden/links | Rommel of ongewenste inhoud | v1.0 tekst-only; bijlagen later met limieten |
| Host geheugen groeit | Traagheid | Max. 200 berichten in het geheugen; oudere vallen weg |

## Open beslissingen

| Vraag | Default |
|-------|---------|
| Geschiedenis | 10 berichten |
| Max. berichtlengte | 500 tekens |
| Bijlagen | v1.0 uit; v1.1 afbeeldingen |
| Anoniem | Nee |
| Moderatie | Ja |

## Relaties

- [M05 — Verbindingen](./05-verbindingen.md): kamers, join en privacy.
- [M13 — Mol en rollen](./13-mol-rollen.md): de molpost als aparte, gerichte variant.
- [M17 — Kwaliteit](./17-kwaliteit.md): spam-, reconnect- en privacy-tests.
