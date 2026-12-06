# M12 · Hoofdkwartier

[← Portofoon](./11-portofoon.md) · [Roadmap](../../ROADMAP.md) · [Volgende: mol en rollen →](./13-mol-rollen.md)

> **Status:** Te doen · **Fase:** C — Tools · **Release:** v1.1 (experimenteel)
> **Afhankelijk van:** [M05](./05-verbindingen.md), [M07](./07-schermen.md) · **Kan starten:** na M05

## Doel

Een klein controlecentrum voor opdrachten waarbij de spelleider moet meekijken of meeluisteren: een laserparcours, een sluipopdracht, een kamer waar iets stiekem moet gebeuren. Deelnemers zetten hun telefoon of laptop als camera neer; de spelleider ziet een raster met beelden en kan gericht meekijken.

Dit is de meest invasieve tool van het systeem. Daarom is hij **experimenteel**, **opt-in**, **zichtbaar** en **lokaal**. Geen verborgen bewaking, geen cloud, geen opname zonder expliciete toestemming.

## Waarschuwing vooraf

Deze tool:

- vraagt toegang tot camera en microfoon;
- werkt alleen in een **secure context** (HTTPS of `localhost`), niet betrouwbaar vanaf `file://`;
- kan bij veel streams de batterij, warmte en het netwerk van de deelnemers belasten;
- is niet geschikt voor een thuisfeest met een slechte wifi;
- mag nooit worden gebruikt zonder dat iedereen weet dat hij wordt gefilmd of beluisterd.

De app toont deze waarschuwing vóór de eerste keer en laat de gebruiker expliciet "Ik begrijp het" kiezen.

## Gebruiksscenario's

| Scenario | Wat de spelleider ziet | Wat de deelnemer doet |
|----------|------------------------|-----------------------|
| Laserparcours | Live beeld van de kamer | Telefoon op een statief/tafel, camera aan |
| Sluipopdracht | Beeld + geluid | Telefoon in de zak/op de borst, audio aan |
| Kamerbewaking | Stilstaand beeld of lage fps | Oude telefoon als vaste camera |
| Reactie van het publiek | Beeld zonder geluid | Toestemming geven, daarna vergeten |

## Configuratie

```text
# Tool => Hoofdkwartier
Naam => Controlekamer
Kanalen => 4
Resolutie => 480p
Audio => Ja
Opnemen => Nee
MaxDuur => 30m
Indicator => Ja
```

| Sleutel | Type | Default | Betekenis |
|---------|------|---------|-----------|
| `Naam` | tekst | `Hoofdkwartier` | Naam in het draaiboek |
| `Kanalen` | getal | `4` | Maximaal aantal streams (2–6) |
| `Resolutie` | keuze `360p`, `480p`, `720p` | `480p` | Beeldkwaliteit |
| `Audio` | ja/nee | `Ja` | Geluid meesturen |
| `Opnemen` | ja/nee | `Nee` | Lokale opname toestaan |
| `MaxDuur` | duur | `30m` | Automatische stop |
| `Indicator` | ja/nee | `Ja` | Rode/groene opname-indicator tonen |

## Flow

### Spelleider

1. Opent `#/hoofdkwartier` op de host.
2. Kiest "Kamer openen"; de app toont een QR en een korte code.
3. Ziet een raster met lege tegels en een deelnemerslijst.
4. Kan een tegel vergroten, dempen, een snapshot maken of de stream stoppen.
5. Ziet per deelnemer: verbonden, resolutie, latentie, batterij-indicatie (als de browser dat deelt), audio aan/uit.
6. Kan de kamer sluiten; alle camera's stoppen dan.

### Deelnemer

1. Opent de link/QR op de telefoon.
2. Ziet een toestemmingsscherm: wie kijkt mee, waarvoor, hoe lang, en hoe je stopt.
3. Geeft toestemming voor camera (en eventueel microfoon).
4. Ziet een preview en een duidelijke "Camera staat aan"-indicator.
5. Kan op elk moment stoppen; de stream eindigt direct.
6. Ziet nooit de andere streams of de spelleiderinterface.

### Projectie

- Het hoofdscherm kan één stream of een raster tonen.
- Geen bediening op de projector.
- Geen opname-indicator verbergen: als er wordt opgenomen, staat dat in beeld.

## Techniek

- `getUserMedia` met `video: { width: 640, height: 480, frameRate: 15 }` als startpunt.
- Streams via WebRTC (Trystero); geen server die video opslaat.
- Maximaal 6 streams; boven de 4 waarschuwt de app voor bandbreedte.
- Audio standaard uit bij meer dan 2 streams; de host kan per tegel aanzetten.
- Wake lock op de camera-telefoon; waarschuwing bij lege batterij.
- Bij een netwerk met client-isolatie werkt dit niet; de app valt terug op "lokaal opnemen en later inleveren".
- De host kan de resolutie verlagen als het beeld stottert.

### Secure context

| Context | Camera |
|---------|--------|
| `https://` | Ja, na toestemming |
| `http://localhost` | Ja |
| `file://` | Soms in Chrome, niet gegarandeerd; niet ondersteund |
| `http://` op een LAN-IP | Nee in de meeste browsers |

Daarom is Hoofdkwartier alleen beschikbaar in de gehoste build of via een lokale `localhost`-server. De single-file build toont een uitleg in plaats van een kapotte knop.

## Opnemen

- Standaard uit.
- Alleen lokaal, door de host, per stream of als raster (voor zover de browser dat ondersteunt).
- Formaat: WebM (MediaRecorder), bestandsnaam met datum en deelnemer.
- Maximale duur `MaxDuur`; daarna stopt de opname automatisch.
- Een zichtbare opname-indicator blijft in beeld zolang er wordt opgenomen.
- Na het stoppen kan de host het bestand downloaden; er wordt niets geüpload.
- De app waarschuwt: "Overleg met je deelnemers; opnames kunnen persoonsgegevens bevatten."

## Toestemming en ethiek

Dit is geen juridisch advies, maar de minimumregels:

1. **Iedereen weet het.** Geen verborgen camera's, geen "verrassingsopname".
2. **Doel gebonden.** Alleen voor de opdracht, niet voor sfeerbeelden of promotie.
3. **Kort.** De stream stopt na de opdracht; `MaxDuur` is een vangnet.
4. **Lokaal.** Geen upload, geen cloud, geen analytics.
5. **Verwijderbaar.** De host kan opnames verwijderen; de deelnemer kan stoppen.
6. **Minderjarigen.** Vraag ouders/begeleiders; de organisator is verantwoordelijk.
7. **Geen verplichting.** Een speler mag weigeren en een alternatieve rol krijgen.

De app toont deze punten in het toestemmingsscherm en in de documentatie.

## Fallbacks

| Situatie | Fallback |
|----------|----------|
| Camera geweigerd | Alleen audio, of een rol zonder camera |
| Geen HTTPS | Uitleg; gebruik de gehoste versie of `localhost` |
| Te veel streams | Resolutie verlagen, aantal beperken, alleen audio |
| Slecht netwerk | Lokale opname en later inleveren |
| Batterij leeg | Wake lock en waarschuwing; reserve-telefoon |
| Browser ondersteunt geen WebRTC | Geen live; lokale opname |

## Privacy en veiligheid

- Streams zijn WebRTC-versleuteld, maar peers zien IP's.
- De host is de enige die streams ontvangt; andere deelnemers zien elkaar niet.
- Geen opname zonder indicator en toestemming.
- Geen automatische gezichtsherkenning, geen AI, geen analyse.
- De app bewaart geen video in de sessie; alleen een eventueel gedownload bestand.
- Bij het sluiten van de kamer worden alle sporen in het geheugen vrijgegeven.

## Toegankelijkheid

- Het toestemmingsscherm is met toetsenbord en schermlezer te bedienen.
- Status "camera aan" is tekst + icoon, niet alleen een rood lampje.
- De hostinterface heeft een lijstweergave als het raster te klein is.
- Geen flitsende previews; geen automatisch afspelen van audio.
- Een deelnemer die niet kan zien, krijgt een gesproken status ("camera staat aan").

## Randgevallen

| Situatie | Gedrag |
|----------|--------|
| Deelnemer trekt toestemming in | Stream stopt; host ziet "gestopt" |
| Host herlaadt | Kamer herstelt; deelnemers moeten opnieuw toestemming geven |
| Deelnemer verlaat de pagina | Stream stopt; tegel wordt leeg |
| Meer dan `Kanalen` | Extra deelnemer krijgt "vol"; host kan iemand verwijderen |
| Opname mislukt | Fout met reden; geen stille mislukking |
| Netwerk valt weg | "Opnieuw verbinden"; na time-out stoppen |
| Browser vraagt om toestemming per bezoek | Uitleg; geen workaround |

## Acceptatiecriteria

- [ ] Een host en twee camera-telefoons zien elkaar in het raster.
- [ ] De deelnemer ziet een duidelijk toestemmingsscherm en kan direct stoppen.
- [ ] Zonder HTTPS verschijnt een uitleg, geen kapotte camera-knop.
- [ ] Audio kan per tegel aan/uit; boven 2 streams staat het standaard uit.
- [ ] Een opname start alleen na expliciete toestemming en toont een indicator.
- [ ] De kamer sluit alle streams bij "Stop".
- [ ] Een deelnemer die weigert, kan een alternatieve rol krijgen.
- [ ] De tool werkt niet in de single-file build en legt uit waarom.
- [ ] `docs/tools/hoofdkwartier.md` bevat de eisen, grenzen en het toestemmingsformulier.
- [ ] Er is een handmatige test op ten minste twee echte telefoons en één laptop.

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Camera zonder toestemming | Ethisch en juridisch probleem | Indicator, toestemmingsscherm, geen verborgen modus |
| `file://` ondersteunt geen camera | Tool werkt niet offline | Duidelijke uitleg; alleen hosted/localhost |
| Bandbreedte en batterij | Streams vallen weg | Max. 6, 480p, audio beperkt, waarschuwing |
| Opname lekt | Privacy-issue | Lokaal, geen upload, verwijderknop |
| Gasten-wifi blokkeert P2P | Geen stream | Fallback naar lokale opname |
| Te complex voor v1.0 | Vertraging | Expliciet v1.1 en experimenteel; mag vervallen |

## Open beslissingen

| Vraag | Default |
|-------|---------|
| Release | v1.1, experimenteel |
| Max. streams | 4 (harde grens 6) |
| Audio | Aan, maar standaard uit boven 2 streams |
| Opnemen | Nee |
| Opslag | Geen; alleen download |

## Relaties

- [M05 — Verbindingen](./05-verbindingen.md): WebRTC en kamers.
- [M07 — Schermen](./07-schermen.md): een stream op de projector.
- [M17 — Kwaliteit](./17-kwaliteit.md): privacy- en apparaattests.
- [M19 — Community](./19-community-en-lancering.md): ethische richtlijnen.
