# De avond voorbereiden

Je wilt een avond draaien en nu de voorbereiding doen. Deze pagina loopt met je
mee: van het draaiboek tot de print en van de checklist tot de terugblik.

Je hebt geen programmeerkennis nodig. Je vult een paar regels in je pakket in en
de app maakt de lijsten en de print.

## In vijf stappen

1. **Zet de opdrachten in je pakket.** Geef elke opdracht een tijd, materiaal,
   crew en opzet.
2. **Vul één Productie-blok in.** Daar staan de locatie, het budget, de groep en
   de leeftijd.
3. **Open Printcentrum.** Print het draaiboek, het geld, de jokers en de
   molboekjes.
4. **Vink de checklist af.** Loop de generale repetitie door.
5. **Vul na de avond de terugblik in.** Exporteer het logboek.

## Het draaiboek

Het draaiboek is de rug van de avond. Elke opdracht krijgt een tijd en een
plek in de volgorde.

```text
## Het gemeentehuis
Tijd => 20m
Materiaal => 4 enveloppen | 1 kluis | 2 sleutels
Crew => Tiamo (spelleider) | Noor (camera)
Opzet => >
  Zet de kluis in de hal. Leg de enveloppen bij de balie.
  Test de code voordat de spelers binnenkomen.
Reserve => >
  Bij regen: gebruik de gang in plaats van de tuin.
Checklist => kluis testen | enveloppen vullen
Print => briefgeld | molboekjes
Binnen => Nee
```

De app telt de tijden op. Je ziet daardoor hoe laat elke opdracht begint. Als
een opdracht buiten is en geen `Reserve` heeft, krijg je een waarschuwing.

Wil je een klein boekje voor de spelleider? Kies **Pocket voor de spelleider**.
Dat is hetzelfde draaiboek in een kleiner lettertype.

## Materiaal en crew

De materiaallijst telt de aantallen uit alle opdrachten. Een
`#### Materiaal`-eigenschap voegt de bewaarplek en de verantwoordelijke toe.

```text
#### Materiaal: enveloppen
Aantal => 4
Waar => balie
Opdracht => Het gemeentehuis
Status => Open
```

De crew staat in hetzelfde blok. Zet een rol en een telefoonnummer neer, zodat
je op de avond niemand hoeft te zoeken.

```text
#### Crew: Tiamo
Rol => Spelleider
Telefoon => 0612345678
Status => Klaar
```

## De locatie en de veiligheid

Vul de plek, de bereikbaarheid en de veiligheid in. Denk aan:

- **Binnen of buiten.** Leg per opdracht vast waar hij is.
- **Weer.** De app doet geen live-weer. Je vult zelf een binnenalternatief in.
- **Bereikbaarheid.** Adres, parkeren, openbaar vervoer en toegankelijkheid.
- **Vergunning.** Regel die voor muziek in het openbaar, vuur of hinder.
- **EHBO.** Minimaal één persoon met een EHBO-kit.
- **Verzekering.** Check of de locatie of vereniging de avond dekt.
- **Noodplan.** Schrijf op wat je doet bij brand, stroomuitval of een speler die
  weg is.
- **Privacy.** Geen namen of nummers op een publiek scherm of een print.

## Groep, teams en presentatoren

Je stelt de drie aantallen zelf in bij **Crew en groep**. De app bewaart je
keuze in de sessie. Na een herlaad staan dezelfde aantallen er weer.

De aantallen sturen het advies en de waarschuwingen. De app blokkeert niets.
Wil je met twee teams spelen terwijl het advies vier teams is? Dat mag. Je ziet
dan een rustige melding met het advies.

## Grote groepen en leeftijd

Voor 17 tot 40 spelers werkt vier teams het best. Zet dan meerdere
spelleiders neer en geef elk team een vaste plek. Boven 40 spelers waarschuwt
de app: het scherm wordt minder leesbaar en de test duurt langer. Een tweede
presentator kan dezelfde sessie in een eigen venster openen.

## Groepen en kanalen

Open het tabblad **Groepen en kanalen**. De app maakt per team een groep met
een eigen kanaalnaam en een eigen stand. De kamercode van de sessie is de basis
van de naam, dus elke groep krijgt een naam als `4f7k2m-groep-1`.

De kanaalnaam is meteen het portofoonkanaal van de groep. Spelers zien in de
portofoon alleen hun eigen groepskanaal. De host ziet in het portofoonpaneel
alle kanalen en kiest er één, of **Alle kanalen**. Zo praat elke groep apart,
ook als alle groepen tegelijk in dezelfde sessie zitten.

Wijs spelers toe met het keuzemenu **Groep van ...**. Een speler zonder
groep ziet een melding en kan niet sturen tot je hem bij een groep zet.
Verplaats je een speler, dan begint hij in het nieuwe kanaal met een lege
teller. Je kunt groepen toevoegen, hernoemen en aan een andere kanaalnaam
koppelen. Twee groepen kunnen nooit dezelfde kanaalnaam hebben. De app zegt
het meteen als je een naam kiest die al in gebruik is.

De stand staat per groep. Geef punten met **+1** en **−1**, of vul een getal in.
De punten van de ene groep raken de andere nooit. Onder de kaarten zie je de
ranglijst en de koploper.

Gaat een groep zonder verbinding verder? Kies **Op papier verder**. De groep
krijgt een markering. Vul later de papieren punten in en kies **Voeg papier
samen**. De app telt ze bij de stand op en haalt de markering weg.

Alles staat in de sessie. Een herlaad of een tweede venster ziet dezelfde
groepen, kanaalnamen en standen. Een open tweede venster volgt een wijziging.

De leeftijd is een filter, geen slot. Kies je `8-12`, dan past de app de
bibliotheek en de standaardwaarden aan. Kies je `familie`, dan blijven de
rondes kort en doet iedereen mee.

## Printen

Open **Printcentrum** in de tool Productie. Je kunt deze dingen printen:

- het draaiboek en de pocketversie.
- briefgeld, jokers en vrijstellingen.
- enveloppen, molboekjes en testformulieren.
- naamkaartjes, bordjes en de checklist.

Elke print gebruikt het thema van de app. Je ziet snijlijnen en vouwhints. De
app print niet zelf. Hij opent een pagina en jij kiest **Afdrukken**.

Wil je geen namen op papier? Zet `Privacy => Ja` in je blok. De molboekjes
krijgen dan **Speler 1**, **Speler 2** en zo verder.

## Checklist en proefdraaien

De checklist komt uit drie plekken: het Productie-blok, de eigenschappen en de
opdrachten. Je vinkt hem af in de tool. Elke afvinking komt in het logboek.

Het proefdraaien heeft vijf vaste stappen:

1. **Droge run.** Loop de avond zonder spelers door.
2. **Tijden en timers.** Test elke klok.
3. **Geluid en scherm.** Test de beamer en de muziek.
4. **Print en materiaal.** Tel alles na.
5. **Noodplan en EHBO.** Weten alle crewleden wat ze doen?

Pas als alle vijf klaar zijn, is de proef klaar.

## Een groep zonder verbinding

Een groep zonder wifi kan op papier verder. Print de checklist en de
testformulieren. Vul het resultaat later in bij **Papieren groep samenvoegen**.
De app zet de groep in het logboek. Zo blijft de avond één geheel.

## Na de avond

Vul de terugblik in:

- Wat duurde langer?
- Wat werkte niet?
- Wat doe je volgende keer anders?

Kies daarna **Exporteer logboek** of **Exporteer terugblik**. Je krijgt een
tekstbestand dat je kunt bewaren of delen.

## Technische details

- De tool leest `### Productie` en de opdrachtregels `Tijd`, `Materiaal`,
  `Crew`, `Opzet`, `Reserve`, `Checklist`, `Print` en `Binnen`.
- De checklist, taken, proef, aantallen en terugblik staan in de sessie onder
  `extra.productie`.
- De groepen, kanaalnamen, leden en standen staan in de sessie onder
  `extra.groepen`. De portofoon bewaart per bericht het kanaal. Elke kanaalnaam
  is uniek binnen de avond en volgt uit de kamercode.
- De aantallen groep, teams en presentatoren staan ook in de tekstexport van
  het logboek en de terugblik.
- De print gebruikt het actieve thema en het papierpalet.
- De export is tekst met vaste koppen, zonder persoonlijke gegevens die je niet
  hebt ingevuld.
- De volledige sleutellijst staat op [Productie](/tools/productie).
