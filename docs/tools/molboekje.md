# Molboekje

Je wilt dat elke speler per ronde opschrijft wie die verdenkt. De notities zijn
privé. De spelleider ziet alleen aantallen. De laatste notitie per speler voedt
de finale.

De kortste route: zet een `### Molboekje`-blok in je pakket, open de tool, kies
wiens boekje je vasthoudt, kies een pincode en bewaar een verdachte.

## Wanneer gebruik je dit

- **Iedereen verdenkt iemand.** Elke speler schrijft per ronde op wie de mol is
  en waarom. De notities zijn privé.
- **Je wilt geld en stemmen per persoon bijhouden.** Naast een verdachte noteert
  een speler hoeveel geld iemand opleverde en op wie die stemde.
- **Je kijkt na met de groep.** Bij de afterparty zie je de boekjes en de
  verdenkingen terug, zonder dat je de mol verraadt.

## Zo gebruik je het

1. Open de tool via **Home**.
2. Kies de speler die het boekje vasthoudt.
3. Kies de eerste keer een pincode van vier cijfers en herhaal hem. Daarna
   opent de speler zijn boekje met die pincode.
4. Kies de ronde en de verdachte.
5. Schrijf kort waarom, als `Reden` aan staat.
6. Druk op **Bewaar notitie**.
7. Geef de telefoon aan de volgende speler. Het boekje van de vorige speler
   blijft achter de pincode verborgen.
8. De spelleider kiest boven aan de pagina **Spelleider**. De eerste keer kiest
   de spelleider een hostcode van vier cijfers. Daarna vraagt de app die code
   bij elke opening van de hoststand. De hoststand toont alleen aantallen en de
   finale, zonder spelerskeuze en zonder notities. Daar kan de spelleider vóór
   de avond per speler een pincode instellen, en een vergeten pincode wissen.
   Als je alle pincodes vooraf instelt, kan niemand een nog open boekje claimen.

Eén speler noteert per ronde één verdachte. Kiest hij opnieuw voor dezelfde
ronde, dan vervangt de nieuwe notitie de oude.

## Voorbeeld

```text
### Molboekje
Naam => Molboekje
Reden => Ja
Export => Ja
Finale => Ja
Samenvatting => Beide

#### Ronde: ronde 1
Vraag => Wie verdenk je?

#### Ronde: ronde 2
Vraag => En nu?

#### Notitie: de pot van ronde 1
Over => Noor
Tekst => Noor bracht 500 euro in de pot en bleef rustig.
Geld => 500
Stem => Bram
```

## Sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | Molboekje | Naam van de tool |
| `Reden` | ja/nee | Ja | Vraag om een korte reden |
| `Export` | ja/nee | Ja | Laat de speler zijn boekje exporteren |
| `Finale` | ja/nee | Ja | Gebruik de laatste notities in de finale |
| `Samenvatting` | keuze | PerSpeler | `PerSpeler`, `Beide` of `Slim` |

`PerSpeler` toont de telling per verdachte. `Beide` toont daarnaast hoeveel
notities elke speler heeft. `Slim` toont alleen de meest genoemde verdachte of
verdachten. Geen enkele stand toont de redenen van een ander.

### Ronde

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Vraag` | tekst | Wie verdenk je? | Vraag bij deze ronde |

### Notitie

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Over` | tekst | leeg | Over wie de notitie gaat. |
| `Tekst` | tekstblok | leeg | Wat de speler wil onthouden. |
| `Geld` | getal | `0` | Hoeveel geld deze speler opleverde. |
| `Stem` | tekst | leeg | Op wie de speler stemde. |

## Notities per persoon

Een notitie is meer dan een verdachte. Een speler kan bij elke persoon
bijhouden wat die deed. Denk aan geld dat iemand in de pot bracht, op wie die
stemde of een detail dat verdacht was. De notitie komt in het eigen boekje van
de speler. Andere spelers zien hem niet.

Bij de afterparty telt de app de notities en de genoemde namen. De redenen
blijven privé. De mol wordt nooit automatisch aangewezen.

## Privé en toch bruikbaar

De boekjes staan per speler in de stand. De view toont alleen het boekje van de
speler die je vasthoudt en die zijn pincode heeft ingevoerd. Zonder de juiste
pincode blijven de notities en de redenen weg. De knop **Spelleider** vraagt om
een hostcode voordat de hoststand opengaat. Die stand toont alleen de telling en
de finale. Daar staat geen spelerskeuze en geen losse notitie. De samenvatting
telt alleen hoeveel keer een naam genoemd is.

Zet `Hostcode => 1234` in `# Pakket`. Dan kent de app de hostcode al en kan
een speler hem niet als eerste kiezen. Zonder die regel kiest de eerste
bezoeker een code. Doe dat dan voordat de telefoon rondgaat.

De hostcode is één code voor het hele toestel. Daarna kan een speler niet
zomaar de hoststand openen en een pincode resetten. De code staat in de lokale
opslag van de browser. Het is een grendel, geen versleuteling. Zonder
`Hostcode` in het pakket kun je met **Wijzig hostcode** in de hoststand de
lokale code wissen en een nieuwe kiezen.

De pincode houdt per ongeluk meekijken tegen. Het is geen versleuteling: de
stand staat leesbaar in de lokale sessieopslag. Iemand die de browseropslag
opent, kan de boekjes technisch lezen. Deel de pincode dus alleen met de speler
en laat de spelleider niet in de spelersstand neuzen. Een vergeten pincode kan
de spelleider wissen. De notities blijven dan staan.

Stel de pincodes het liefst vóór de eerste ronde in via **Spelleider**. Een
speler die zijn eigen pincode als eerste kiest, claimt het boekje met die naam.
De host kan dat voorkomen door alle pincodes vooraf te zetten. Zet ook de
hostcode voordat je de telefoon aan de groep geeft. Anders kan de eerste speler
die de hoststand opent de hostcode kiezen.

De finale leest de laatste notitie per speler. Een oude verdenking weegt dus
niet zwaarder dan iemands laatste keuze. De finale toont aantallen, geen
redenen. De app onthult de mol nooit automatisch.

Vergeet je de hostcode, dan kun je de hoststand niet meer openen. Bewaar hem
dus goed. Maak voor de avond een back-up van de sessie. Je kunt die op een
schoon toestel of in een nieuw browserprofiel openen en daar een nieuwe
hostcode zetten. De boekjes zitten in de sessie en blijven dan bruikbaar. Zet
je de code in het pakket, dan staat hij ook in die back-up.

## Exporteren

Met **Exporteer mijn boekje** krijgt de speler een tekst met zijn eigen
notities. De tekst komt ook op het scherm te staan, zodat kopiëren altijd werkt.
Een ander boekje komt niet in de export.

## Bij de afterparty

De boekjes horen bij de herinneringen van de avond. In de afterparty zie je per
speler hoeveel notities er zijn en welke namen het vaakst genoemd werden. De
tijdlijn noemt de boekjes als apart moment. Zo kun je napraten over wat iedereen
dacht zonder dat je de mol meteen verraadt.

## Randgevallen

| Situatie | Wat de app doet |
|----------|-----------------|
| Jezelf verdenken | De app weigert het |
| Onbekende speler | De app weigert het |
| Ronde buiten de lijst | De app weigert het |
| Tweede notitie in dezelfde ronde | De app vervangt de eerste |
| Geen notities | De finale is nog niet klaar |

## Technische details

De kern staat in `src/core/molboekje`. `mijnBoekje` geeft een kopie van één
boekje. `molboekjeSamenvatting` telt alle notities. `finaleSamenvatting` pakt per
speler de laatste notitie. `stelMolboekjePinIn`, `molboekjePinKlopt` en
`resetMolboekjePin` regelen de pincode. De view heeft twee standen: `speler` en
`spelleider`. De hoststand opent pas na de hostcode uit `src/app/hostcode.ts`.
De stand staat in `sessie.extra.opdrachten.molboekje`. De pincode staat in
`pins` en wordt nooit getoond.
De tests staan in `tests/opdrachten-molboekje.test.ts`.
