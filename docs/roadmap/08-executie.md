# M08 · Executie

[← Schermen](./07-schermen.md) · [Roadmap](./index.md) · [Volgende: timer →](./09-timer.md)

> **Status:** Klaar · **Fase:** C — Tools · **Release:** v0.5
> **Afhankelijk van:** [M06](./06-test.md), [M07](./07-schermen.md) · **Kan starten:** na M07

## Doel

Het spannendste moment van de avond: de executie. Deze tool neemt de ranglijst van de test over, kiest de afvaller volgens de afgesproken regel, en speelt de ceremonie af — één kandidaat tegelijk, groen of rood, met de juiste timing, het juiste geluid en de juiste mate van geheimhouding.

De tool moet ook zonder test werken: de spelleider kan handmatig bepalen wie afvalt, bijvoorbeeld bij een eigen opdracht of een speciale ronde.

## Moderne ceremonie, ouderwetse regie

De presentator houdt de controle. De tool doet de administratie en de timing, maar de volgorde en het moment van onthullen blijven handmatig, tenzij de presentator expliciet "automatisch" kiest. Een verkeerde klik moet altijd ongedaan te maken zijn zonder de hele ceremonie opnieuw te doen.

## Weergave en timing

Weergave en timing zijn twee losse keuzes. Een presentator kan bijvoorbeeld een theatrale projector willen met handmatige klikken, of een privé-uitslag die automatisch doorloopt.

### Weergave

| Weergave | Wat het publiek ziet | Wat de speler ziet |
|----------|----------------------|--------------------|
| **Projector** | Elke kandidaat komt langs; groen of rood op het grote scherm | Niets of een neutrale wachtstand |
| **EigenScherm** | Alleen "De uitslag is binnen" en daarna de afvaller | Het eigen resultaat, privé |
| **Handmatig** | Wat de presentator per kandidaat kiest | Niets, tenzij de presentator een spelersscherm opent |

`EigenScherm` is de meest privacyvriendelijke variant: niemand ziet andermans groene of rode scherm. `Projector` is de meest theatrale. De presentator kiest per avond; de tool legt de keuze uit.

### Timing

| Timing | Verloop |
|--------|---------|
| **Handmatig** | De presentator klikt elke onthulling; `TijdPerSpeler` en `TijdOnthulling` worden alleen als richtlijn getoond |
| **Automatisch** | De ceremonie loopt met de ingestelde tijden en kan op elk moment gepauzeerd worden |

## Configuratie

> **Catalogus:** de tool `Executie` wordt in M08 aan de catalogus toegevoegd.
> M02 kent alleen de acht basistools; tot die tijd is `### Executie` een
> onbekende tool waarvan de waarden wel bewaard blijven.

```text
### Executie
Naam => De executie
Weergave => Projector
Timing => Handmatig
Afvallers => 1
MolRegel => Ja
Volgorde => Ranglijst
OnthulMol => AanHetEind
TijdPerSpeler => 3s
TijdOnthulling => 2s
Geluid => Ja
```

| Sleutel | Type | Default | Betekenis |
|---------|------|---------|-----------|
| `Naam` | tekst | `Executie` | Naam in het draaiboek |
| `Weergave` | keuze `Projector`, `EigenScherm`, `Handmatig` | `Projector` | Waar het publiek de uitslag ziet |
| `Timing` | keuze `Handmatig`, `Automatisch` | `Handmatig` | Wie het tempo bepaalt |
| `Afvallers` | getal | `1` | Aantal afvallers deze ronde |
| `MolRegel` | ja/nee | `Ja` | De mol kan nooit afvallen |
| `Volgorde` | keuze `Ranglijst`, `Willekeurig`, `Handmatig` | `Ranglijst` | Volgorde waarin kandidaten langskomen |
| `OnthulMol` | keuze `AanHetEind`, `Nooit`, `Direct` | `AanHetEind` | Wanneer de mol zichtbaar wordt |
| `TijdPerSpeler` | duur | `3s` | Tijd tussen kandidaten bij `Timing => Automatisch` |
| `TijdOnthulling` | duur | `2s` | Duur van het rode scherm |
| `Geluid` | ja/nee | `Ja` | Geluidseffecten |
| `Bron` | keuze `Test`, `Handmatig` | `Test` | Waar de uitslag vandaan komt |
| `TieBreak` | keuze `Spelleider`, `Snelste`, `MinsteFouten` | `Spelleider` | Wat bij een gelijke stand gebeurt |
| `Vrijstelling` | keuze `Geen`, `Groen`, `Zwart`, `Groep` | `Geen` | Wie is veilig deze ronde |
| `Comeback` | ja/nee | `Nee` | Een afgevallen speler kan terugkomen |
| `Finale` | ja/nee | `Nee` | Laatste aflevering met drie finalisten |
| `Jury` | keuze `Nee`, `Afgevallen`, `TienMollen` | `Nee` | Wie de mol mede aanwijst |
| `Molbrief` | ja/nee | `Nee` | De mol krijgt een brief of video |

## De regels

1. **De mol valt nooit af.** Staat de mol onderaan, dan schuift de afvaller één plek op. De tool toont dat alleen op het spelleiderscherm.
2. **De uitslag komt uit de test of uit de hand.** Bij `Bron => Test` wordt de ranglijst opnieuw berekend uit de laatste testresultaten. Bij `Handmatig` kiest de spelleider.
3. **Gelijke stand is geen automatische beslissing.** De tool toont de kandidaten en laat de spelleider kiezen, tenzij een tie-breakregel is ingesteld.
4. **Geen afvaller is een geldige uitkomst.** Bij een eerste ronde of een speciale opdracht kan de spelleider "niemand" kiezen.
5. **Meerdere afvallers mogen.** De ceremonie herhaalt de reveal voor elke afvaller; de volgorde is instelbaar.
6. **Een correctie is mogelijk tot de reveal.** Daarna alleen via "heropenen" met een logregel.

## Flow

```text
intro → opstelling → per kandidaat → afvaller → (mol onthullen) → terugblik
```

### Intro

- Grote titel: "De executie".
- Korte tekst uit het pakket of standaard: "Jullie hebben gestemd. De uitslag is binnen."
- Geluid: spanning; geen flits.

### Opstelling

- Alle kandidaten op een rij, in de gekozen volgorde.
- De presentator ziet de namen, de ranglijst en de gekozen afvaller; het publiek ziet alleen de namen.
- "Begin" start de eerste onthulling.

### Per kandidaat

- Naam groot in beeld.
- Kort moment van stilte (instelbaar).
- Groen: "Je blijft." of Rood: "Je ligt eruit." — kleur, icoon én tekst.
- Geluid: goed/fout, met mute.
- De presentator kan "overslaan", "opnieuw" of "pauze".

### Afvaller

- Het rode scherm blijft staan; de naam wordt herhaald.
- De presentator kan een korte tekst tonen ("De groep heeft gesproken.").
- Bij `EigenScherm` krijgt alleen de afvaller het rode scherm; de rest ziet "Je blijft."

### Mol onthullen

- Alleen als `OnthulMol` dat toestaat en de avond ten einde is.
- De mol krijgt een eigen scherm; het publiek ziet de naam pas na de klik van de presentator.
- Geen automatische onthulling als de avond nog doorgaat.

### Terugblik

- Overzicht: wie is afgevallen, wie zit nog in het spel, de pot en de stand.
- Export van de ceremonie naar het sessielog.

## Bediening

- Grote knoppen: **Begin**, **Volgende**, **Pauze**, **Overslaan**, **Opnieuw**, **Stop**.
- Toetsenbord: spatie = volgende, `P` = pauze, `Ctrl+.` = stop (met bevestiging). `Esc` sluit alleen een dialoog; zie het globale overzicht in [M04](./04-app-en-sessies.md).
- Een "noodknop" brengt het scherm terug naar zwart zonder de ceremonie te verliezen.
- De presentator ziet een compacte status: "Kandidaat 3 van 7", "Afvaller: Noor", "Mol: …".
- Een verkeerde reveal is met "Ongedaan maken" terug te draaien zolang de volgende kandidaat niet is gestart.

## Privacy

- In `EigenScherm` gaat het resultaat alleen naar het apparaat van die speler, versleuteld via de bestaande WebRTC-verbinding.
- De projector toont nooit de mol voordat de presentator dat expliciet doet.
- De spelleider ziet altijd alles; dat is onvermijdelijk en wordt in de UI duidelijk gemaakt.
- Na de ceremonie kan de uitslag uit de sessie worden verwijderd; de export is dan de enige kopie.
- Bij een gedeeld scherm of een meekijkende buurman is privacy beperkt; de tool waarschuwt bij `Projector`.

## Toegankelijkheid en sfeer

- Kleur is nooit het enige signaal: een vinkje/kruis en de woorden "Je blijft"/"Je ligt eruit".
- Schermlezers krijgen "Kandidaat 3 van 7: Noor. Je blijft." via een live region.
- `prefers-reduced-motion` schakelt alle reveal-animaties uit; het resultaat verschijnt direct.
- Geen snelle flitsen; het rode scherm is statisch en hoog contrast.
- Geluid is optioneel; de tekst draagt de betekenis.
- De ceremonie is volledig met het toetsenbord te bedienen.

## Randgevallen

| Situatie | Gedrag |
|----------|--------|
| Mol staat onderaan | Mol blijft; de volgende laagste valt af; alleen spelleider ziet de reden |
| Gelijke stand | Kandidatenlijst + "Kies de afvaller" |
| Niemand af | "Geen afvaller" is een expliciete knop |
| Speler is niet verbonden | `EigenScherm` toont "niet online"; de projector kan het resultaat toch tonen |
| Testresultaten ontbreken | Waarschuwing; handmatige modus blijft werken |
| Per ongeluk twee keer volgende | De tweede klik wordt genegeerd tot de reveal klaar is |
| Spelleider herlaadt | De ceremonie hervat bij de laatste stap; de uitslag blijft |
| Publiek ziet de mol te vroeg | Alleen via een expliciete "onthul"-knop; geen automatische hint |
| Iemand wil niet meedoen | "Passeer" zonder af te vallen; de host kan de speler uit de lijst halen |

## Extra ceremonievormen

Naast de standaardexecutie kent het systeem een aantal varianten. Ze zijn
optioneel en veranderen niets aan de kern: één kandidaat per keer, groen of
rood, met de presentator aan het roer.

| Variant | Configuratie | Verloop |
|---------|--------------|---------|
| **Groepsvrijstelling** | `Vrijstelling => Groep` | Het winnende team blijft; de rest gaat naar de test |
| **Zwarte vrijstelling** | `Vrijstelling => Zwart` | De eigenaar kiest wie afvalt |
| **Dubbele afvaller** | `Afvallers => 2` | Twee rode schermen; de volgorde is instelbaar |
| **Comeback** | `Comeback => Ja` | Een afgevallen speler kan terugkomen na een opdracht |
| **Finale** | `Finale => Ja` | Drie finalisten, een laatste test, daarna de mol |
| **Jury** | `Jury => TienMollen` | De afgevallen spelers stemmen op de mol |
| **Molbrief** | `Molbrief => Ja` | De mol krijgt een envelop of video op het einde |
| **Geen executie** | `Afvallers => 0` | Alleen de uitslag en de stand |

- Een groepsvrijstelling vraagt om de teamindeling uit de sessie; zonder
  teams is de optie verborgen.
- Een comeback vraagt om een expliciete keuze van de spelleider; de app
  herberekent de ranglijst niet stil.
- De finale gebruikt de laatste test en de laatste executie; de mol wordt pas
  onthuld als de presentator dat doet.
- De jury is geheim: de stemmen gaan naar de host, niet naar de projector.

De volledige systemen en de kas staan in
[M20](./20-spelsystemen-en-geld.md).

## Acceptatiecriteria

- [x] Een executie met 8 kandidaten, 1 afvaller en de mol onderaan verloopt correct.
- [x] Groene, zwarte en groepsvrijstellingen werken zonder de mol te onthullen.
- [x] Een dubbele afvaller, comeback, finale en jury zijn te draaien.
- [x] `Projector` en `EigenScherm` geven het juiste beeld op het juiste apparaat.
- [x] `Weergave` en `Timing` zijn onafhankelijk te kiezen; elke combinatie start zonder fout.
- [x] De mol wordt nooit automatisch onthuld of afgewezen.
- [x] Een gelijke stand vraagt om een keuze en crasht niet.
- [x] "Ongedaan maken" werkt vóór de volgende kandidaat.
- [x] Een herlaad hervat de ceremonie op dezelfde stap.
- [x] De uitslag gaat naar het sessielog en is exporteerbaar.
- [x] Kleur, icoon en tekst geven dezelfde betekenis; reduced motion werkt.
- [x] De ceremonie is volledig met het toetsenbord te bedienen.
- [x] `docs/tools/executie.md` bevat alle sleutels en een voorbeeld.

### Hoe de varianten nu werken

- **Finale** zet geen afvaller meer neer. Iedereen blijft en jij onthult de mol
  aan het einde. De laatste test en de drie finalisten komen met de
  spelsystemen uit M20.
- **Groepsvrijstelling** valt terug op jouw keuze zolang er nog geen teams in de
  sessie staan. Je kiest dan zelf wie veilig is.
- **EigenScherm** stuurt per speler een eigen bericht met alleen "wacht",
  "blijft" of "eruit". De mol krijgt nooit rood.

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Verkeerde afvaller door een tie | Onherstelbare avond | Tie-break expliciet, bevestiging, undo |
| Mol lekt voortijdig | Spel kapot | Mol alleen op spelleiderscherm; onthulknop |
| Projector toont individuele resultaten | Privacy-issue | `EigenScherm` als veilige default aanraden |
| Te veel drama/vertraging | Avond loopt uit | Tijden instelbaar, "overslaan" |
| Testresultaten zijn verouderd | Verkeerde ranglijst | "Opnieuw berekenen" vóór de start |
| Geluid/flitsen | Overprikkeling | Optioneel, 3 Hz-grens, reduced motion |

## Open beslissingen

| Vraag | Default |
|-------|---------|
| Standaardweergave | `Projector` |
| Standaardtiming | `Handmatig` |
| Mol onthullen | `AanHetEind` |
| Aantal afvallers | 1 |
| Tie-break | Spelleider kiest |
| Undo-venster | Tot de volgende kandidaat start |

## Relaties

- [M06 — Test](./06-test.md): levert de ranglijst.
- [M07 — Schermen](./07-schermen.md): de scène die de ceremonie start.
- [M13 — Mol en rollen](./13-mol-rollen.md): de rolcheck en de mol-onthulling.
- [M14 — Spelleider](./14-spelleider.md): het draaiboek en de pot.
