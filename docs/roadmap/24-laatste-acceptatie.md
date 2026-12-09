# M24 · Laatste acceptatie

[← Community en lancering](./19-community-en-lancering.md) · [Roadmap](./index.md) · [Volgende: menselijke acceptatie →](./25-menselijke-acceptatie.md)

> **Status:** Klaar · **Fase:** G — Na de release · **Release:** v1.0
> **Afhankelijk van:** [M19](./19-community-en-lancering.md), [M23](./23-productie-en-organisatie.md)

## Doel

De laatste koppeling per groep bouwen en alles klaarzetten wat een echt
apparaat, een echte projector, papier of een schermlezer nodig heeft. De
handmatige controles die daarna overblijven, staan vanaf nu in
[M25](./25-menselijke-acceptatie.md). Dat is de enige pagina met open taken.

## Groepen, kanalen en standen

De productie plant de groepen. M24 geeft elke groep een eigen portofoonkanaal
en een eigen stand in de sessie. Elke groep praat in zijn eigen kanaal: spelers
zien alleen hun eigen groepskanaal en de host ziet alle kanalen.

### Wat er is gebouwd

- Een pure kern in `src/core/groepen/`. Groepen toevoegen, hernoemen,
  verwijderen, een kanaal koppelen, spelers toewijzen, punten zetten, punten
  optellen, op papier zetten en later samenvoegen. Elke functie is een pure
  functie van de stand.
- Elke kanaalnaam volgt uit de kamercode van de sessie, bijvoorbeeld
  `4f7k2m-groep-1`. Twee groepen kunnen nooit dezelfde kanaalnaam hebben.
- De portofoon opent per groep een eigen kanaal. Een speler ziet alleen zijn
  eigen kanaal en de leden daarvan. De host ziet alle kanalen en kiest er één
  of **Alle kanalen**.
- Een speler zonder groep ziet een melding en kan niet sturen. Zodra de host
  hem toewijst, ziet hij dat kanaal meteen. Bij een verplaatsing begint hij in
  het nieuwe kanaal met een lege teller.
- Elke groep heeft een eigen stand, op groeps-id. De stand van de ene groep
  overschrijft de andere nooit. Een onbekende groep wijzigt niets.
- De stand is te sorteren zonder de invoer te wijzigen, met een koploper en een
  markering voor een gedeelde eerste plek.
- Een groep zonder verbinding gaat op papier verder. De host vult later de
  papieren punten in en voegt ze samen. De rest van de standen blijft staan.
- De groepen staan in de sessie onder `extra.groepen`. Een herlaad en een
  tweede venster zien dezelfde groepen, kanaalnamen en standen. Een open
  tweede venster volgt een wijziging.
- Het tabblad **Groepen en kanalen** in de tool Productie beheert alles: een
  groep toevoegen, hernoemen, een kanaal koppelen, spelers toewijzen, punten
  geven, op papier zetten, samenvoegen en verwijderen. De host ziet alle groepen
  naast elkaar en ziet de ranglijst eronder.
- De app waarschuwt bij een kanaalnaam die al in gebruik is en bij het maximum
  van 24 groepen. Een automatische kanaalnaam wijkt uit als hij bezet is.

### Bewijs

- `tests/groepen-kern.test.ts`: 26 tests over kanalen, leden, standen, papier,
  sorteren en ongeldige invoer.
- `tests/groepen-sessie.test.ts`: 6 tests over starten, bewaren, herladen en het
  logboek.
- `tests/portofoon-kern.test.ts` en `tests/portofoon-sessie.test.ts`: de
  kanaalfilter, de leden per kanaal en het bijwerken van de kanalen na een
  groepswijziging.
- `e2e/m24-groepen.spec.ts`: de browserflow op 320 pixels met vier groepen, een
  hernoeming, een dubbele kanaalnaam, een papieren groep, een toewijzing, een
  herlaad en een tweede venster dat een wijziging volgt.
- `e2e/m24-groepen-kanaal.spec.ts`: twee spelers in verschillende groepen zien
  elk alleen hun eigen kanaal en de host ziet beide.
- De inrichting en de stand zijn in de app getest. De avond met echte groepen
  staat als menselijke controle in [M25](./25-menselijke-acceptatie.md).

## Netwerk, projector en papier

De app is klaar voor deze controles. Ze vragen echte apparaten en staan daarom
als afvinklijst in [M25](./25-menselijke-acceptatie.md):

- Netwerk met twee telefoons, wifi uit en terug, geen dubbele berichten,
  ontvangstbevestiging en een late joiner.
- Schermlezer met NVDA en VoiceOver, toetsenbord en 320 pixels.
- De browser- en apparaatmatrix.
- Offline vanaf `file://` en vanaf een USB-stick.
- Projector op 1280×720 en 1920×1080.
- Print op A4 en QR scanbaar.
- Prestaties op een middenklasse telefoon.

## Wat de automaat al dekt

| Controle | Waar |
|----------|------|
| 320 pixels zonder overloop | Playwright-flows, waaronder M24 |
| Toetsenbord en focus | `e2e/m17-toegankelijkheid.spec.ts` |
| axe op de kernflows | `e2e/m17-toegankelijkheid.spec.ts` |
| Offline en opslaglagen | `e2e/pwa.spec.ts`, `tests/opslag-lagen.test.ts` |
| Los bestand | `e2e/los-bestand.spec.ts` |
| Print | `e2e/m17-print.spec.ts` |
| Demo-avond en herstel | `e2e/m17-demo-avond.spec.ts`, `e2e/m17-herstel.spec.ts` |
| Import van een groot pakket | `e2e/m17-import.spec.ts` |
| Groepen en kanalen | `tests/groepen-kern.test.ts`, `e2e/m24-groepen.spec.ts`, `e2e/m24-groepen-kanaal.spec.ts` |

## Acceptatiecriteria

- [x] Elke groep krijgt een eigen portofoonkanaal in de sessie.
- [x] Een speler ziet alleen zijn eigen groepskanaal en de host ziet alle
  kanalen.
- [x] Elke groep krijgt een eigen stand die een andere groep niet overschrijft.
- [x] De host kan groepen toevoegen, hernoemen en aan een kanaal koppelen.
- [x] De host ziet alle groepen naast elkaar en ziet de ranglijst.
- [x] Een groep zonder verbinding gaat op papier verder en voegt later samen.
- [x] De groepen en standen blijven na een herlaad staan.
- [x] De browserflow op 320 pixels is groen.

De koppeling met echte groepen op een avond, de schermlezer en de projector- en
papiermatrix vragen om echte apparaten. Ze staan als afvinklijst in
[M25](./25-menselijke-acceptatie.md).

## Relaties

- [M11 — Portofoon](./11-portofoon.md): de chat en de twee uitgestelde punten.
- [M17 — Kwaliteit](./17-kwaliteit.md): de algemene kwaliteitsgate.
- [M23 — Productie](./23-productie-en-organisatie.md): de planning per groep.
- [M25 — Menselijke acceptatie](./25-menselijke-acceptatie.md): alle controles
  met echte apparaten en echte mensen.
