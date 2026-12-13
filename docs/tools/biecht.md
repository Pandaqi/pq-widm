# Biecht

Je wilt dat spelers iets voor zichzelf uitspreken. Dat kan met video, met
geluid of als tekst. De opnames blijven bewaard voor de afterparty. Daar ziet de
groep pas wat iedereen dacht.

De kortste route: zet een `### Biecht`-blok in je pakket, open de tool en geef
het apparaat aan de eerste speler. Die neemt de biecht op.

## Wanneer gebruik je dit

- **Aan het einde van de avond.** Elke speler zegt wie die verdenkt en waarom.
  Bij de afterparty zie je alle biechten na elkaar.
- **Na een eliminatie.** Iedereen filmt een korte reactie. Dat is vaak het
  mooiste materiaal van de avond.
- **Zonder camera.** Een speler typt de biecht in plaats van hem op te nemen.

De opname is geen vraag aan de mol. Wil je vragen stellen en antwoorden
bewaren? Gebruik dan [Verhoor](/tools/verhoor).

## Zo gebruik je het

1. Open de tool via **Home** of via je pakket.
2. Lees de vraag hardop of laat hem op het scherm staan.
3. Kies een speler en druk op **Opnemen**. Op een telefoon kan dat met de camera
   of met de microfoon.
4. Druk op **Stop** als de speler klaar is.
5. Met **Tekst** typt de speler zijn biecht in plaats van een opname.
6. De biecht komt in de lijst te staan. De spelleider ziet hem bij de
   afterparty terug.

Een biecht is persoonlijk. Laat spelers niet meekijken als iemand opneemt.

## Voorbeeld

```text
### Biecht
Naam => De biecht
Soort => Video
Vraag => Wie verdenk je en waarom?
MaxDuur => 1m
MaxTekens => 600
Onthul => BijAfterparty
Anoniem => Nee
```

## Sleutels

| Sleutel | Type | Standaard | Betekenis |
|---------|------|-----------|-----------|
| `Naam` | tekst | Biecht | Naam van het blok in het draaiboek. |
| `Soort` | keuze | `Video` | `Video`, `Audio` of `Tekst`. |
| `Vraag` | tekstblok | leeg | De vraag die de speler beantwoordt. |
| `MaxDuur` | duur | `1m` | Hoe lang een opname mag duren. |
| `MaxTekens` | getal | `600` | Maximum aantal tekens voor een getypte biecht. |
| `Onthul` | keuze | `BijAfterparty` | `BijAfterparty`, `Nooit` of `Handmatig`. |
| `Anoniem` | ja/nee | `Nee` | Verberg wie de biecht maakte tot de onthulling. |

## Bij de afterparty

De biechten staan in de afterparty bij elkaar. Met `Onthul => Handmatig` kies
je zelf wanneer een biecht verschijnt. Met `Onthul => Nooit` blijft een biecht
altijd verborgen. Met `Anoniem => Ja` blijft de naam weg tot je de biecht
onthult.

## Technische details

De opnames staan op het apparaat van de speler. De app bewaart de tekst en de
gegevens onder `pqwidm:v1:biechten` en de bestanden in IndexedDB. Er gaat niets
naar een server. De afterparty leest dezelfde opslag.
