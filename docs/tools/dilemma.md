# Dilemma's

Je wilt de groep laten kiezen tussen twee opties met gevolgen. Bijvoorbeeld:
deze deur of die deur. Dit hulpmiddel zet de keuze en het gevolg op één plek.

De kortste route: zet een `### Dilemma's`-blok in je pakket, open de tool, kies
een dilemma en kies A of B.

## Wanneer gebruik je dit

- **Een opdracht heeft twee routes.** De groep kiest en de app bewaart welke
  route het werd.
- **Je wilt een morele keuze.** Een speler kiest tussen eigen voordeel en het
  voordeel van de groep.
- **Je wilt een gevolg laten terugkomen.** Het gevolg staat in het log, zodat je
  het later bij de afterparty opnieuw kunt laten zien.

## Zo gebruik je het

1. Open de tool via **Home** of via je pakket.
2. Kies een dilemma.
3. Kies de speler die de keuze maakt.
4. Kies **A** of **B** en druk op **Vastleggen**.
5. De keuze en het gevolg staan in het log.

De app dwingt geen morele keuze af. De spelleider bepaalt wat er gebeurt.

## Voorbeeld

```text
### Dilemma's
Naam => De dilemma's

#### Dilemma: de deur
OptieA => De deur links
OptieB => De deur rechts
GevolgA => De groep verliest 100 euro.
GevolgB => De groep wint een joker.
```

## Sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | Dilemma's | Naam van het blok in het draaiboek. |

### Dilemma

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `OptieA` | tekst | `Optie A` | De eerste keuze. |
| `OptieB` | tekst | `Optie B` | De tweede keuze. |
| `GevolgA` | tekstblok | leeg | Wat er gebeurt bij keuze A. |
| `GevolgB` | tekstblok | leeg | Wat er gebeurt bij keuze B. |

## Technische details

De stand staat in `sessie.extra.spellen`. De motor staat in
`src/core/spellen`. Een dilemma kan maar één keer gekozen worden. De keuze komt
in het log met de tijd erbij.
