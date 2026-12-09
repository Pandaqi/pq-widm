# Pakketten

Je wilt een avond spelen zonder alles zelf te bouwen, of je wilt je eigen avond
delen. Een pakket is één bestand met alles erin: spelers, opdrachten, thema,
beelden en eventueel code.

De app heeft drie pakketten klaarstaan. Open de galerij op de hub en kies er
een. Met **Start** begint de avond meteen. Met **Bekijk** lees je eerst wat
erin zit. Met **Kopieer** maak je een eigen versie om te bewerken.

## Zo lees je een pakket

Een pakket heeft altijd een `pakket.widm`. Dat is de tekst met de avond. Vaak
zit er meer bij. Dan is het één zip met de naam `.widm-pakket`.

```text
mijn-avond.widm-pakket
├─ pakket.widm
├─ LEESMIJ.txt
├─ code/
│  ├─ main.js
│  └─ tools/mijn-tool.js
├─ thema/
│  ├─ thema.txt
│  ├─ thema.css
│  ├─ fonts/
│  └─ beelden/
└─ beelden/
   ├─ poster.webp
   └─ kaart.webp
```

De Leesmij is voor jou. Daarin staat wat de maker doet, welke code erin zit en
of het pakket internet nodig heeft. De rest hoeft de app zelf te lezen.

## Een pakket openen

1. Open de hub.
2. Kies **Importeer eigen bestand** in de galerij.
3. Kies je `.widm` of `.widm-pakket`.
4. Bevestig de vraag als het pakket code bevat.
5. Bekijk het pakket of start de avond.

Je kunt een bestand ook op de hub slepen. Plakken uit het klembord werkt voor
een `.widm` van tekst.

## Beelden

Een scène mag verwijzen naar een beeld in het pakket:

```text
Scherm => opdracht1
Soort => Beeld
Beeld => beelden/opdracht.webp
Alt => De plattegrond van het huis
```

De app bewaart dat beeld op je apparaat. Na een herlaad zie je hetzelfde beeld.
De projectie krijgt een eigen kopie, zodat het tweede venster het ook ziet. Dat
werkt offline. Ontbreekt het beeld, dan blijft de placeholder met de
bestandsnaam staan.

## Thema

Een pakket mag een thema meebrengen in `thema/`. Dat thema wordt nooit
vanzelf actief. Je ziet een voorstel op de pakketpagina. Kies je het, dan
gebruikt de app het voor de avond. Zonder thema valt het pakket terug op het
thema uit `Thema => …` of op Basis.

## Code

Een pakket met `code/main.js` kan een eigen tool, scherm of stijl toevoegen.
De code draait met een `app`-object:

```js
app.addTool({
  id: "mijn-tool",
  naam: "Mijn eigen tool",
  schema: {
    sleutels: {
      Tekst: { type: "tekst", label: "Tekst", default: "Hallo" }
    }
  },
  start(ctx) {
    ctx.root.textContent = ctx.waarden.Tekst ?? "Hallo"
  }
})

app.override("timer", {
  start(ctx) {
    ctx.root.textContent = "Mijn eigen timer"
  }
})

app.css(`
  .mijn-tool { color: #1f5c40 }
`)
```

`app.addTool` voegt een tool toe. `app.override` vervangt de weergave van een
bestaande tool. `app.css` voegt stijl toe. De volledige afspraak staat in
[het toolcontract](/architectuur#toolcontract).

## De vertrouwensvraag

Zodra een pakket code bevat, vraagt de app:

> **Dit pakket bevat code. Vertrouw je het?**
> De code kan alles doen wat de pagina kan: gegevens op dit apparaat lezen en
> wijzigen, en het internet op gaan. Laad alleen pakketten van makers die je
> vertrouwt.

Kies je **Annuleer**, dan wordt er niets uitgevoerd. Kies je **Laad pakket**,
dan verschijnt de eigen tool in de hub. De app bewaart het pakket met de code
en laadt die code na een herlaad opnieuw, zonder de vraag nog eens te stellen.
Een kopie uit de galerij of van een geladen pakket houdt de code ook.

Er is geen sandbox en geen scan. De vraag is de grens. Een kapot pakket geeft
een foutkaart met de naam en de foutmelding. De hub en je andere pakketten
blijven werken.

## Printen en testen

Op de pakketpagina staat **Printmateriaal**. Je kunt een draaiboek, spelerslijst,
codekaarten, hintkaarten, een QR-poster en een testvel openen. Alles is A4 en
zwart-wit. De QR-poster verwijst naar de spelerspagina van de app.

**Testloop** doorloopt de opdrachten met dummy-spelers. Je ziet welke tool bij
elke stap hoort. De mol blijft verborgen en er wordt niets opgeslagen. De editor
heeft dezelfde knop.

## Delen en versies

Elk pakket heeft een versienummer. Een import krijgt een eigen installatie-id.
Een lopende sessie blijft daaraan vastzitten, ook als je later een nieuwe versie
importeert.

**Download .widm-pakket** schrijft de code, het thema en de beelden terug in één
zip. Zo deel je je avond met iemand anders. Die persoon ziet eerst de
vertrouwensvraag.

## Technische details

- Toegestane beelden zijn png, jpeg, webp, gif en svg. Een beeld mag maximaal
  10 MB zijn. De beelden samen mogen maximaal 40 MB zijn en het hele pakket
maximaal 200 MB, inclusief media.
- Een pakket mag een map `media/` hebben met video, audio, ondertitels en
  foto's. Een mediabestand mag maximaal 50 MB zijn. Zie
  [Media](/tools/media) voor de formaten en de rechtenregels.
- Paden met `..`, een schijfletter of een absoluut pad worden geweigerd.
- De app bewaart beelden lokaal in IndexedDB. De projectie krijgt een data-URL,
  nooit het hele pakket.
- De drie meegeleverde pakketten staan in `examples/pakketten/`. De app leest
  ze uit `src/core/pakketten/pakketten.generated.ts`.
- Na een wijziging in `examples/pakketten/` draai je `bun run pakketten:genereer`.
  Met `bun run pakketten:controleer` zie je of de gegenereerde bestanden nog
  kloppen.
- `bun run lint:pakketten` controleert de tekst, de code, de beelden en het
  thema van elk pakket.
- De demo heeft een eigen `.widm-pakket` op schijf:
  `examples/pakketten/de-verdwenen-burgemeester/demo.widm-pakket`. De golden
  subset staat apart in `tests/golden/demo.widm`.
