# De editor

De editor is waar je je avond typt. Hij controleert je tekst terwijl je schrijft
en zegt op welke regel iets misgaat. Je hebt geen programmeerkennis nodig.

## Zo begin je

1. Open **Editor** in de navigatie.
2. Typ je tekst of open een bestaand `.widm`-bestand.
3. Kijk naar de meldingen aan de rechterkant.
4. Los de rode meldingen op. Waarschuwingen mag je laten staan als je weet wat
   je doet.
5. Klik op **Download** om je tekst te bewaren.

De editor is ook te openen via `#/editor` in de adresbalk.

## Het scherm

Links staat je tekst. Rechts staat de controle:

- **Samenvatting:** de pakketnaam en het aantal spelers, opdrachten, tools en
  records.
- **Meldingen:** elke fout, waarschuwing en tip met regelnummer, code en uitleg.
- **Hoe:** een klein voorbeeld van de regels.

De controle ververst ongeveer een kwart seconde na je laatste toetsaanslag. Je
hoeft niet op een knop te drukken.

## Een melding lezen

Een melding ziet er zo uit:

```text
Fout · regel 1 · HEADER_MET_PIJL
Een kop bevat geen "=>"; "Speler => Tiamo" is een kop met een pijl.
Gebruik `# Spelers` en zet elke naam op een eigen subkop.
Voorbeeld:
# Spelers
## Tiamo
```

- **Ernst** zegt of het een fout, waarschuwing of tip is.
- **Regel** is de regel in jouw tekst.
- **Code** is de vaste naam van de melding. Je kunt hem opzoeken in de
  [formaatreferentie](/formaten/widm).
- **Hint** legt uit wat je kunt doen.
- **Voorbeeld** laat de bedoelde vorm zien.

Klik op de kop van een melding om naar die regel te springen. De regel wordt
geselecteerd, zodat je hem direct kunt vervangen.

## Fouten en waarschuwingen

Een **fout** betekent dat de app iets niet kan lezen zoals je bedoelde.
Meestal blijft de rest van het bestand bruikbaar. Een **waarschuwing** betekent
dat het leest, maar waarschijnlijk niet klopt. Denk aan een mol die niet bij de
spelers staat, of een `AantalSpelers` dat afwijkt.

Je kunt een bestand met fouten downloaden, maar de app zal het niet als geldig
aanmerken. Los de rode meldingen op voordat je de avond draait.

## De knoppen

| Knop | Wat het doet |
|------|--------------|
| **Voorbeeld** | Zet het referentievoorbeeld terug. Je krijgt eerst een bevestiging als je eigen tekst zou verdwijnen. |
| **Open** | Leest een `.widm`-bestand van je schijf. |
| **Deel** | Maakt een link met de tekst in de URL. |
| **Download** | Schrijft een schoon `.widm`-bestand. |

### Delen

De deel-link bevat je tekst. Dat werkt zonder server, maar de link wordt lang.
De limiet is **12 KB** aan tekst. Is je bestand groter, dan zegt de editor dat
je het als bestand moet delen.

Een gedeelde link opent de editor met die tekst. Het is geen live link: als je
daarna iets wijzigt, verandert de link niet mee.

### Downloaden

Bij het downloaden schrijft de app een schoon bestand:

- vaste volgorde van secties;
- één lege regel tussen blokken;
- commentaar en lege regels verdwijnen;
- onbekende sleutels en secties blijven bewaard;
- de bestandsnaam krijgt de extensie `.widm`.

Heb je commentaar in je tekst, dan vraagt de editor eerst of je zeker weet dat
het weg mag. Bewaar je origineel dus apart als je dat commentaar wilt houden.

## Concept en herladen

De editor bewaart je laatste tekst als concept in de opslag van je browser. Als
je de pagina herlaadt en de editor opnieuw opent, staat je concept er weer. Een
gedeelde link heeft voorrang op het concept: die tekst hoort bij de link, niet
bij je eerdere bestand.

Het concept is **niet** hetzelfde als een geïmporteerd pakket. Pakketten in de
hub leven in het geheugen en verdwijnen bij een herlaad; de editor-tekst blijft
als concept staan. Bewaar belangrijke pakketten altijd als bestand.

## Wat de editor niet doet

- Hij maakt geen `.widm-pakket`-zip. Dat is gepland voor M15.
- Hij bewerkt geen thema's, sessies of rollen.
- Hij voert geen pakketcode uit. Alleen de import van een `.widm-pakket` met
  `code/main.js` doet dat, na de vraag over code.
- Hij lost fouten niet automatisch op. Je houdt de regie over je tekst.

## Technische details

- De deel-link codeert de tekst met base64url en zet hem in de URL.
- Het gedownloade bestand is canoniek: vaste volgorde, vaste inspringing en
  alleen de waarden die de parser kent. Onbekende delen blijven bewaard.
- De grens van 12 KB geldt voor de tekst, niet voor de uiteindelijke URL.
- Het concept staat in de browseropslag. Het wordt niet naar een server
  gestuurd.

## Verder lezen

- [Een pakket maken](/handleiding/pakket-maken)
- [Het volledige formaat](/formaten/widm)
- [Importeren](/handleiding/importeren)
