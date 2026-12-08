# Eigen code en thema's

Je wilt verder dan de ingebouwde tools. Een eigen tool, een eigen scherm of een
eigen stijl in je pakket. Dat kan met een `.widm-pakket` en een klein bestand
`code/main.js`. Deze pagina legt de afspraak uit.

De kortste route: maak een pakketmap met `pakket.widm` en `code/main.js`, zet je
code in dat bestand en open de map in de app. De app vraagt eerst of je de code
vertrouwt.

## De map

Een pakket met code is één zip met deze vorm.

```text
mijn-avond.widm-pakket
├─ pakket.widm
├─ code/
│  └─ main.js
└─ thema/
   ├─ thema.txt
   └─ thema.css
```

`pakket.widm` is de avond zelf. `code/main.js` is je programma. De map `thema/`
is optioneel. De editor kan dezelfde map voor je maken en weer inpakken.

## Veiligheid eerst

De app voert `code/main.js` uit met volledige toegang tot de pagina. De code kan
je gegevens lezen, de pagina aanpassen en het internet op gaan. Er is geen
sandbox en geen scanner.

Daarom vraagt de app altijd:

> **Dit pakket bevat code. Vertrouw je het?**

Kies je **Annuleer**, dan wordt er niets uitgevoerd. Importeer alleen pakketten
van makers die je vertrouwt. Bekijk de code eerst in de codestand van de editor
als je twijfelt.

## De app-API

Tijdens het laden krijgt je code één object: `app`. Daarmee registreer je wat je
toevoegt. Na het laden gaat de app dicht en kun je niets meer registreren.

| Onderdeel | Wat het doet |
|-----------|--------------|
| `app.addTool(tool)` | Voegt een eigen tool toe |
| `app.addScreen(screen)` | Voegt een eigen scherm toe |
| `app.override(id, vervanging)` | Vervangt de weergave van een ingebouwde tool |
| `app.restore(id)` | Haalt een override weer weg |
| `app.removeTool(id)` | Haalt je eigen tool weer weg |
| `app.removeScreen(id)` | Haalt je eigen scherm weer weg |
| `app.on("start" \| "stop", cb)` | Roept je functie aan bij het starten of stoppen |
| `app.css(css)` | Voegt stijl toe aan de pagina |
| `app.load(pad)` | Laadt nog een bestand uit je pakket |
| `app.sessie` | De sessie, of `null` tijdens het laden |
| `app.opslag` | Lezen en schrijven op het apparaat |
| `app.ui` | `melding(tekst)` en `bevestig(tekst)` |

Elke tool en elk scherm krijgt bij het starten een `ctx`.

| Veld | Wat je krijgt |
|------|---------------|
| `ctx.root` | Het element waarin je mag tekenen |
| `ctx.waarden` | De waarden uit je `###`-blok, met de sleutels uit je schema |
| `ctx.sessie` | De sessie, of `null` als er geen loopt |
| `ctx.app` | Hetzelfde `app`-object |
| `ctx.tool` | Alleen bij een override: `summary()`, `state()` en `command()` |

## Een eigen tool

Een tool heeft een id, een naam, een schema en een `start`. Het schema werkt
hetzelfde als bij de ingebouwde tools. De waarden komen binnen via
`ctx.waarden`.

```js
app.addTool({
  id: "mijn-tool",
  naam: "Mijn eigen tool",
  schema: {
    sleutels: {
      Tekst: { type: "tekst", label: "Tekst", default: "Hallo" }
    },
    records: {}
  },
  start(ctx) {
    const titel = document.createElement("h2")
    titel.textContent = ctx.waarden.Tekst ?? "Hallo"
    ctx.root.append(titel)
  },
  summary() {
    return "Mijn eigen tool"
  }
})
```

Gebruik de tool daarna in je pakket.

```text
### Mijn eigen tool
Tekst => Welkom bij de opdracht
```

De naam van de kop moet gelijk zijn aan de `naam` van je tool. De id gebruik je
in de code en in verwijzingen.

## Een eigen scherm

Een scherm heeft een id, een naam en een `toon`. Het verschijnt in de
schermenlijst en kan in `Volgorde` staan.

```js
app.addScreen({
  id: "mijn-scherm",
  naam: "Mijn scherm",
  toon(ctx) {
    const beeld = document.createElement("p")
    beeld.textContent = "De opdracht begint nu."
    ctx.root.append(beeld)
  }
})
```

Een scherm is geen tool. Het heeft geen eigen `###`-blok en geen sleutels. Wil je
instellingen, maak dan een tool met een schermstand.

## Een bestaande tool vervangen

Met `app.override` vervang je de weergave van een ingebouwde tool. De kern
blijft staan: de state, de timer en de commando's. Jij tekent alleen een andere
voorkant.

```js
app.override("timer", {
  start(ctx) {
    const klok = document.createElement("div")
    klok.className = "mijn-klok"
    klok.textContent = ctx.tool.summary()
    ctx.root.append(klok)
  }
})
```

`ctx.tool.summary()` geeft de korte samenvatting. `ctx.tool.state()` geeft de
volledige stand. Met `ctx.tool.command("pauzeer")` bedien je de tool. Welke
commando's bestaan, staat per tool in de naslag, bijvoorbeeld bij
[Code](/tools/code#eigen-weergave-via-pakketcode).

## Bestanden laden

Met `app.load` laad je een extra bestand uit je pakket. Dat is handig voor een
groot script of een lijst met teksten.

```js
app.load("code/opdrachten.js")
```

Het pad is relatief aan de pakketmap. Paden met `..`, een schijfletter of een
absoluut pad worden geweigerd.

## Stijl toevoegen

Met `app.css` voeg je CSS toe aan de pagina.

```js
app.css(`
  .mijn-klok {
    font-size: 20vw;
    color: #1f5c40;
  }
`)
```

Gebruik herkenbare klassenamen, bijvoorbeeld met je pakketnaam ervoor. Zo
overschrijf je niet per ongeluk de stijl van de app.

## Een eigen thema

Een pakket mag een thema meebrengen in `thema/`. Dat thema wordt nooit vanzelf
actief. Je ziet een voorstel op de pakketpagina. Kies je het, dan gebruikt de
app het voor de avond.

`thema/thema.txt` beschrijft de kleuren, letters en vormen. De volledige
sleutels staan op [Het themaformaat](/formaten/thema). Een klein voorbeeld:

```text
Naam => Mijn avond
Achtergrond => #101820
Tekst => #f2f2f2
Accent => #e4572e
```

`thema/thema.css` is optioneel. Daarmee overschrijf je onderdelen die het
themaformaat niet kent.

## Let op je contrast

De app bewaakt het contrast van de ingebouwde thema's. Tekst moet minimaal 4,5:1
halen, grote tekst en randen minimaal 3:1. Zo blijft alles leesbaar op een
projector en op een telefoon in de zon.

Je eigen `thema.css` en je eigen CSS uit `app.css` gaan vóór die controle. Ze
kunnen het contrast dus breken. De app waarschuwt daarvoor, maar kan het niet
tegenhouden. Controleer je kleuren met de contrastmeter op de themapagina of met
een online contrastchecker.

Een paar regels die helpen.

- Gebruik geen lichtgrijze tekst op een lichte achtergrond.
- Laat knoppen altijd een rand of een gevulde achtergrond houden.
- Test je thema op een telefoon en op een groot scherm.
- Gebruik kleur nooit als enige signaal. Zet er altijd een woord of icoon bij.

## Wat de app niet doet

- De app voert je code niet in een sandbox uit.
- De app scant je code niet op fouten voordat je hem laadt.
- De app bewaart je code niet in de gewone sessie-export.
- De app laadt geen JavaScript uit een thema. Thema's zijn tekst en CSS.

Een fout in je code geeft een foutkaart met de naam en de melding. De hub en je
andere pakketten blijven werken.

## Verder lezen

- [Pakketten](/pakketten): importeren, delen en printen.
- [Het `.widm`-formaat](/formaten/widm): de tekst van je avond.
- [Het themaformaat](/formaten/thema): kleuren, letters en contrast.
- [Pakketcode in de architectuur](/roadmap/01-architectuur#pakketcode): het
  volledige contract voor ontwikkelaars.
