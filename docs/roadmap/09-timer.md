# M09 · Timer

[← Executie](./08-executie.md) · [Roadmap](./index.md) · [Volgende: code →](./10-code.md)

> **Status:** Klaar · **Fase:** C — Tools · **Release:** v0.5
> **Afhankelijk van:** [M04](./04-app-en-sessies.md), [M07](./07-schermen.md) · **Kan starten:** na M07

## Doel

Een grote, betrouwbare klok voor elke opdracht. De timer is bewust simpel: starten, stoppen, tijd toevoegen, een alarm als de tijd om is. Maar hij moet ook tegen een feestavond kunnen: een slapende laptop, een projector die blijft hangen, een speler die de tijd wil verkorten, en een presentator die halverwege van gedachten verandert.

De timer is een van de meest gebruikte tools. Hij moet sneller te openen zijn dan een telefoonklok en mooier op een projectiescherm.

## Configuratie

> **Wat er staat:** de timer uit dit schema is gebouwd. De pure kern staat in
> `src/core/timer/`, de sessielaag in `src/app/timer-sessie.ts` en de UI in
> `TimerPaneel.svelte` en `TimerWeergave.svelte`. De naslag staat in
> [docs/tools/timer.md](../tools/timer.md).

```text
### Timer
Naam => hoofdklok
Duur => 20m
Aftellen => Ja
Interactief => Stop
Alarm => Ja
Waarschuwing => 2m
Fases => 5m | 10m | 5m
FaseNamen => Verkenning | Uitvoering | Eindspurt
Start => Handmatig
Geluid => Ja
Weergave => Groot
```

| Sleutel | Type | Default | Betekenis |
|---------|------|---------|-----------|
| `Naam` | tekst | `Timer` | Naam van deze timerinstantie |
| `Duur` | duur | `5m` in de editor | Totale duur; zonder `Duur` in een bestand bepaalt de som van `Fases` de duur |
| `Aftellen` | ja/nee | `Ja` | Aftellen of optellen |
| `Interactief` | keuze `Nee`, `Stop`, `Ja` | `Stop` | Wie mag wat bedienen |
| `Alarm` | ja/nee | `Ja` | Geluid en flits bij 0 |
| `Waarschuwing` | duur | geen | Kleur/waarschuwing vóór het einde |
| `Fases` | lijst | leeg | Opeenvolgende fasen; de som is de totale duur |
| `FaseNamen` | lijst | leeg | Namen per fase |
| `Start` | keuze `Handmatig`, `Automatisch` | `Handmatig` | `Handmatig` wacht op de startknop; `Automatisch` start zodra de tool opent |
| `Geluid` | ja/nee | `Ja` | Tikken/waarschuwingen |
| `Weergave` | keuze `Groot`, `Compact` | `Groot` | Projector of telefoon |
| `Verlengen` | duur | `1m` | Stap voor de +-knop |
| `PerSpeler` | ja/nee | `Nee` | Beurt-timer: na stop gaat de volgende speler verder |
| `Modus` | keuze `Aftellen`, `Opbouwen`, `Knop`, `Bom`, `Veiling` | `Aftellen` | Spelvorm |
| `BomMin` | duur | `30s` | Kortste lont |
| `BomMax` | duur | `2m` | Langste lont |
| `BodStap` | getal | `50` | Stap van de veilingklok |
| `Synchroniseer` | ja/nee | `Nee` | Alle apparaten starten samen |
| `Verborgen` | ja/nee | `Nee` | Spelers zien de rest niet |
| `TijdAlsGeld` | ja/nee | `Nee` | Seconden zijn bezit |
| `Straf` | duur | `0s` | Tijdstraf bij een fout |

De editor vult `5m` in als standaard. Schrijft iemand een bestand zonder
`Duur`, dan bepaalt de som van `Fases` de duur. Staat er wel een `Duur` en
wijkt die af van de som, dan meldt de validator dat en weigert de start.

### `Interactief`

| Waarde | De speler ziet | De spelleider ziet |
|--------|----------------|--------------------|
| `Nee` | Alleen de klok | Start/pauze/reset |
| `Stop` | Een stopknop | Alles |
| `Ja` | Start, pauze, +, −, reset | Alles, plus vergrendelen |

De spelleider kan de bediening altijd overnemen. "Vergrendelen" verbergt de knoppen op het scherm maar laat de timer doorlopen.

## Tijdberekening

De timer telt nooit met een opgetelde seconde per interval. Hij bewaart:

```ts
{
  status: "loopt",
  startOp: 1_763_000_000_000,  // Date.now()
  verstrekenMs: 0,
  correctieMs: 0,
  bomDuurMs: null,
  beurt: 0,
  revisie: 1
}
```

De weergave berekent elke tick:

```text
verstreken = verstrekenMs + (nu − startOp)
rest = duur + correctieMs − verstreken
```

Daardoor:

- blijft de timer kloppen als de tab even slaapt;
- herstelt hij na een herlaad;
- gaat hij niet achterlopen door een drukke render;
- kan de presentator pauzeren en hervatten zonder drift.

De ticker draait op 4 Hz voor de weergave, maar de waarde komt uit de timestamp. Bij een verborgen tab stopt de ticker; bij terugkomst wordt direct bijgerekend.

**Grens:** een browser kan een tab volledig bevriezen of de laptop laten slapen. De timer kan dan niet betrouwbaar afgaan. De app waarschuwt vóór een lange opdracht: "Houd dit scherm open en voorkom slaapstand." Wakelock helpt, maar is geen garantie.

## Fases

- `Fases => 5m | 10m | 5m` maakt drie fasen; de timer toont "Fase 2 van 3: Uitvoering".
- `Waarschuwing` geldt per fase: bij elke fasewissel wordt de waarschuwing opnieuw gezet. Zonder fasen geldt hij voor de hele timer.
- De timer stopt niet tussen fasen; hij loopt door en wisselt van label.
- `FaseNamen` is optioneel; zonder namen toont de timer "Fase 2".
- De som van de fasen is de totale duur. Zonder `Duur` vult de editor niets in en geldt de som. Staat er wél een `Duur`, dan moeten beide gelijk zijn; anders weigert de validator het bestand met een regelnummer. De editor toont de som en biedt "neem som over".
- De presentator kan een fase overslaan of verlengen.

## Beurt-timer

`PerSpeler => Ja` maakt een timer die na elke stop naar de volgende speler gaat.

- De spelerslijst komt uit de sessie.
- De timer toont "Aan de beurt: Noor" en "Nog 2 spelers".
- Na de laatste speler stopt de reeks en toont "Ronde klaar".
- De presentator kan terug, overslaan of opnieuw beginnen.
- Geschikt voor snelle beurten (kaarten, dobbelen, onderhandelen), niet voor een uitgebreide test.

## Weergave

### Groot (projector)

- Cijfers vullen het scherm, tabulaire cijfers, geen proportional-fonts.
- Formaat: `MM:SS`, bij meer dan een uur `U:MM:SS`.
- Label boven de klok; fase en waarschuwing eronder.
- Een dunne voortgangsbalk of ring; geen bewegende achtergrond.
- Bij 0: groot "TIJD" en een rustige, niet-flitsende achtergrond.
- Bij `Waarschuwing`: accentkleur en een korte tekst "Nog 2 minuten".
- Bij `prefers-reduced-motion`: geen pulsen, alleen kleur en tekst.

### Compact (telefoon)

- Zelfde waarde, kleinere typografie.
- Grote duimknoppen: Start/Pauze, +, −, Reset.
- De timer blijft leesbaar in een donkere kamer; contrast volgens thema.

## Bediening

| Actie | Spelleider | Speler (`Interactief => Ja`) |
|-------|------------|------------------------------|
| Start/pauze | Ja | Ja |
| + / − (`Verlengen`) | Ja | Ja |
| Reset | Ja | Ja, met bevestiging |
| Stop | Ja | Ja |
| Fase overslaan | Ja | Nee |
| Vergrendelen | Ja | Nee |

Sneltoetsen (presentator): `Spatie` start/pauze, `R` reset, `+`/`-` verlengen, `F` fullscreen, `M` mute.

## Alarm

- Speelt één keer een geluid en toont een statische flits; daarna blijft "TIJD" staan.
- Stopt met één klik of toets.
- Vibration API waar beschikbaar; geen vereiste.
- Werkt alleen als audio al is ontgrendeld (eerste tik in de lobby).
- Bij een geblokkeerde audio toont de app een visuele waarschuwing en een "Geluid testen"-knop.
- Geen herhalend alarm dat niet te stoppen is.

## Koppeling met andere tools

- **Schermen (M07):** een `Timer`-scène toont de lopende timer op de projector.
- **Draaiboek (M14):** "Start timer" en "Pauzeer timer" zijn commando's vanuit het draaiboek.
- **Test (M06):** de test heeft een eigen tijd per vraag; de timer is een aparte tool, geen vervanging.
- **Code (M10):** een slot kan een timer starten of stoppen bij succes.

## Randgevallen

| Situatie | Gedrag |
|----------|--------|
| Tab slaapt | Bij terugkomst wordt de juiste rest berekend |
| Laptop in slaapstand | Niet gegarandeerd; waarschuwing vóór de start |
| Klok van het systeem verspringt | Verstreken tijd op basis van timestamps; sprong kan de rest beïnvloeden, dus de timer gebruikt een monotone bron waar mogelijk |
| Timer op 0 | Alarm één keer; "TIJD" blijft staan |
| Twee timers tegelijk | Elke instantie heeft eigen status; de projector toont er één |
| Presentator herlaadt | Timer herstelt uit de sessie |
| Speler verlengt zonder recht | Server/host weigert; knop verborgen |
| Duur 0 | Fout bij validatie; minimaal 1 seconde |
| Fases en `Duur` verschillen | Validatiefout met regelnummer; de timer start niet met tegenstrijdige waarden |

## Toegankelijkheid

- De klok is tekst, geen canvas; schermlezers kunnen de rest lezen als de presentator dat toestaat.
- Grote cijfers met voldoende contrast; geen kleur als enige waarschuwing.
- Geen flits boven 3 Hz.
- Bediening met toetsenbord; knoppen hebben labels.
- Een speler die niet kan zien, hoort op verzoek de rest ("nog 5 minuten") via de spelleider of een optionele gesproken cue.

## Spelvormen met tijd

De timer is ook een spelsysteem. Naast aftellen kent het systeem een aantal
vormen die in de series terugkomen. Ze gebruiken dezelfde timestamp-motor.

| Vorm | Configuratie | Verloop |
|------|--------------|---------|
| **Push-the-button** | `Modus => Knop` | Iedereen heeft een knop; de eerste indrukker wint |
| **Bom** | `Modus => Bom`, `BomMin => 30s`, `BomMax => 2m` | De timer tikt naar een geheime nul; niemand ziet hoe lang |
| **Veilingklok** | `Modus => Veiling`, `BodStap => 50` | De klok loopt terug; biedingen verlengen of stoppen hem |
| **Verborgen timer** | `Verborgen => Ja` | Spelers zien de rest niet; de spelleider wel |
| **Tijd als geld** | `TijdAlsGeld => Ja` | Seconden zijn te koop, te stelen of in te zetten |
| **Tijdstraf** | `Straf => 10s` | Een fout antwoord kost tijd |
| **Synchroon** | `Synchroniseer => Ja` | Alle apparaten starten op hetzelfde moment |

Regels:

- Een bom heeft een minimum en maximum; de werkelijke nul is willekeurig en
  wordt nooit naar de spelers gestuurd.
- Een veilingklok stopt pas bij de laatste klik of bij nul; de host kan
  verlengen.
- `Verborgen` verbergt alleen de weergave, niet de status; de spelleider ziet
  altijd de rest.
- `Synchroniseer` gebruikt de hostklok; bij een verbroken verbinding valt de
  timer terug op de lokale klok en waarschuwt.
- Tijdstraf is nooit negatief; de timer stopt op nul.

De systemen rond geld en inzet staan in
[M20](./20-spelsystemen-en-geld.md).

## Acceptatiecriteria

- [x] Een timer van 20 minuten loopt na 20 minuten exact op 0, ook na een verborgen tab. _(De rekenkern is getest. De echte twintig minuten staan als handmatige controle in [M25](./25-menselijke-acceptatie.md).)_
- [x] Push-the-button, bom, veilingklok, verborgen timer en tijdstraf werken.
  De knop en het bod zijn vanaf de telefoon speelbaar, met een Playwright-test.
- [x] Pauzeren, hervatten, +, − en reset werken zonder drift.
- [x] Fases wisselen op de juiste momenten en tonen de juiste namen.
- [x] `Interactief => Nee/Stop/Ja` verbergt en toont precies de juiste knoppen.
- [x] Het alarm gaat één keer af, stopt met één klik en flitst niet boven 3 Hz. _(Het geluid zelf is niet in een browser gemeten.)_
- [x] De projectieweergave is leesbaar op 1280×720 en 1920×1080. _(De visuele controle staat in [M25](./25-menselijke-acceptatie.md).)_
- [x] Een herlaad herstelt de timer en de resterende tijd.
- [x] `PerSpeler` gaat correct door de spelerslijst.
- [x] Alleen `Fases` zonder `Duur` gebruikt de som; een afwijkende expliciete `Duur` geeft een validatiefout.
- [x] De timer werkt volledig offline en zonder thema-assets.
- [x] `docs/tools/timer.md` bevat alle sleutels en een voorbeeld.

## Bewijs

- `bun test tests/timer-kern.test.ts` — 32 pass.
- `bun test tests/timer-sessie.test.ts` — 7 pass, inclusief de directe start.
- `bun test tests/timer-docs.test.ts` — 4 pass.
- `bunx playwright test e2e/m09-timer.spec.ts` — 5 pass: starten, verlengen,
  pauzeren, herladen, het alarm op nul, een speler die zelf stopt, een speler
  die op de knop drukt en een speler die biedt.
- `bun run typecheck` en `bunx svelte-check` — 0 fouten.

## Grenzen van deze ronde

- De losse toolpagina `#/tool/timer` draait nog op de eenvoudige timer uit
  M02. De sessietimer in de spelleider en op de schermroute is de nieuwe.
- De knop en het bod werken op de telefoon van een toegelaten speler. De
  spelleider houdt de regie met starten en vergrendelen.
- De leesbaarheid op een echte projector en de hoorbaarheid van het alarm
  zijn visuele en auditieve checks voor M17.
- `TijdAlsGeld` is een vlag met een stand in de state. De spelsystemen die
  erop bouwen staan in M20.

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Browser bevriest de tab | Timer mist het einde | Wakelock, waarschuwing, timestamp-catch-up |
| Audio geblokkeerd | Geen alarm | Geluid testen, visuele cue, mute-status |
| Te veel knoppen | Presentator drukt mis | `Interactief`-niveaus, vergrendelen |
| Projector te klein | Niemand ziet de tijd | Grote typografie, fullscreen, preview |
| Klokdrift | Opdracht te kort/lang | Timestamp-gebaseerd, geen opgetelde seconden |
| Fases verwarren | Verkeerde fase getoond | Duidelijke labels, som-validatie |

## Open beslissingen

| Vraag | Default |
|-------|---------|
| Bare getal bij duur | Minuten |
| Fasesom vs `Duur` | Zonder `Duur` wint de som; met een afwijkende `Duur` volgt een validatiefout |
| Alarm bij 0 | Eén keer, daarna statisch |
| Meerdere timers op één scherm | Eén zichtbaar; andere in het draaiboek |
| Gesproken tijdwaarschuwing | Nee in v1.0 |

## Relaties

- [M07 — Schermen](./07-schermen.md): toont de timer op de projector.
- [M14 — Spelleider](./14-spelleider.md): start/pauzeert de timer vanuit het draaiboek.
- [M10 — Code](./10-code.md): kan de timer stoppen bij een goed antwoord.
- [M17 — Kwaliteit](./17-kwaliteit.md): drift-, slaap- en alarmtests.
