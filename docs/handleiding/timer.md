# Timer

Je wilt een timer op een groot scherm zetten, bijvoorbeeld een laptop, tv of
beamer. Zo werkt het.

## Zo gebruik je de timer

1. Open **Timer** in de navigatie.
2. Kies 5, 10, 20 of 30 minuten.
3. Druk op **Start**.
4. Druk op **Pauze** als de tijd even stil moet.
5. Druk op **Reset** om terug te gaan naar de gekozen duur.

De grote klok telt af. De balk eronder laat zien hoeveel tijd er nog over is.

## Duur uit een pakket

Als je een pakket met een timer hebt geopend, neemt de timer de duur van die
opdracht als beginwaarde. Voorbeeld:

```text
# Opdrachten
## Het gemeentehuis
### Timer
Duur => 20m
```

De timer opent dan op 20 minuten. Een preset of **Reset** gebruikt daarna de
gekozen duur. De timer onthoudt zijn stand niet na een herlaad.

## Op een tweede scherm

Open de timer in een eigen venster en zet dat venster op het grote scherm. De
bediening en de klok staan in dezelfde pagina; je kunt vanaf dezelfde computer
starten en pauzeren.

Er is nog geen aparte speler- of schermroute die alleen de timer toont. Dat
komt in een latere versie.

## Wat later komt

- Meerdere timers tegelijk naast elkaar.
- Een aftelwaarschuwing of alarm dat uit het pakket komt.
- Een timer die de sessie overleeft of tussen apparaten synchroniseert.
- Een aparte presentatiemodus zonder navigatie.

## Technische details

- De timer gebruikt een timestamp-ticker, zodat de klok niet achterloopt als de
  browser even traag is.
- De klok heeft `aria-live="polite"`, zodat een schermlezer wijzigingen kan
  aankondigen.
- De timer is sessiegebonden. Na een herlaad begint hij opnieuw.
- De route is `#/tool/timer`.
- De timer hoort bij M09; de presentatiemodus bij M07 en de synchronisatie bij
  M05.

## Verder lezen

- [Snelstart](/handleiding/snelstart)
- [Roadmap M09 — Timer](/roadmap/09-timer)
