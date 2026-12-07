# Projectinstructies

## Voor elke taak

- Definieer de taak door middel van tests: input->output en uitkomsten waaraan het sowieso moet voldoen. Schrijf al deze tests eerst. Op dat moment zijn ze rood (fout/falen). Het werk is pas klaar als al deze tests groen zijn (succes). Dat mag je NIET bereiken door de test aan te passen---het werk moet kloppen.
- Als je onzeker bent over wat je moet doen, of aannames gaat maken, of informatie mist: stop en vraag de auteur om opheldering.
- Eindig elke (grote) taak met het stoplichtsysteem: ROOD (wat niet lukte/niet gedaan is), GEEL (gedaan, maar anders, let op), GROEN (helemaal gelukt en afgemaakt). Een korte samenvatting waarmee de auteur veel meer kan


## Snel controleren

De volledige `bun run check` duurt lang. Gebruik die alleen na een milestone of
na een grote wijziging die builds, documentatie en alle browserflows raakt.

Standaard na elke wijziging:

```bash
bun run check:fast
```

Dat draait `svelte-check`, `tsc --noEmit` en de unit-tests. Het kost seconden,
geen minuten.

Gerichte tests:

```bash
bun run test:focus tests/portofoon-kern.test.ts tests/portofoon-sessie.test.ts tests/herinneringen.test.ts
```

Gerichte browserflow:

```bash
bunx playwright test e2e/m11-portofoon.spec.ts
```

Alleen als je documentatie hebt gewijzigd:

```bash
bun run docs:build
```

Doe geen volledige rebuilds, alle browserflows of zware audits "voor de
zekerheid". Kies de kleinste controle die de wijziging echt dekt.

## Documentatie

- Schrijf voor iemand die niets weet van computers, code of dit project.
- Begin elke pagina met wat de lezer wil doen en de kortste werkende route.
  Geen jargon, bestandsformaten, buildcommando's, projectstatus of
  architectuur in de opening.
- Zet uitleg daarna. Technische details, limieten, uitzonderingen en
  ontwikkelaarsinformatie horen onderaan, onder **Technische details** of
  **Voor ontwikkelaars**.
- Gebruik de schrijfstijl van Pandaqi/Tiamo Pastoor: direct, vriendelijk, in de
  "je"-vorm, korte zinnen, geen marketing.
- VitePress is de docs-tool. De app bouwt met Bun. Controleer wijzigingen met
  `bun run docs:build`.

## Schrijfstijl

- Gebruik geen puntkomma's en geen em dashes. Schrijf liever twee korte zinnen.
- Dit geldt voor documentatie, UI-teksten, foutmeldingen en antwoorden.
- Een dubbele punt, komma of punt is prima.

## Vormgeving en layout

- Laat alles ademen. Gebruik minstens 1.75rem ruimte tussen losse groepen, 2 tot 2.75rem tussen secties en 1.25 tot 2rem padding in een paneel. Prop nooit meerdere blokken zonder witruimte op elkaar.
- Contrast is de basis. Een kop is duidelijk groter en zwaarder dan de tekst eronder. Gebruik voor een paginakop minimaal 2rem, voor een sectiekop minimaal 1.4rem en voor een blokkop minimaal 1.15rem.
- Elk zelfstandig onderdeel krijgt een eigen visueel vlak. Gebruik daarvoor een getinte achtergrond, een accentlijn of een icoon. Stapel niet drie losse onderdelen in één zelfde blok zonder scheiding.
- Gebruik één kader om een taak heen. Stop inhoud niet in extra vierkanten met eigen randen. Maak hiërarchie met koppen, ruimte, achtergrondkleur of een enkele accentlijn. Knoppen mogen wel een eigen vorm hebben.
- Knoppen met een andere functie zien er anders uit. De hoofdactie is gevuld en groot, een tweede actie is rustig en een gevaarlijke of annulerende actie heeft een eigen kleur. Gebruik nooit rij na rij dezelfde grijze knop voor verschillende keuzes.
- Een lijst met vragen of keuzes is geen doorlopende lap tekst. Elk item krijgt eigen ruimte, een herkenbaar nummer of icoon en een visueel signaal zoals een gekleurde balk. Houd het aantal woorden klein.
- Gebruik icoontjes voor bekende acties en korte woorden voor de rest. Een lange uitleg hoort in een tooltip of een uitklapbaar blok.
- Op een breed scherm vullen lijsten en knoppen de beschikbare breedte. Laat ze netjes meegroeien en wrapen in plaats van ze links in een smalle strook te proppen.
- Zorg dat de pagina op elk scherm van 320 pixels breed past. Een horizontale scrollbar op de pagina is een fout. Los de oorzaak op met flexibele kolommen, wrapping en `min-width: 0`. Verberg overloop niet met `overflow-x: clip` of een vergelijkbare omweg.
- Een taak die om aandacht vraagt, zoals een test maken, krijgt het volledige scherm. Verberg dan de siteheader en footer. Houd de belangrijke actie bovenaan en houd de rest van de pagina rustig.
- De siteheader is compact. Houd hem op één regel en gebruik zo weinig verticale ruimte als mogelijk zonder de leesbaarheid of de tikdoelen te verkleinen.
- Op schermen smaller dan 720 pixels wordt de navigatie een hamburgermenu dat uitklapt. Zorg voor een duidelijke knop, een open en dicht stand en sluit het menu na het kiezen van een link.
- Controleer layoutwijzigingen met de Playwright-test voor 320 pixels en met een echte testflow. Een scherm is pas klaar als er geen overloop is en de header of footer niet in de weg zit.
