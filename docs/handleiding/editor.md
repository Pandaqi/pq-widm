# De editor

Je wilt je avond intypen en meteen zien of het klopt. De editor controleert je
tekst terwijl je schrijft en zegt op welke regel iets misgaat.

## Zo begin je

1. Open **Editor** in de navigatie.
2. Typ je tekst of open een bestaand pakket.
3. Kijk naar de meldingen aan de rechterkant.
4. Los de rode meldingen op. Waarschuwingen mag je laten staan als je weet wat
   je doet.
5. Klik op **Download .widm** om je tekst te bewaren.

![De editor met de tekststand en de meldingen aan de rechterkant](/screenshots/editor.png)

*De editor controleert je tekst terwijl je typt.*

## De vier standen

Boven de editor staan vier knoppen. Je tekst blijft hetzelfde als je wisselt.

- **Tekst.** Hier typ je zelf. Dit is de bron van alles.
- **Vorm.** Hier vul je formulieren in voor het pakket, de spelers, de mol, de
  opdrachten en de tools. De editor schrijft je keuzes terug als nette tekst.
- **Code.** Hier beheer je de extra bestanden van een pakket, zoals een eigen
  programmaatje.
- **Naslag.** Hier zie je per tool welke sleutels je kunt gebruiken, met een
  voorbeeld.

### Vorm

De vormstand is voor als je niet wilt onthouden hoe de tekst eruitziet.

1. Kies **Vorm**.
2. Vul de velden in. Elk veld heeft een label en, waar nodig, uitleg.
3. Voeg spelers, opdrachten, tools en eigenschappen toe met de knoppen.
4. Kies de mol uit de lijst met spelers.

De vormstand houdt je wijzigingen vast. Als je de vormstand verlaat of
downloadt, schrijft de app nette tekst. Commentaar en lege regels verdwijnen
daarbij; je ziet eerst wat er verandert en kunt annuleren. Wil je die bewaren?
Werk dan in de tekststand.

### Code

De codestand hoort bij een pakket met extra bestanden.

1. Kies **Code**.
2. Open een pakketbestand, of kies **Begin met code** om bij je huidige tekst
   een leeg programmaatje te maken.
3. Kies een bestand in de lijst en bewerk het.
4. Kies **Voorbeeld** om te proberen. De app vraagt eerst of je de code
   vertrouwt.
5. Kies **Download pakket** om alles weer als één bestand te bewaren.

Gaat er iets mis in de code? De editor toont de fout en blijft werken. Je kunt
het bestand aanpassen en opnieuw proberen.

### Naslag

De naslagstand komt uit dezelfde beschrijving als de controle. Hij kan dus niet
iets anders zeggen dan de editor zelf. Je vindt er per tool:

- de sleutels met hun type, of ze verplicht zijn en de standaardwaarde;
- de soorten eigenschappen;
- een werkend voorbeeld.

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
- **Naam** is de vaste naam van de melding. Je kunt hem opzoeken in de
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
| **Open bestand** | Leest een tekstbestand van je schijf. |
| **Deel als link** | Maakt een link met de tekst in de URL. |
| **Download .widm** | Schrijft een schoon tekstbestand. |

### Delen

De deel-link bevat je tekst. Dat werkt zonder server, maar de link wordt lang.
De limiet is **12 KB** aan tekst. Is je bestand groter, dan zegt de editor dat
je het als bestand moet delen.

Een gedeelde link opent de editor met die tekst. Het is geen live link: als je
daarna iets wijzigt, verandert de link niet mee.

### Downloaden

Bij het downloaden, of als je de vormstand verlaat, schrijft de app een schoon
bestand:

- vaste volgorde van secties;
- één lege regel tussen blokken;
- commentaar en lege regels verdwijnen;
- onbekende sleutels en secties blijven bewaard;
- de bestandsnaam krijgt de juiste extensie.

Voordat de app je wijzigingen toepast, zie je welke regels veranderen. Je kunt
annuleren en je tekst eerst zelf aanpassen. Zo verdwijnt er nooit iets zonder
dat je het weet.

## Concept en herladen

De editor bewaart je laatste tekst als concept in de opslag van je browser. Als
je de pagina herlaadt en de editor opnieuw opent, staat je concept er weer. Een
gedeelde link heeft voorrang op het concept: die tekst hoort bij de link, niet
bij je eerdere bestand.

Werk je in de vormstand en klik je weg voordat je bevestigt? Dan bewaart de
editor die vormwijzigingen apart. Als je terugkomt, opent de editor weer in de
vormstand met je wijziging erin. Je tekst met commentaar blijft intussen
ongemoeid. Bevestig de wijziging met **Tekst** of **Download .widm**; dan zie
je eerst wat er in je tekst verandert. Annuleren laat alles staan.

Het concept is **niet** hetzelfde als een geïmporteerd pakket. Pakketten in de
hub worden bewaard en overleven een herlaad; de editor-tekst blijft daarnaast
als concept staan. Bewaar belangrijke pakketten toch als bestand, zodat je ze
kunt delen.

## Wat de editor niet doet

- Hij bewerkt geen thema's, sessies of rollen.
- Hij lost fouten niet automatisch op. Je houdt de regie over je tekst.
- Hij maakt geen pakket met code zonder dat je de code zelf toevoegt.

## Technische details

- De editor is ook te openen via `#/editor` in de adresbalk.
- De deel-link codeert de tekst met base64url en zet hem in de URL.
- Het gedownloade bestand is canoniek: vaste volgorde, vaste inspringing en
  alleen de waarden die de parser kent. Onbekende delen blijven bewaard.
- De grens van 12 KB geldt voor de tekst, niet voor de uiteindelijke URL.
- Het concept staat in de browseropslag. Het wordt niet naar een server
  gestuurd.
- De codestand schrijft een zip zonder compressie. De lezer ondersteunt zowel
  opgeslagen als gecomprimeerde bestanden.

## Verder lezen

- [Een pakket maken](/handleiding/pakket-maken)
- [Het volledige formaat](/formaten/widm)
- [Importeren](/handleiding/importeren)
