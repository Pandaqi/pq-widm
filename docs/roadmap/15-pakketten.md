# M15 · Pakketten en maatwerk

[← Spelleider](./14-spelleider.md) · [Roadmap](./index.md) · [Volgende: documentatie →](./16-documentatie.md)

> **Status:** Te doen · **Fase:** D — Inhoud en kwaliteit · **Release:** v1.0
> **Afhankelijk van:** [M02](./02-pakketformaat.md), [M06](./06-test.md)–[M11](./11-portofoon.md) en [M14](./14-spelleider.md); [M12](./12-hoofdkwartier.md) en [M13](./13-mol-rollen.md) zijn optioneel · **Kan starten:** na M14

## Doel

Losse tools zijn gereedschap; een pakket is een avond. Deze milestone levert kant-en-klare pakketten, een galerij, een wizard voor beginners en een editor voor makers. De editor ondersteunt niet alleen tekst en thema's, maar ook **eigen code**: een pakket mag een eigen tool, scherm, stijl of volledige flow toevoegen.

Na M15 kan iemand de repository downloaden, de demo openen en binnen twee minuten een avond starten. Een maker kan een eigen `.widm-pakket` bouwen, er code in zetten en dat pakket met anderen delen. Er is geen winkel, geen account en geen verkooplaag nodig.

## Soorten pakketten

| Pakket | Doel | Inhoud | Licentie |
|--------|------|--------|----------|
| **Demo — De Verdwenen Burgemeester** | Laat alle kerntools zien in ±75 minuten | 4 spelers, 2 opdrachten, test, code, schermen | CC BY-SA 4.0 |
| **Klassiek — De Klassieke Molavond** | Een complete avond zonder intellectueel eigendom van derden | 8 spelers, 3 opdrachten, test, executie, portofoon | CC BY-SA 4.0 |
| **Leeg — Startpakket** | Een skelet om zelf te vullen | Spelers, mol, één opdracht, één timer | CC BY-SA 4.0 |
| **Eigen pakket** | Alles zelf maken, inclusief code | `.widm`, optioneel thema en `code/` | Kiest de maker |

De demo is het bewijs dat het systeem werkt. Het klassieke pakket is het bewijs dat het zonder WIDM-merkmateriaal kan. Het lege pakket is het startpunt voor makers. Een eigen pakket mag zo ver gaan als de maker wil.

## De Trol Ontwaakt is printmateriaal

"De Trol Ontwaakt" is een bestaand feestpakket van PDF's die de organisator zelf print. Het is **geen digitaal pakket** en er is geen kopersflow, importbestand of betaalde module in de app.

De app levert wel het thema `trol-ontwaakt`: kleuren, typografie en texturen, zodat een avond dezelfde sfeer kan krijgen. De PDF's blijven buiten de app. Wie het printpakket heeft, gebruikt de app als hulpmiddel en het thema als styling; er hoeft niets te worden geïmporteerd.

## Anatomie van een pakket

Een los `.widm`-bestand is genoeg voor een avond. Een compleet pakket is een zip:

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
│  ├─ LICENTIE.txt
│  ├─ fonts/
│  └─ beelden/
└─ beelden/
   ├─ poster.webp
   └─ kaart.webp
```

Regels:

- `pakket.widm` is verplicht en parseert zonder fouten.
- `code/` is optioneel. `code/main.js` is de entry; zonder dat bestand is het pakket gewoon data.
- `thema/` is optioneel; zonder thema gebruikt het pakket het thema uit `Thema => …` of `basis`. Een meegeleverd thema wordt nooit automatisch geactiveerd.
- `LEESMIJ.txt` legt in gewone taal uit wat de maker doet en welke code het pakket bevat.
- `LICENTIE.txt` is aanbevolen, niet verplicht. Een pakket delen mag; de maker blijft verantwoordelijk voor de rechten van zijn eigen assets.
- Alles gebeurt lokaal. De zip wordt niet naar een server geüpload.

## Code in een pakket

Dit is het belangrijkste nieuwe onderdeel. Een pakket is **niet** beperkt tot data. Met `code/main.js` kan een maker:

- een eigen tool toevoegen aan de hub en het draaiboek;
- een eigen scherm of projectie maken;
- een ingebouwde tool of schermweergave overschrijven;
- eigen CSS, geluid, HTML en animaties gebruiken;
- de sessie, opslag en het netwerk aanspreken;
- alles doen wat de app zelf kan.

De app voert `code/main.js` uit met een `app`-object. De code is een gewoon script:

```js
// code/main.js
app.addTool({
  id: 'mijn-tool',
  naam: 'Mijn eigen tool',
  meta: {
    blurb: 'Een eigen tool uit een pakket.',
    familie: 'pakket',
    rollen: ['spelleider', 'speler'],
    tags: ['eigen', 'voorbeeld']
  },
  schema: {
    sleutels: {
      Tekst: { type: 'tekst', label: 'Tekst', default: 'Hallo' }
    }
  },
  start(ctx) {
    const tekst = ctx.waarden.Tekst ?? 'Hallo';
    ctx.root.innerHTML = `
      <h1>Mijn tool</h1>
      <p>${tekst}</p>
      <button id="doe-iets">Doe iets</button>
    `;
    ctx.root.querySelector('#doe-iets').addEventListener('click', () => {
      ctx.root.querySelector('p').textContent = 'Het werkt!';
    });
  },
  state() {
    return { klaar: true };
  },
  load(state) {
    // herstel de eigen stand uit state
  },
  summary() {
    return 'Mijn eigen tool';
  }
});
```

In het tekstbestand gebruik je dezelfde id:

```text
# Opdrachten
## De avond
### mijn-tool
Tekst => Hallo vanaf de avond
```

Een tweede bestand laden:

```js
// code/main.js
app.load('code/tools/mijn-tool.js');
```

Een ingebouwde tool vervangen (view-wrapper; `ctx.tool` houdt state en commando's, `ctx.waarden` houdt de configuratie):

```js
app.override('timer', {
  start(ctx) {
    ctx.root.innerHTML = '<div class="mijn-timer">00:00</div>';
  }
});
```

Eigen CSS:

```js
app.css(`
  .mijn-timer { font-size: 20vw; color: #a3b36a; }
`);
```

Dit voorbeeld is een volledige tool: `schema` maakt hem configureerbaar, `state`/`load` laten hem aan sessieherstel meedoen en `summary` zet hem in het draaiboek. De volledige contractbron staat in [M01](./01-architectuur.md#pakketcode); de bestandsvorm staat in [M02](./02-pakketformaat.md#code-in-een-pakket); een praktische handleiding komt in `docs/handleiding/pakketcode.md` (M16).

### De vertrouwensvraag

Zodra een pakket `code/main.js` bevat, toont de app:

> **Dit pakket bevat code. Vertrouw je het?**
> De code kan alles doen wat de pagina kan: gegevens op dit apparaat lezen en wijzigen, en het internet op gaan. Laad alleen pakketten van makers die je vertrouwt.

Keuzes: **Laad pakket** en **Annuleer**. Zonder bevestiging wordt er niets uitgevoerd. De app onthoudt de keuze voor deze sessie; bij een nieuwe app-start of een ander pakket vraagt hij opnieuw.

Er is geen sandbox, geen scan en geen ondertekening. Dat is bewust: een pakket mag echt alles kunnen. De vraag is de grens, niet een technische muur.

### Wat als code stuk is?

- De fout wordt opgevangen en getoond met de pakketnaam en de foutmelding.
- De hub en de andere tools blijven werken.
- De gebruiker kan het pakket verwijderen of opnieuw proberen.
- Een fout in een pakket mag nooit de hele app of de sessie slopen.

### Code en offline

De core werkt offline. Pakketcode mag `fetch` gebruiken; zo'n pakket werkt uiteraard alleen met internet. De maker zet dat in zijn `LEESMIJ.txt`. De app hoeft een pakket niet te blokkeren; de vertrouwensvraag dekt ook dit gedrag.

## Thema's in een pakket

Een pakket mag een thema meebrengen:

- `thema/thema.txt` met de tokens uit [M03](./03-themas.md).
- `thema/thema.css` optioneel, voor volledige CSS-controle.
- `thema/fonts/` en `thema/beelden/`.
- Een thema wordt als voorstel getoond, niet automatisch actief.
- Een ontbrekend thema valt terug op `basis`.

Een thema bevat geen JavaScript. Gedrag hoort in de pakketcode; stijl hoort in het thema. Zo blijft een thema bruikbaar in elk pakket.

## De galerij

- Kaarten met naam, aantal spelers, duur, thema en gebruikte tools.
- Een badge **"bevat code"** als het pakket `code/main.js` heeft.
- Zoeken en filteren op duur, spelers, tools en tags.
- "Bekijk" opent een preview met de opdrachten, de test en de tools — zonder de mol te verklappen.
- "Start" opent de startwizard.
- "Kopieer" maakt een bewerkbare kopie.
- "Importeer" voor een eigen bestand.
- "Recente imports" blijft lokaal.

De galerij is een statische lijst uit `pakketten.generated.ts`; geen server, geen upload, geen account. In v1.0 zijn de meegeleverde pakketten curated; eigen imports staan lokaal. Een eigen tool uit een pakket opent via de hub als `#/tool/<id>`; hij heeft geen statische `/tool/<id>/`-pagina, omdat hij pas na het laden van het pakket bestaat.

## De wizard

Voor een organisator die geen tekstbestand wil schrijven:

1. **Naam en duur** — "Mijn molavond", 2 uur.
2. **Spelers** — namen toevoegen.
3. **Opdrachten** — kies uit een bibliotheek: timer, code, test, schermen, portofoon.
4. **Thema** — kies een standaardthema of een geïmporteerd thema.
5. **Controleren** — de wizard toont het gegenereerde `.widm`-bestand.
6. **Opslaan/starten** — download het bestand of start direct.

De wizard is bewust beperkt: hij maakt een werkend skelet, geen volledig verhaal. Voor eigen verhalen en eigen code is de pakket-editor de betere plek.

## De pakket-editor

De editor heeft vier standen:

1. **Vorm** — formulieren voor spelers, opdrachten en tools.
2. **Tekst** — het `.widm`-bestand met diagnoses.
3. **Code** — de `code/`-map, met `main.js` als entry, een editor en een voorbeeldknop.
4. **Thema** — tokens, `thema.css`, fonts en beelden.

Functies:

- Opent een `.widm` of `.widm-pakket`.
- Toont een live preview van het draaiboek.
- Waarschuwt bij ontbrekende tools, onbekende thema's en fouten in de code.
- "Testloop" start een sessie met dummy-spelers en doorloopt de opdrachten zonder echte namen. De voorbeeldknop in de code-tab vraagt eerst dezelfde vertrouwensvraag.
- "Exporteer" schrijft een canoniek `.widm` of een `.widm-pakket` met thema en code.
- "Print" maakt een draaiboek, codekaarten, hintkaarten en QR-posters.
- Een nieuwe codefile beginnen kan met een voorbeeld: eigen tool, eigen scherm of eigen stijl.

De editor is geen volledige IDE. Wie meer wil, bewerkt de bestanden in zijn eigen editor en zipt de map opnieuw.

## Printmateriaal

| Document | Inhoud |
|----------|--------|
| Draaiboek | Tijdlijn, tools, notities, pot, checklist |
| Spelerslijst | Namen, rolcodes (alleen voor de spelleider) |
| Codekaarten | Slot, code, hint, pogingen |
| Hintkaarten | Hint, opdracht, kosten |
| QR-poster | Joinlink, korte code, "Scan mij" |
| Testvel | Vragen, antwoorden, correctiesleutel (alleen spelleider) |

Alles in zwart-wit leesbaar, A4, met duidelijke snijlijnen. Geen donkere achtergronden die toner vreten.

## Versiebeheer van pakketten

- Elk pakket heeft een `Versie` en, als de maker die invult, een `Bijgewerkt`-datum (ISO).
- Elke import krijgt een onveranderlijke **installatie-id**. Een sessie verwijst daarnaar, dus een update in de bibliotheek verandert nooit een lopende sessie.
- Een maker kan een nieuwe versie importeren; de app toont de verschillen in opdrachten, vragen en codebestanden. De oude installatie blijft bestaan tot de sessie klaar is.
- De galerij toont "nieuw" en "bijgewerkt" op basis van de meegeleverde metadata.

## Overgenomen uit M02

Deze taken hoorden bij de oorspronkelijke M02-opdracht en zijn hier ondergebracht. M02 is zonder deze taken afgerond; ze zijn hier uitvoerbaar.

- [ ] **Vorm-editor.** Formulieren voor spelers, opdrachten en alle tools, met dezelfde schema's als de parser. Acceptatie: elk schema-veld heeft een label, fout en helpregel; een vormwijziging schrijft geldige `.widm`; de tekststand blijft de bron van waarheid.
- [ ] **Code-editor en preview.** `code/main.js` openen, bewerken, toevoegen en verwijderen; de voorbeeldknop vraagt dezelfde trustvraag. Acceptatie: een `.widm-pakket` met code kan zonder handmatig zippen opnieuw worden geëxporteerd; een fout in de code geeft een foutkaart en laat de editor werken.
- [ ] **Drag-and-drop en plakken.** Een `.widm`, `.widm-pakket` of tekst op de hub slepen en uit het klembord plakken. Acceptatie: dezelfde trust- en foutflow als de bestandskiezer; geen tweede importpad met eigen regels.
- [ ] **Wizard voor een nieuwe opdracht of tool.** Acceptatie: de wizard genereert een geldig `.widm`, toont een controleoverzicht en kan downloaden of starten.
- [ ] **Wijzigingslijst bij normalisatie.** Vóór export tonen welke commentaar, lege regels en volgorde vervallen. Acceptatie: de lijst is concreet en de gebruiker kan annuleren.
- [ ] **Schema-referentie in de editor.** Per tool een gegenereerde veldenlijst en een voorbeeld. Acceptatie: dezelfde schema's als parser en serializer; geen handmatige kopie in de editor.

## Acceptatiecriteria

- [ ] De demo is van begin tot eind te spelen en dekt timer, code, schermen, test en executie; de golden subset en het volledige demo-pakket zijn apart benoemd.
- [ ] De klassieke avond werkt met 8 spelers en bevat geen officieel WIDM-materiaal.
- [ ] Het lege pakket geeft een bruikbaar startpunt zonder validatiefouten.
- [ ] De galerij toont, zoekt, previewt, start en kopieert pakketten.
- [ ] De wizard maakt een geldig `.widm` en kan het downloaden/starten.
- [ ] De editor kan een pakket openen, bewerken, testlopen en exporteren.
- [ ] Een `.widm-pakket` met thema importeert, valideert en speelt.
- [ ] Een `.widm-pakket` met `code/main.js` toont de vertrouwensvraag; annuleren voert niets uit.
- [ ] Na "Laad pakket" verschijnt de eigen tool in de hub en werkt hij in een sessie.
- [ ] Een kapot codepakket toont een foutkaart en laat de hub werken.
- [ ] De editor kan een codebestand toevoegen, bewerken en exporteren.
- [ ] Printmateriaal is leesbaar in zwart-wit en de QR is scanbaar.
- [ ] `docs/pakketten.md` legt het zipformaat, de code-API (met link naar M01) en de vertrouwensvraag uit.
- [ ] Alle meegeleverde pakketten halen `bun run lint:pakketten`.

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Pakketcode doet iets onverwachts | Frustratie of dataverlies | Duidelijke vertrouwensvraag, foutkaart, makkelijk verwijderen |
| Code maakt de app stuk | Avond stopt | Foutgrens per pakket; core blijft werken |
| Pakketten zijn te groot | Trage download/opslag | Limieten, gecomprimeerde beelden, alleen benodigde bestanden |
| Wizard maakt kapotte pakketten | Frustratie | Gegenereerd bestand door dezelfde validator; testloop |
| Printmateriaal is onleesbaar | Spelleider verdwaalt | Zwart-wit test, A4, grote letters |
| Galerij wordt een marktplaats | Moderatie en juridische last | Alleen meegeleverde/curated pakketten in v1.0 |

## Open beslissingen

| Vraag | Default |
|-------|---------|
| Aantal gratis pakketten | 3 (demo, klassiek, leeg) |
| Trol in de repo | Alleen het thema; de PDF's blijven buiten de app |
| Pakketformaat | `.widm`, optioneel `.widm-pakket` |
| Wizard | Alleen skelet |
| Galerij | Statisch, curated |
| Code-entry | `code/main.js` |

## Relaties

- [M02 — Pakketformaat](./02-pakketformaat.md): de grammar, de bestandsvorm en de validatie; de code-API staat in [M01](./01-architectuur.md#pakketcode).
- [M06 — Test](./06-test.md) t/m [M11 — Portofoon](./11-portofoon.md) en [M14 — Spelleider](./14-spelleider.md): de v1.0-tools in het pakket; M12/M13 zijn optioneel.
- [M16 — Documentatie](./16-documentatie.md): de leesmij, de codehandleiding en de handleiding.
- [M19 — Community](./19-community-en-lancering.md): gedeelde pakketten en voorbeelden.
