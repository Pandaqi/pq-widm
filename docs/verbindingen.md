# Samen spelen op meerdere apparaten

Je opent de avond op je laptop. Je spelers doen mee op hun telefoon. Het scherm staat op de projector. Deze pagina legt uit hoe je dat verbindt en wat je doet als het niet lukt.

## De kortste route

### Spelleider

1. Open je avond en klik op **Lobby**.
2. Deel de **kamercode** of laat spelers de **QR-code** scannen.
3. Zie je een naam bij **Wachten op goedkeuring**? Klik op **Toelaten**.
4. De speler staat nu in de lijst.

### Speler

1. Scan de QR-code of open de link.
2. Kies je naam uit de lijst.
3. Wacht tot de spelleider je toelaat.
4. Stuur eventueel een **proefbericht** om te testen.

### Scherm

1. Klik als spelleider op **Open als scherm**.
2. Zet dat venster op de projector.
3. Klik op **Volledig scherm**.

Een scherm in dezelfde browser gaat meteen open. Een scherm op een ander apparaat moet de spelleider eerst toelaten.

## Als het niet lukt

- Zit iedereen op dezelfde wifi?
- Klopt de code? Je ziet hem groot op het spelleiderscherm.
- Heeft de spelleider de speler toegelaten?
- Blokkeert de wifi verbindingen tussen apparaten? Gebruik dan de bestandsroute.

### Bestandsroute

Een speler kan zijn resultaat als bestand inleveren. De spelleider importeert dat bestand. Dit werkt zonder wifi en zonder goedkeuring.

## Wat je niet nodig hebt

- Geen account.
- Geen server.
- Geen installatie.
- Geen internet als je alleen op één apparaat speelt.

## Wat er tussen apparaten gebeurt

De app stuurt berichten rechtstreeks tussen de browsers. De spelleider is de baas. Een speler stuurt alleen wat hij zelf doet. De mol, de antwoorden en de pakkettekst gaan nooit naar een speler of scherm.

## Wat anderen kunnen zien

- Deelnemers kunnen elkaars IP-adres zien. Dat hoort bij een directe verbinding.
- De kamercode is een toegangscode, geen wachtwoord. Deel hem alleen met je groep.
- De spelleider keurt elke deelnemer goed.

## Technische details

### Transporten

- **BroadcastChannel** voor tabbladen en vensters op hetzelfde apparaat. Geen netwerk nodig.
- **Trystero 0.27** voor andere apparaten. WebRTC via de standaardstrategie van Trystero. De app gebruikt geen eigen server.
- De instelling **Alleen lokaal** zet Trystero uit. Handig als een netwerk peer-to-peer blokkeert.

### Grenzen

- Berichten zijn maximaal 64 kB.
- Maximaal 10 berichten per seconde per deelnemer.
- Maximaal 20 deelnemers per kamer.
- De kamer-id bestaat uit 6 tekens uit een veilig alfabet.
- De app bewaart de kamer-id in de sessie. Een herlaad houdt dezelfde code.

### Herstel

- De spelleider bewaart goedgekeurde deelnemers per sessie. Na een herlaad koppelt de app ze opnieuw.
- Een speler die herlaadt, komt met dezelfde naam terug.
- Een scherm op hetzelfde apparaat gaat automatisch mee.
- Een scherm op een ander apparaat moet na een hostherlaad opnieuw worden toegelaten als de opslag is gewist.
- Een join is een herhaalde handdruk. Zolang een speler of scherm wacht, stuurt het elke 1,5 seconde opnieuw een hallo. Een verloren welkom of een host die net herlaadt haalt zichzelf daarmee in. De spelleider hoeft niet nog eens te klikken.
- Na een herlaad kan de oude verbinding nog even in de deelnemerslijst staan. De host kiest de peer die nu leeft en anders de peer met het laatste bericht. Een stand gaat daardoor nooit naar een dode verbinding.

### Wat er niet is

- Geen TURN-server. Een strikte firewall of gasten-wifi kan de verbinding blokkeren.
- Geen automatische fallback naar een andere tracker. De app toont de fout en de bestandsroute.
- Geen hostmigratie. Als de spelleider stopt, wachten de anderen.
- Geen garantie op elke locatie.

## Voor ontwikkelaars

- Protocol: `src/core/verbinding/protocol.ts`
- Joinregels en snapshot: `src/core/verbinding/lobby.ts`
- Transporten: `src/core/verbinding/kamer.ts`
- Kamer-id en deelname: `src/app/kamer-opslag.ts`
- Schermen: `src/app/Spelleider.svelte`, `src/app/Speler.svelte`, `src/app/Scherm.svelte`
- Tests: `tests/verbinding-protocol.test.ts`, `tests/verbinding-lobby.test.ts`, `tests/e2e/m05-verbinding.spec.ts`
- Controle: `bun run check`
