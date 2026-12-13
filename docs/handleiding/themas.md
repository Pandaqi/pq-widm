# Een thema kiezen

Je wilt dat de app bij jouw avond past: donker en kinematisch, aards en
verweerd, of juist rustig en licht.

1. [Open de app](https://widm.pandaqi.com).
2. Ga naar **Thema**.
3. Kies **Basis**, **Klassiek** of **Trol Ontwaakt**.

In de minimale versie van de app is er één thema: **Klassiek**. Die versie
staat bijvoorbeeld op een website; de andere thema's en hun fonts zitten er
niet in.

De app gebruikt je keuze meteen. Ook na het herladen van de pagina blijft je
keuze staan. Op een ander apparaat kies je opnieuw.

## De drie thema's

**Basis** is licht en rustig. Alle tekst is groot en donker op een lichte
achtergrond. Dit is de veilige keuze als je niet weet hoe de beamer of het
scherm in de ruimte staat.

**Klassiek** is donkergroen met een felgroen accent. Het voelt als een
televisie-avond: veel zwart, een grote klok en een vingerafdruk op de
achtergrond.

**Trol Ontwaakt** is aards en verweerd, met mosgroen en roest. Het gebruikt de
textuur en de posterletters van dat verhaal.

> Klassiek en Trol Ontwaakt zijn fan-thema's. Ze zijn niet verbonden aan
> AVROTROS, NPO of het televisieprogramma Wie is de Mol?.

## Je eigen thema maken

Je hoeft geen bestand te schrijven. Op de themapagina pas je alles met de muis
aan.

1. Ga naar **Thema**.
2. Kies een thema dat in de buurt komt.
3. Pas links de kleuren, letters, hoeken en textuur aan.
4. Kijk naar het voorbeeld: hub, testvraag, timer en projector.
5. Kies **Bewaar als eigen thema**.

Je eigen thema komt tussen de andere thema's te staan. Je kunt het later
opnieuw kiezen of aanpassen.

## Een thema delen

1. Kies het thema dat je wilt delen.
2. Kies **Exporteer thema**.
3. Je krijgt een bestand met de extensie `.widm-thema`.

Stuur dat bestand naar iemand anders. Die opent het met **Thema importeren** en
ziet eerst een voorbeeld voordat er iets verandert.

## Een thema van iemand anders openen

1. Ga naar **Thema**.
2. Kies **Thema importeren** en open het bestand.
3. Bekijk het voorbeeld.
4. Kies **Activeer dit thema** als je het mooi vindt, of **Annuleer**.

Klopt er iets niet aan het bestand, dan zegt de app wat er mis is en blijft je
huidige thema staan.

## Terug naar het begin

Kies het standaardthema: **Basis** in de volledige app, **Klassiek** in de
minimale. Dat thema zit altijd in de app en werkt altijd.

Een eigen thema verwijder je met **Verwijder** op de themapagina. De app gaat
dan terug naar het standaardthema en de bestanden van dat thema verdwijnen van
je apparaat.

## Technische details

- De volledige build bevat drie thema's. De minimale build bevat alleen
  Klassiek en laat de andere thema's en hun fonts weg, zodat het bestand klein
  blijft; ook de thema-editor en de ingebouwde hulp ontbreken daar. Welke set er
  in de app zit, kies je bij de build met `--minimaal` of `--alles`.
- Met `--zonder=thema,help` laat je die onderdelen ook in een volledige build
  weg. `--met=thema,help` zet ze weer aan. De beschikbare namen staan in
  `src/core/onderdelen.ts`.
- Een thema is een zip met een leesbaar tekstbestand. De volledige beschrijving
  staat op [de pagina over het themaformaat](/formaten/thema).
- Een thema staat op het apparaat waar je het importeert, niet in een pakket of
  sessie. Het gaat dus niet automatisch mee naar een andere computer.
- De app controleert elk thema op contrast. Tekst moet 4,5:1 halen, grote tekst
  en randen 3:1. In de editor zie je elke meting.
- Een thema mag een eigen `thema.css` meebrengen. Die CSS gaat voor de
  instellingen en kan het contrast breken; de app waarschuwt daarvoor.
- De fonts in de meegeleverde thema's zijn verkleind tot kleine bestanden. Het
  displayfont van Trol Ontwaakt, HVD Poster, is groter dan het budget. Het
  blijft ongewijzigd, want het is het vaste lettertype van dat thema.
