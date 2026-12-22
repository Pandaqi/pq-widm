# Importeren

Je hebt een pakket gekregen en wilt het in de app openen. Dat is meestal in een
paar klikken gedaan. Open eerst de app op
[widm.pandaqi.com](https://widm.pandaqi.com), of dubbelklik je eigen
`pq-widm.html`.

## Zo open je een pakket

1. Ga naar de hub.
2. Klik op **Bestaande avond laden**, sleep het bestand op de hub of plak de tekst met
   **Ctrl+V**.
3. Zoek je pakketbestand en klik op **Openen**.
4. Als de app om toestemming vraagt, lees je eerst de uitleg hieronder.
5. De pakketweergave opent met de spelers, de mol, de opdrachten en de tools.

Je bestand wordt niet geüpload. De app leest het lokaal in je browser.

## De vraag over code

Een pakket mag een extra programmaatje bevatten. De app kan niet zien wat dat
programmaatje doet. Daarom vraagt de app eerst:

> Dit pakket bevat code. Vertrouw je het?

- **Laad pakket** voert de code uit en registreert de tools.
- **Annuleer** doet niets: geen code, geen registratie, geen pakket.

De vraag is een bewuste keuze, geen beveiligingsgarantie. Weet je niet zeker
wie het pakket heeft gemaakt? Klik op **Annuleer**. Een pakket zonder code is
alleen data en krijgt de vraag niet.

::: danger Wat code kan doen
De code draait in de pagina en kan bij alles wat de pagina kan. Gebruik geen
pakketten uit een onbekende bron. Je kunt de code eerst bekijken in de
codestand van de editor, of in het pakketbestand zelf.
:::

## Wat is een pakket?

Een pakket beschrijft je avond. Er zijn twee soorten.

- **Eén tekstbestand.** Dit eindigt op `.widm`. Je kunt het openen in de editor
  van de app, maar ook in Notepad of een ander tekstprogramma.
- **Een pakketmap.** Dit is één bestand waarin het tekstbestand en eventueel
  code, een thema en afbeeldingen zitten. Het eindigt op `.widm-pakket`. Je
  hoeft het niet zelf uit te pakken; de app leest het.

Een pakket met alleen tekst is de veiligste vorm om uit te wisselen. Er wordt
niets uitgevoerd en er is geen toestemmingsvraag.

## Welke bestanden kun je openen?

| Bestand | Wat het is | Wat de app doet |
|---------|------------|-----------------|
| `.widm` | Eén tekstpakket | Lezen, controleren en tonen |
| `.widm-pakket` | Pakketmap met tekst, eventueel code, thema en afbeeldingen | Lezen; code alleen na toestemming |
| `.zip` | Zelfde als een pakketmap | Lezen |
| `.widm-thema` | Een thema | Lezen, controleren, toepassen en bewaren |
| `.widm-sessie` | Een bewaarde sessie | Lezen, controleren, openen en hervatten; vraagt bevestiging bij een bestaande sessie |
| `.widm-resultaat` | Het resultaat van één speler | Lezen en toevoegen aan de passende sessie |
| `.widm-rol` | De persoonlijke rol van één speler | Lezen en controleren op dit apparaat |

Oude namen zonder streepje blijven herkenbaar. Een onbekende extensie wordt als
tekst geprobeerd, met een waarschuwing. Zo leest de app niets stilzwijgend
verkeerd.

## Als het bestand niet opent

De app probeert zoveel mogelijk te lezen. Een fout blokkeert het openen meestal
niet:

- Het pakket verschijnt in de hub.
- De pakketweergave toont de eerste twaalf meldingen en hoeveel er nog meer
  zijn.
- **Open in editor** brengt je naar de tekst om ze op te lossen.

Soms stopt het openen wel: bij een leeg bestand, een beschadigd pakketbestand
of een bestand dat veel te groot is. Dan verschijnt een foutblok met
**Opnieuw** en **Sluiten**. Opnieuw probeert hetzelfde bestand nog één keer;
sluiten ruimt de melding op.

## Een voorbeeld proberen

Bij de app zit een voorbeeldpakket met code. Het staat in
`examples/pakketten/de-verdwenen-burgemeester/demo.widm-pakket` en wordt ook door de
tests gebruikt. Open het via de hub of de galerij; de vraag over code hoort
erbij.

## Geïmporteerde pakketten bewaren

De hub bewaart geïmporteerde pakketten op dit apparaat. Na een herlaad staan ze
er nog, met hun beelden en code. De code is bij de import vertrouwd en wordt na
een herlaad opnieuw geladen. Bewaar de bron toch als bestand, zodat je het
pakket kunt delen of opnieuw kunt importeren.

Sessies, instellingen en thema's worden wél bewaard op dit apparaat. Een
geïmporteerde sessie staat na het openen bij **Doorgaan** en overleeft een
herlaad. Een codepakket hoort daar niet bij: importeer dezelfde
`.widm-pakket` opnieuw als de app om de code vraagt.

## Technische details

- De lezer staat in `src/core/widmpakket.ts` en is async. Stored en deflate
  worden ondersteund; ZIP64 en versleutelde bestanden worden geweigerd.
- De code wordt uitgevoerd met `new Function`, zonder sandbox of scanner. De
  vertrouwensvraag is de enige grens.
- De limieten zijn 8 MB voor het pakket, 512 bestanden, 2 MB voor
  `pakket.widm` en 2 MB voor `code/main.js`.
- Paden met `..`, absolute paden en schijflabels worden geweigerd.
- Een pakket zonder code is pure data. Alleen de pakketmap kan code bevatten;
  een los tekstbestand is altijd tekst.

## Verder lezen

- [Het `.widm`-formaat](/formaten/widm)
- [De editor](/handleiding/editor)
- [Veelgestelde vragen](/handleiding/veelgestelde-vragen)
