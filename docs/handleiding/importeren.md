# Importeren

Je hebt een pakketbestand gekregen en wilt het in de app openen. Dat is meestal
in een paar klikken gedaan.

## Zo open je een pakket

1. Ga naar de hub.
2. Klik op **Kies bestand**.
3. Zoek je `.widm`- of `.widm-pakket`-bestand.
4. Klik op **Openen**.
5. Als de app om toestemming vraagt, lees je eerst de uitleg hieronder.
6. De pakketweergave opent met de spelers, de mol, de opdrachten en de tools.

Je bestand wordt niet geüpload. De app leest het lokaal in je browser.

## De vraag over code

Een `.widm-pakket` mag `code/main.js` bevatten. Die code wordt uitgevoerd met
`new Function`, zonder sandbox of scanner. Daarom vraagt de app eerst:

> Dit pakket bevat code. Vertrouw je het?

- **Laad pakket** voert de code uit en registreert de tools.
- **Annuleer** doet niets: geen code, geen registratie, geen pakket.

De vraag is een bewuste keuze, geen beveiligingsgarantie. Weet je niet zeker
wie het pakket heeft gemaakt? Klik op **Annuleer**. Een pakket zonder
`code/main.js` is alleen data en krijgt de vraag niet.

::: danger Wat code kan doen
De code draait in de pagina en kan bij alles wat de pagina kan. Gebruik geen
pakketten uit een onbekende bron. Lees eventueel `code/main.js` in de zip
voordat je het laadt.
:::

## Wat is een pakket?

Een `.widm`-bestand is één tekstbestand met de avond erin. Een
`.widm-pakket` is een zip met daarin `pakket.widm` en eventueel code, een thema
en afbeeldingen. Je hoeft de zip niet zelf uit te pakken; de app leest hem.

Een pakket met alleen tekst is de veiligste vorm om uit te wisselen. Er wordt
niets uitgevoerd en er is geen toestemmingsvraag.

## Welke bestanden kun je openen?

| Bestand | Wat het is | Wat de app doet |
|---------|------------|-----------------|
| `.widm` | Eén tekstpakket | Lezen, controleren en tonen |
| `.widm-pakket` | Zip met tekst, eventueel code, thema en afbeeldingen | Lezen; code alleen na toestemming |
| `.zip` | Zelfde als een `.widm-pakket` | Lezen |
| `.widm-thema` | Zip met een thema | Herkennen; zegt dat thema's nog niet werken |
| `.widm-sessie` | Sessiebestand | Herkennen; zegt dat sessies nog niet werken |
| `.widm-resultaat` | Resultaat van één speler | Herkennen; zegt dat resultaten nog niet werken |
| `.widm-rol` | Persoonlijke rol | Herkennen; zegt dat rollen nog niet werken |

Oude namen zoals `.widmpakket` en `.widmthema` blijven herkenbaar. Een
onbekende extensie wordt als tekst geprobeerd, met een waarschuwing. Zo leest
de app niets stilzwijgend verkeerd.

## Als het bestand niet opent

De app probeert zoveel mogelijk te lezen. Een fout blokkeert de import meestal
niet:

- Het pakket verschijnt in de hub.
- De pakketweergave toont de eerste twaalf meldingen en hoeveel er nog meer
  zijn.
- **Open in editor** brengt je naar de tekst om ze op te lossen.

Sommige fouten zijn fataal: een leeg bestand, een kapotte zip of een bestand
boven de 8 MB. Dan verschijnt een foutblok met **Opnieuw** en **Sluiten**.
Opnieuw probeert hetzelfde bestand nog één keer; sluiten ruimt de melding op.

## De demo

`pakketten/demo/demo.widm-pakket` is een echte fixture met code. Hij wordt
gebruikt door de tests en is een goed voorbeeld van de zip-vorm. Open hem via
de hub; de vraag over code hoort erbij.

## Geïmporteerde pakketten bewaren

De hub houdt geïmporteerde pakketten in het geheugen. Na een herlaad zijn ze
weg. Bewaar de bron altijd als bestand. De editor bewaart zijn tekst wel als
concept in de browser, maar dat is geen pakketopslag.

## Technische details

- De lezer staat in `src/core/widmpakket.ts` en is async. Stored en deflate
  worden ondersteund; ZIP64 en versleutelde bestanden worden geweigerd.
- De limieten zijn 8 MB voor het pakket, 512 bestanden, 2 MB voor
  `pakket.widm` en 2 MB voor `code/main.js`.
- Paden met `..`, absolute paden en schijflabels worden geweigerd.
- Een `.widm-pakket` zonder `code/main.js` is pure data. Alleen de zip-vorm kan
  code bevatten; een los `.widm`-bestand is altijd tekst.

## Verder lezen

- [Het `.widm`-formaat](/formaten/widm)
- [De editor](/handleiding/editor)
- [Veelgestelde vragen](/handleiding/veelgestelde-vragen)
