# M12 — Hoofdkwartier

> **Status:** Klaar · **Fase:** C — Tools · **Release:** v1.0

Een controlekamer waarin spelers hun telefoon of laptop als camera of scherm
neerzetten. De spelleider ziet alle kanalen in een raster, kan meekijken,
meepraten, notities klaarzetten, statussen bijhouden, snapshots maken en
opnames bewaren voor later.

## Wat het is

Het hoofdkwartier is meer dan vier camera's. Elk kanaal is een eigen vlak met
een naam, een kleur, een bron, een notitie, een status en een chat. Een kanaal
kan een camera zijn, een gedeeld scherm, een chatbord of een statusbord. Je
kunt meerdere controlekamers in één pakket zetten, elk met een eigen inhoud.

De vier voorbeelden uit het oude plan zijn nog steeds mogelijk:

- **Laserparcours**: een camera op de gang, een statusbord met **Bezig**,
  **Klaar** en **Hulp nodig**, een notitie met de veiligheidslijn.
- **Keuken**: een gedeeld scherm met het recept, een chat voor overleg.
- **Sluiproute**: meerdere camera's op één kanaal, zonder chat.
- **Organisatie**: een kanaal zonder camera voor het draaiboek, de planning en
  mededelingen aan alle deelnemers.

Maar niets is verplicht. Een lege kamer met alleen een chat werkt ook.

## Zo werkt het

1. De spelleider opent de sessie en het paneel **Het hoofdkwartier**.
2. De spelleider drukt op **Start het hoofdkwartier**. De kamer opent.
3. Spelers kiezen een kanaal en drukken op **Camera aanzetten** of **Scherm
   delen**. Hun beeld komt in het raster van de spelleider.
4. De spelleider klikt op een tegel voor geluid, een snapshot, een opname of
   een grote weergave.
5. **Stop het hoofdkwartier** stopt alle camera's. De chat en de opnames
   blijven in de sessie en komen op de tijdlijn van de herinneringen.

Een speler kan op elk moment van kanaal wisselen, zijn camera stoppen of zijn
scherm delen. De spelleider kan kanalen toevoegen, hernoemen, verplaatsen en
verwijderen zonder de sessie te herstarten.

## Keuzes

- **Alles is instelbaar.** Kanalen, kleuren, bron, chat, audio, opnemen,
  kwaliteit, fps, raster, tegelgrootte, geschiedenis, limieten. De waarden in
  het `.widm`-bestand zijn het startpunt. Daarna past de spelleider alles live
  aan in het paneel.
- **Geen vaste bovengrens op kanalen of camera's.** `Kanalen` bepaalt hoeveel
  lege kanalen je krijgt zonder records. `Apparaten` per kanaal is 0
  (onbeperkt) of een getal dat de groep zelf kiest. Er is geen code die zegt
  dat een feest maar vier camera's mag hebben.
- **Opnemen staat aan.** Geen extra scherm, geen verplichte indicator. De
  host kan de indicator aanzetten als hij dat wil. Elke opname downloadt meteen
  als WebM-bestand en komt als moment op de tijdlijn.
- **Meerdere kamers.** Elk `### Hoofdkwartier`-blok is een eigen kamer met
  eigen kanalen, chat, status en opnames. Ze kunnen tegelijk open zijn.
- **Spelers zien wat ze nodig hebben.** De projectie bevat alleen het eigen
  kanaal, de eigen status en de chat die voor hen bedoeld is. De volledige
  staat blijft bij de spelleider.

## Alle sleutels

De volledige lijst met standaardwaarden en uitleg staat in
[Hoofdkwartier](/tools/hoofdkwartier). Kort samengevat:

| Groep | Sleutels |
|-------|----------|
| Algemeen | `Naam`, `Video`, `Audio`, `Opnemen`, `MaxDuur`, `Indicator` |
| Beeld | `Kwaliteit`, `Breedte`, `Hoogte`, `Fps`, `Kolommen`, `Tegel` |
| Weergave | `ToonLabels`, `ToonKlok`, `ToonStatus`, `Notities` |
| Samenwerking | `Chat`, `MaxTekens`, `Geschiedenis`, `Welkom`, `ZelfKiezen` |
| Opnames | `Opslag`, `Raster`, `MaxOpnames` |
| Kanalen | `Kanalen`, `Volgorde` |
| Per kanaal | `Bron`, `Camera`, `Audio`, `Chat`, `Notitie`, `Status`, `Spelers`, `Opnemen`, `Kleur`, `Apparaten` |

## Acceptatiecriteria

- [x] Een pakket met een `### Hoofdkwartier`-blok opent een kamer met de
  kanalen uit de `#### Kanaal`-records.
- [x] Zonder records maakt `Kanalen` het opgegeven aantal lege kanalen. Er is
  geen bovengrens.
- [x] De spelleider kan kanalen toevoegen, wijzigen, verwijderen en
  herschikken tijdens de sessie.
- [x] Camera's, schermen, chat, notities, status en opnames werken per kanaal.
- [x] Meerdere controlekamers kunnen tegelijk open zijn.
- [x] Een opname downloadt meteen en komt op de tijdlijn van de herinneringen.
- [x] De speler ziet alleen zijn eigen kanaal en de bijbehorende chat.
- [x] Stoppen bewaart de kamer in het archief. Heropenen kan zonder de chat te
  verliezen.
- [x] Alles wat in het `.widm`-bestand staat, is tijdens de avond aan te
  passen.
- [x] De app toont geen ethische preek, geen verplichte indicator en
  blokkeert geen opname.

## Technische details

Het beeld gaat rechtstreeks tussen de apparaten via WebRTC (Trystero). De
camera gebruikt `getUserMedia`, een gedeeld scherm `getDisplayMedia`. Een
opname gebruikt `MediaRecorder` en downloadt als WebM. De host bewaart alleen
de metadata in de sessie, zodat de sessie klein blijft.

De host bewaart de staat onder `extra.hoofdkwartier` als een map per tool-id.
Stoppen verplaatst de kamer naar `extra.hoofdkwartierArchief`. De projectie
voor een speler gaat mee in de momentopname van de spelleider.

Chat, status en notities gaan als `intentie` naar de host. De host is de enige
die de officiële staat schrijft. De speler stuurt zijn eigen apparaat-id mee,
zodat een herlaad dezelfde plek houdt.

Camera's werken alleen via `https` of `localhost`. Op een gewoon `http`-adres
op het netwerk blokkeert de browser de camera. De app zegt dat en laat de rest
van het hoofdkwartier werken.

## Wat nog kan

- Een opname opnieuw downloaden vanuit de tijdlijn. Nu downloadt het bestand
  meteen bij het stoppen.
- Een camera naar een tweede scherm sturen met alleen het raster.
- Een kanaal een eigen achtergrond of logo geven.
- Een opname automatisch in meerdere stukken knippen.
