# M24 · Laatste acceptatie

[← Community en lancering](./19-community-en-lancering.md) · [Roadmap](./index.md)

> **Status:** Te doen · **Fase:** G — Na de release · **Release:** na v1.0
> **Afhankelijk van:** [M19](./19-community-en-lancering.md) · **Kan starten:** als de library uitkomt

## Doel

Twee controles uit [M11](./11-portofoon.md) kunnen niet in een gewone
browsertest. Ze vragen om echte telefoons, een echte wifi die wegvalt en een
echte schermlezer. Daarom staan ze hier, aan het einde van de roadmap, als de
library daadwerkelijk uitkomt. M11 is verder af en hoeft op deze twee punten
niet te wachten.

## De twee controles

### Netwerk en herstel

- [ ] Twee fysieke telefoons chatten via de kamer.
- [ ] De wifi van één telefoon gaat uit. De app zegt **Geen verbinding** en het
  concept of het bericht blijft staan.
- [ ] De wifi komt terug. Het wachtende bericht wordt verstuurd.
- [ ] Een bericht dat al bij de host was, komt niet dubbel aan.
- [ ] De ontvangstbevestiging klopt: **Bij 1 van 2** wordt **Bij 2 van 2**.
- [ ] Een late joiner ziet precies `Geschiedenis` berichten met de markering
  **Eerdere berichten**.

### Schermlezer en toetsenbord

- [ ] NVDA op Windows leest de berichtenlijst, de live region en de
  verzendknop voor.
- [ ] VoiceOver op iOS doet hetzelfde in de spelerweergave.
- [ ] De chat is volledig met het toetsenbord te bedienen.
- [ ] Op 320 pixels is er geen horizontale scroll en blijven de knoppen
  minstens 48 pixels.
- [ ] De kleur en het symbool zijn nooit de enige informatie.

## Bewijs

Vul de datum, de apparaten en de browsers in bij de release. Een screenshot of
korte notitie per controle is genoeg. Deze pagina is pas klaar als alle
checkboxen aan staan.

## Relaties

- [M11 — Portofoon](./11-portofoon.md): de tool en de twee uitgestelde punten.
- [M17 — Kwaliteit](./17-kwaliteit.md): de algemene kwaliteitsgate en de
  toegankelijkheidsbasis.
- [M19 — Community en lancering](./19-community-en-lancering.md): de release
  waarna deze controle volgt.
