// Dit bestand is gegenereerd door scripts/genereer-pakketten.ts.
// Bewerk de pakketten in pakketten/ en draai:
//   bun run pakketten:genereer
// Niet met de hand aanpassen.

export interface GebundeldPakket {
  id: string;
  naam: string;
  versie: number;
  bijgewerkt?: string;
  beschrijving: string;
  /** Duur in milliseconden. */
  duur?: number;
  licentie: string;
  tags: string[];
  tekst: string;
  code?: string;
  /** Alle extra bestanden, op pad, als base64. */
  bestanden: Record<string, string>;
}

export const GEBUNDELDE_PAKKETTEN: readonly GebundeldPakket[] = [
  {
    "id": "demo",
    "naam": "De Verdwenen Burgemeester",
    "versie": 1,
    "bijgewerkt": "2026-12-08",
    "beschrijving": "Een korte demo-avond voor vier spelers. De burgemeester is verdwenen\nen zijn gemeentehuis bewaart de laatste code.",
    "duur": 4500000,
    "licentie": "CC BY-SA 4.0",
    "tags": [
      "demo",
      "kort",
      "code",
      "beeld"
    ],
    "tekst": "// Demo-avond: De Verdwenen Burgemeester.\n// Dit pakket brengt code, een thema en een beeld mee.\n// De code in code/main.js wordt pas na de vertrouwensvraag geladen.\n\n# Pakket\nNaam => De Verdwenen Burgemeester\nVersie => 1\nBijgewerkt => 2026-12-08\nThema => widm\nSpelleider => Tiamo\nBeschrijving => >\n  Een korte demo-avond voor vier spelers. De burgemeester is verdwenen\n  en zijn gemeentehuis bewaart de laatste code.\nAantalSpelers => 4\nDuur => 75m\n\n# Spelers\n## Tiamo\nKleur => groen\n## Noor\nKleur => blauw\n## Bram\nKleur => geel\n## Jada\nKleur => rood\n\n# Mol\n## Noor\n\n# Opdrachten\n## Het gemeentehuis\nIntro => >\n  De burgemeester is verdwenen. Jullie hebben twintig minuten\n  om zijn laatste code te vinden.\nPot => 500\n\n### Timer\nDuur => 20m\nAftellen => Ja\nInteractief => Stop\nAlarm => Ja\nWaarschuwing => 2m\n\n### Code\nVolgorde => hek | kluis\nMastercode => 0000\n\n#### hek\nTekst => Voer de code van het hek in.\nCode => 4711\nPogingen => 3\nHint => Tel de jaartallen op de poster bij elkaar op.\n\n#### kluis\nTekst => De kluis vraagt om vier cijfers.\nCode => 1932\nPogingen => 2\n\n### Schermen\nVolgorde => plattegrond | goed | fout\nAutomatisch => Nee\n\n#### plattegrond\nSoort => Beeld\nBeeld => beelden/plattegrond.svg\nAlt => De plattegrond van het gemeentehuis\nTijdZichtbaar => 15s\n\n#### goed\nKleur => #1f5c40\nBoodschap => Het hek zwaait open.\nTijdZichtbaar => 4s\n\n#### fout\nKleur => #8c2f1f\nBoodschap => De code is niet juist. Probeer opnieuw.\n\n### Spelleider\nPotDoel => 5000\nPotStap => 100\nGeluid => Ja\nNoodknop => Bevestigen\n\n### Spellen\nKas => groep\nPotDoel => 5000\nJokers => Ja\nVrijstellingen => Groen | Zwart\nKoffers => Ja\nBommen => Ja\nPenningmeester => Noor\n\n#### Joker: burgemeestersjoker\nAantal => 1\nWaarde => 1 punt\nVerhandelbaar => Ja\n\n#### Koffer: koffer 3\nBedrag => 500\nOpen => Nee\n\n#### Bom: de kluisbom\nTijd => 60s\nGeld => 250\nZichtbaar => Ja\n\n## De Test\nIntro => >\n  Iedereen beantwoordt dezelfde vragen. Wie het minst goed doet,\n  moet naar huis.\nPot => 1000\n\n### Test\nNaam => De test van de burgemeester\nModus => Live\nPunten => 1\nStraf => 0\nWinst => MeesteGoed\nTroeven => Joker | AntwoordWeg | Overslaan\nTroefPerSpeler => 1\nJokerPunten => 1\nMaximaleTijd => 10m\nOnthul => AanHetEind\nFeedback => Ja\nTerug => Ja\n\n#### Wie verliet als eerste de kamer?\nAntwoorden => Tiamo | Noor | Bram | Jada\nCorrect => Noor\n\n#### Hoeveel sleutels hingen er aan het bord?\nType => Getal\nCorrect => 3\n\n#### Wat deed de mol tijdens de opdracht?\nAntwoorden => Niets | Saboteerde de klok | Hielp mee\nCorrect => Saboteerde de klok\nUitleg => De mol draaide de klok terug.\n\n### Executie\nWeergave => Projector\nTiming => Handmatig\nAfvallers => 1\nMolregel => Ja\nVolgorde => Ranglijst\nOnthulMol => AanHetEind\nBron => Test\n\n### Hallo-tool\nTekst => Hallo vanaf de pakketcode.\n",
    "code": "// Gewoon script, geen ES-module. De runtime voert dit uit met new Function.\napp.css(`\n  .hallo-tool {\n    padding: 1.5rem;\n    border: 1px solid var(--kleur-rand, #4a4a4a);\n    border-radius: 0.75rem;\n    background: var(--kleur-paneel, #181818);\n  }\n`);\n\napp.addTool({\n  id: \"hallo-tool\",\n  naam: \"Hallo-tool\",\n  meta: {\n    blurb: \"Een eigen tool uit pakketcode.\",\n    familie: \"demo\",\n    rollen: [\"spelleider\", \"speler\", \"scherm\"],\n    tags: [\"demo\", \"code\"],\n  },\n  schema: {\n    sleutels: {\n      Tekst: { type: \"tekst\", label: \"Tekst\" },\n    },\n    records: {},\n  },\n  start(ctx) {\n    ctx.root.textContent = String(ctx.waarden.Tekst ?? \"Geen tekst meegegeven.\");\n    ctx.root.classList.add(\"hallo-tool\");\n  },\n  stop() {},\n  state() {\n    return { klaar: true };\n  },\n  summary() {\n    return \"Hallo-tool uit code\";\n  },\n  commands: {\n    begroet(arg) {\n      console.info(\"[hallo-tool]\", arg ?? \"hallo\");\n    },\n  },\n});\n",
    "bestanden": {
      "LEESMIJ.txt": "RGUgVmVyZHdlbmVuIEJ1cmdlbWVlc3Rlcgo9PT09PT09PT09PT09PT09PT09PT09PQoKRGl0IGlzIGRlIGRlbW8tYXZvbmQgdmFuIFBRIFdJRE0uIEplIHNwZWVsdCBoZW0gbWV0IHZpZXIgc3BlbGVycyBpbgpvbmdldmVlciA3NSBtaW51dGVuLgoKV2F0IHppdCBlcmluPwotIEVlbiB0aW1lciB2YW4gdHdpbnRpZyBtaW51dGVuLgotIFR3ZWUgY29kZXNsb3RlbjogaGV0IGhlayBlbiBkZSBrbHVpcy4KLSBEcmllIHNjaGVybWVuLCB3YWFyb25kZXIgZWVuIHBsYXR0ZWdyb25kIGFscyBiZWVsZC4KLSBFZW4gdGVzdCBtZXQgZHJpZSB2cmFnZW4gZW4gZGFhcm5hIGRlIGV4ZWN1dGllLgotIERlIHNwZWxsZWlkZXIgbWV0IGRlIHBvdCBlbiBoZXQgZ2VsdWlkc2JvcmQuCi0gRWVuIGVpZ2VuIHRvb2wgdWl0IGNvZGUvbWFpbi5qcy4KCk92ZXIgZGUgY29kZQpEZSBtYXAgY29kZS8gYmV2YXQgZWVuIGdld29vbiBzY3JpcHQuIERlIGFwcCB2b2VydCBkYXQgcGFzIHVpdCBhbHMgamUKb3AgIkxhYWQgcGFra2V0IiBrbGlrdCBiaWogZGUgdnJhYWcgb2YgamUgaGV0IHBha2tldCB2ZXJ0cm91d3QuIFR3aWpmZWwKamU/IEtpZXMgZGFuIEFubnVsZWVyLiBIZXQgcGFra2V0IHdlcmt0IGRhbiBuaWV0LCBtYWFyIGVyIGdlYmV1cnQgb29rCm5pZXRzLgoKT3ZlciBoZXQgdGhlbWEKRGUgbWFwIHRoZW1hLyBiZXZhdCBlZW4gdm9vcnN0ZWwgdm9vciBkZSBrbGV1cmVuLiBIZXQgdGhlbWEgd29yZHQgbm9vaXQKdmFuemVsZiBhY3RpZWYuIEplIGtpZXN0IGhldCBpbiBkZSBwYWtrZXR3ZWVyZ2F2ZSBvZiBiaWogZGUgc3RhcnQgdmFuIGRlCnNlc3NpZS4KCk92ZXIgaGV0IGJlZWxkCmJlZWxkZW4vcGxhdHRlZ3JvbmQuc3ZnIGhvb3J0IGJpaiBkZSBzY8OobmUgInBsYXR0ZWdyb25kIi4gRGUgYXBwIGJld2FhcnQKaGV0IGJlZWxkIG9wIGRpdCBhcHBhcmFhdCwgem9kYXQgaGV0IG9vayB6b25kZXIgaW50ZXJuZXQgd2Vya3QuCgpBbGxlcyBnZWJldXJ0IGxva2FhbC4gRXIgd29yZHQgbmlldHMgbmFhciBlZW4gc2VydmVyIGdlw7xwbG9hZC4KCkxpY2VudGllOiBDQyBCWS1TQSA0LjAuCg==",
      "beelden/plattegrond.svg": "PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4MDAgNTAwIiByb2xlPSJpbWciIGFyaWEtbGFiZWxsZWRieT0idGl0ZWwiPgogIDx0aXRsZSBpZD0idGl0ZWwiPlBsYXR0ZWdyb25kIHZhbiBoZXQgZ2VtZWVudGVodWlzPC90aXRsZT4KICA8cmVjdCB3aWR0aD0iODAwIiBoZWlnaHQ9IjUwMCIgZmlsbD0iI2ZmZmZmZiIvPgogIDxnIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzExMTExMSIgc3Ryb2tlLXdpZHRoPSIxMCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+CiAgICA8cmVjdCB4PSI0MCIgeT0iNDAiIHdpZHRoPSI3MjAiIGhlaWdodD0iNDIwIi8+CiAgICA8cGF0aCBkPSJNIDMwMCA0MCBMIDMwMCAyMjAgTCA1MjAgMjIwIEwgNTIwIDQwIi8+CiAgICA8cGF0aCBkPSJNIDMwMCAzNDAgTCAzMDAgNDYwIi8+CiAgICA8cGF0aCBkPSJNIDU2MCAyMjAgTCA1NjAgNDYwIi8+CiAgPC9nPgogIDxnIGZpbGw9IiMxMTExMTEiIGZvbnQtZmFtaWx5PSJHZW9yZ2lhLCBzZXJpZiIgZm9udC1zaXplPSIyNiI+CiAgICA8dGV4dCB4PSI5MCIgeT0iMTIwIj5IYWw8L3RleHQ+CiAgICA8dGV4dCB4PSIzNDAiIHk9IjEyMCI+UmFhZHN6YWFsPC90ZXh0PgogICAgPHRleHQgeD0iNTgwIiB5PSIxMjAiPkJ1cmVhdTwvdGV4dD4KICAgIDx0ZXh0IHg9IjkwIiB5PSIzMzAiPkFyY2hpZWY8L3RleHQ+CiAgICA8dGV4dCB4PSIzNDAiIHk9IjM5MCI+S2x1aXM8L3RleHQ+CiAgICA8dGV4dCB4PSI2MDAiIHk9IjM5MCI+SGVrPC90ZXh0PgogIDwvZz4KICA8ZyBmaWxsPSJub25lIiBzdHJva2U9IiMxMTExMTEiIHN0cm9rZS13aWR0aD0iNiI+CiAgICA8cGF0aCBkPSJNIDEyMCA0MTAgTCAyNDAgNDEwIi8+CiAgICA8cGF0aCBkPSJNIDEyMCA0MzAgTCAyMDAgNDMwIi8+CiAgICA8Y2lyY2xlIGN4PSI3MDAiIGN5PSIzMDAiIHI9IjI2Ii8+CiAgICA8cGF0aCBkPSJNIDY3NCAzMDAgTCA3MjYgMzAwIi8+CiAgPC9nPgo8L3N2Zz4K",
      "code/main.js": "Ly8gR2V3b29uIHNjcmlwdCwgZ2VlbiBFUy1tb2R1bGUuIERlIHJ1bnRpbWUgdm9lcnQgZGl0IHVpdCBtZXQgbmV3IEZ1bmN0aW9uLgphcHAuY3NzKGAKICAuaGFsbG8tdG9vbCB7CiAgICBwYWRkaW5nOiAxLjVyZW07CiAgICBib3JkZXI6IDFweCBzb2xpZCB2YXIoLS1rbGV1ci1yYW5kLCAjNGE0YTRhKTsKICAgIGJvcmRlci1yYWRpdXM6IDAuNzVyZW07CiAgICBiYWNrZ3JvdW5kOiB2YXIoLS1rbGV1ci1wYW5lZWwsICMxODE4MTgpOwogIH0KYCk7CgphcHAuYWRkVG9vbCh7CiAgaWQ6ICJoYWxsby10b29sIiwKICBuYWFtOiAiSGFsbG8tdG9vbCIsCiAgbWV0YTogewogICAgYmx1cmI6ICJFZW4gZWlnZW4gdG9vbCB1aXQgcGFra2V0Y29kZS4iLAogICAgZmFtaWxpZTogImRlbW8iLAogICAgcm9sbGVuOiBbInNwZWxsZWlkZXIiLCAic3BlbGVyIiwgInNjaGVybSJdLAogICAgdGFnczogWyJkZW1vIiwgImNvZGUiXSwKICB9LAogIHNjaGVtYTogewogICAgc2xldXRlbHM6IHsKICAgICAgVGVrc3Q6IHsgdHlwZTogInRla3N0IiwgbGFiZWw6ICJUZWtzdCIgfSwKICAgIH0sCiAgICByZWNvcmRzOiB7fSwKICB9LAogIHN0YXJ0KGN0eCkgewogICAgY3R4LnJvb3QudGV4dENvbnRlbnQgPSBTdHJpbmcoY3R4LndhYXJkZW4uVGVrc3QgPz8gIkdlZW4gdGVrc3QgbWVlZ2VnZXZlbi4iKTsKICAgIGN0eC5yb290LmNsYXNzTGlzdC5hZGQoImhhbGxvLXRvb2wiKTsKICB9LAogIHN0b3AoKSB7fSwKICBzdGF0ZSgpIHsKICAgIHJldHVybiB7IGtsYWFyOiB0cnVlIH07CiAgfSwKICBzdW1tYXJ5KCkgewogICAgcmV0dXJuICJIYWxsby10b29sIHVpdCBjb2RlIjsKICB9LAogIGNvbW1hbmRzOiB7CiAgICBiZWdyb2V0KGFyZykgewogICAgICBjb25zb2xlLmluZm8oIltoYWxsby10b29sXSIsIGFyZyA/PyAiaGFsbG8iKTsKICAgIH0sCiAgfSwKfSk7Cg==",
      "thema/thema.txt": "IyBUaGVtYQpOYWFtID0+IEJ1cmdlbWVlc3RlcgpWZXJzaWUgPT4gMQphY2h0ZXJncm9uZCA9PiAjZjdmNGVkCnBhbmVlbCA9PiAjZmZmZmZmCnBhbmVlbC0yID0+ICNlZmU5ZGMKdGVrc3QgPT4gIzFiMWIxYgp0ZWtzdC16d2FrID0+ICM1NTUyNGMKbGlqbiA9PiAjY2ZjN2I4CmFjY2VudCA9PiAjMTQ1MzJkCmFjY2VudC10ZWtzdCA9PiAjZmZmZmZmCmZvbnQta29wID0+IEdlb3JnaWEsIHNlcmlmCmZvbnQtYm9keSA9PiBHZW9yZ2lhLCBzZXJpZgpyYWRpdXMgPT4gMC41cmVtCnJhZGl1cy1rbGVpbiA9PiAwLjI1cmVtCnJhZGl1cy1ncm9vdCA9PiAwLjc1cmVtCnNjaGFkdXcgPT4ga2xlaW4K"
    }
  },
  {
    "id": "klassiek",
    "naam": "De Klassieke Molavond",
    "versie": 1,
    "bijgewerkt": "2026-12-08",
    "beschrijving": "Een complete avond voor acht spelers met drie opdrachten, een test\nen een executie. Zonder merkmateriaal van een bestaand programma.",
    "duur": 9000000,
    "licentie": "CC BY-SA 4.0",
    "tags": [
      "klassiek",
      "compleet",
      "acht-spelers"
    ],
    "tekst": "// De Klassieke Molavond: een complete avond voor acht spelers.\n// Alle namen, verhalen en opdrachten zijn origineel.\n\n# Pakket\nNaam => De Klassieke Molavond\nVersie => 1\nBijgewerkt => 2026-12-08\nThema => widm\nSpelleider => De organisator\nBeschrijving => >\n  Een complete avond voor acht spelers met drie opdrachten, een test\n  en een executie. Zonder merkmateriaal van een bestaand programma.\nAantalSpelers => 8\nDuur => 2u30m\n\n# Spelers\n## Anouk\nKleur => groen\n## Bas\nKleur => blauw\n## Cato\nKleur => geel\n## Daan\nKleur => rood\n## Evi\nKleur => paars\n## Finn\nKleur => oranje\n## Gijs\nKleur => turquoise\n## Hana\nKleur => wit\n\n# Mol\n## Evi\n\n# Opdrachten\n## De veiling\nIntro => >\n  Op tafel liggen vijf enveloppen. Elk team kiest één kavel en\n  verdedigt zijn bod. Alleen het juiste kavel levert geld op.\nPot => 800\n\n### Timer\nDuur => 15m\nAftellen => Ja\nInteractief => Stop\nAlarm => Ja\n\n### Code\nVolgorde => kavel | kluis\n\n#### kavel\nTekst => Welk kavel is het juiste?\nCode => 3\nType => Getal\nPogingen => 2\nHint => Tel de stoelen in de kamer.\n\n#### kluis\nTekst => De kluis vraagt om de naam van de veilingmeester.\nCode => Anouk\nPogingen => 3\n\n### Schermen\nVolgorde => bod | uitslag\nAutomatisch => Nee\n\n#### bod\nKleur => #2b2b2b\nBoodschap => Breng je bod uit.\nTijdZichtbaar => 8s\n\n#### uitslag\nKleur => #14532d\nBoodschap => Het juiste kavel is verkocht.\nTijdZichtbaar => 5s\n\n### Spellen\nKas => team\nJokers => Ja\nVrijstellingen => Groen | Groep\nVeiling => Ja\nKoffers => Ja\nJury => Afgevallen\n\n#### Joker: veilingjoker\nAantal => 1\nWaarde => 1 punt\nVerhandelbaar => Ja\n\n#### Veiling: kavel 1\nKavel => Joker\nStartbod => 100\nStap => 50\nGesloten => Nee\n\n#### Koffer: koffer 2\nBedrag => 1000\nOpen => Nee\n\n## De zoektocht\nIntro => >\n  Verdeel de groep in twee teams. Elk team krijgt een portofoon en\n  zoekt zijn helft van de sleutel.\nPot => 1200\n\n### Timer\nDuur => 25m\nAftellen => Ja\nInteractief => Stop\nAlarm => Ja\nWaarschuwing => 3m\n\n### Portofoon\nKanaal => zoektocht-avond\nAnoniem => Ja\nMaximaleBerichten => 40\nGeschiedenis => 10\nModeratie => Ja\nSnelheid => 12\n\n### Mol\nRolcheck => Ja\nMolpost => Ja\nHints => Ja\nHulpmiddelen => Ja\nCodes => 2\nMolpostLimiet => 3\n\n#### Hint: Hint een\nHint => Kijk onder de tafel met de groene rand.\nOpdracht => De zoektocht\nKosten => 100\nOnthul => Handmatig\n\n## De test\nIntro => >\n  Acht spelers, één test. Wie het minst goed doet, verlaat de avond.\nPot => 2000\n\n### Test\nNaam => De test van de avond\nModus => Live\nPunten => 1\nStraf => 0\nWinst => MeesteGoed\nTroeven => Joker | AntwoordWeg | Overslaan\nTroefPerSpeler => 1\nJokerPunten => 1\nMaximaleTijd => 10m\nOnthul => AanHetEind\nFeedback => Ja\nTerug => Ja\n\n#### Waar stond de eerste enveloppe?\nAntwoorden => Op tafel | Onder de stoel | In de gang\nCorrect => Op tafel\n\n#### Hoeveel kavels lagen er?\nType => Getal\nCorrect => 5\n\n#### Welk team vond de sleutel?\nAntwoorden => Team Noord | Team Zuid | Geen van beide\nCorrect => Team Noord\n\n### Executie\nWeergave => Projector\nTiming => Handmatig\nAfvallers => 1\nMolregel => Ja\nVolgorde => Ranglijst\nOnthulMol => AanHetEind\nBron => Test\n\n### Spelleider\nPotDoel => 5000\nPotStap => 100\nGeluid => Ja\nNoodknop => Bevestigen\n",
    "bestanden": {}
  },
  {
    "id": "leeg",
    "naam": "Startpakket",
    "versie": 1,
    "bijgewerkt": "2026-12-08",
    "beschrijving": "Een leeg startpakket met vier spelers, een mol en één opdracht.\nVul zelf de namen, het verhaal en de tools aan.",
    "duur": 600000,
    "licentie": "CC BY-SA 4.0",
    "tags": [
      "start",
      "leeg",
      "maken"
    ],
    "tekst": "// Startpakket: een geldig skelet om zelf te vullen.\n// Vervang de namen, de opdracht en de timer door je eigen avond.\n\n# Pakket\nNaam => Startpakket\nVersie => 1\nBijgewerkt => 2026-12-08\nThema => basis\nBeschrijving => >\n  Een leeg startpakket met vier spelers, een mol en één opdracht.\n  Vul zelf de namen, het verhaal en de tools aan.\nAantalSpelers => 4\nDuur => 10m\n\n# Spelers\n## Speler 1\n## Speler 2\n## Speler 3\n## Speler 4\n\n# Mol\n## Speler 1\n\n# Opdrachten\n## Opdracht 1\nIntro => >\n  Beschrijf hier wat de groep gaat doen.\nPot => 500\n\n### Timer\nDuur => 10m\nAftellen => Ja\nInteractief => Stop\nAlarm => Ja\n\n### Spellen\nKas => groep\nJokers => Ja\n\n#### Joker: eerste joker\nAantal => 1\nWaarde => 1 punt\nVerhandelbaar => Nee\n",
    "bestanden": {}
  }
];
