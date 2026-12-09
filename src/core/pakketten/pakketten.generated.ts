// Dit bestand is gegenereerd door scripts/genereer-pakketten.ts.
// Bewerk de pakketten in examples/pakketten/ en draai:
//   bun run pakketten:genereer
// Niet met de hand aanpassen.

export interface GebundeldPakket {
  id: string;
  /** Varianten met dezelfde groep horen bij elkaar. */
  groep: string;
  taal: "nl" | "en";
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

declare const __PQ_HEEFT_EN__: boolean | undefined;

const PAKKETTEN_NL: readonly GebundeldPakket[] = [
  {
    "id": "demo",
    "groep": "demo",
    "taal": "nl",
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
    "tekst": "// Demo-avond: De Verdwenen Burgemeester.\n// Dit pakket brengt code, een thema en een beeld mee.\n// De code in code/main.js wordt pas na de vertrouwensvraag geladen.\n\n# Pakket\nNaam => De Verdwenen Burgemeester\nTaal => nl\nGroep => demo\nVersie => 1\nBijgewerkt => 2026-12-08\nThema => widm\nSpelleider => Tiamo\nBeschrijving => >\n  Een korte demo-avond voor vier spelers. De burgemeester is verdwenen\n  en zijn gemeentehuis bewaart de laatste code.\nAantalSpelers => 4\nDuur => 75m\n\n# Spelers\n## Tiamo\nKleur => groen\n## Noor\nKleur => blauw\n## Bram\nKleur => geel\n## Jada\nKleur => rood\n\n# Mol\n## Noor\n\n# Opdrachten\n## Het gemeentehuis\nIntro => >\n  De burgemeester is verdwenen. Jullie hebben twintig minuten\n  om zijn laatste code te vinden.\nPot => 500\n\n### Timer\nDuur => 20m\nAftellen => Ja\nInteractief => Stop\nAlarm => Ja\nWaarschuwing => 2m\n\n### Code\nVolgorde => hek | kluis\nMastercode => 0000\n\n#### hek\nTekst => Voer de code van het hek in.\nCode => 4711\nPogingen => 3\nHint => Tel de jaartallen op de poster bij elkaar op.\n\n#### kluis\nTekst => De kluis vraagt om vier cijfers.\nCode => 1932\nPogingen => 2\n\n### Schermen\nVolgorde => plattegrond | goed | fout\nAutomatisch => Nee\n\n#### plattegrond\nSoort => Beeld\nBeeld => beelden/plattegrond.svg\nAlt => De plattegrond van het gemeentehuis\nTijdZichtbaar => 15s\n\n#### goed\nKleur => #1f5c40\nBoodschap => Het hek zwaait open.\nTijdZichtbaar => 4s\n\n#### fout\nKleur => #8c2f1f\nBoodschap => De code is niet juist. Probeer opnieuw.\n\n### Spelleider\nPotDoel => 5000\nPotStap => 100\nGeluid => Ja\nNoodknop => Bevestigen\n\n### Spellen\nKas => groep\nPotDoel => 5000\nJokers => Ja\nVrijstellingen => Groen | Zwart\nKoffers => Ja\nBommen => Ja\nPenningmeester => Noor\n\n#### Joker: burgemeestersjoker\nAantal => 1\nWaarde => 1 punt\nVerhandelbaar => Ja\n\n#### Koffer: koffer 3\nBedrag => 500\nOpen => Nee\n\n#### Bom: de kluisbom\nTijd => 60s\nGeld => 250\nZichtbaar => Ja\n\n## De Test\nIntro => >\n  Iedereen beantwoordt dezelfde vragen. Wie het minst goed doet,\n  moet naar huis.\nPot => 1000\n\n### Test\nNaam => De test van de burgemeester\nModus => Live\nPunten => 1\nStraf => 0\nWinst => MeesteGoed\nTroeven => Joker | AntwoordWeg | Overslaan\nTroefPerSpeler => 1\nJokerPunten => 1\nMaximaleTijd => 10m\nOnthul => AanHetEind\nFeedback => Ja\nTerug => Ja\n\n#### Wie verliet als eerste de kamer?\nAntwoorden => Tiamo | Noor | Bram | Jada\nCorrect => Noor\n\n#### Hoeveel sleutels hingen er aan het bord?\nType => Getal\nCorrect => 3\n\n#### Wat deed de mol tijdens de opdracht?\nAntwoorden => Niets | Saboteerde de klok | Hielp mee\nCorrect => Saboteerde de klok\nUitleg => De mol draaide de klok terug.\n\n### Executie\nWeergave => Projector\nTiming => Handmatig\nAfvallers => 1\nMolregel => Ja\nVolgorde => Ranglijst\nOnthulMol => AanHetEind\nBron => Test\n\n### Hallo-hulpmiddel\nTekst => Hallo vanaf de pakketcode.\n",
    "code": "// Gewoon script, geen ES-module. De runtime voert dit uit met new Function.\napp.css(`\n  .hallo-tool {\n    padding: 1.5rem;\n    border: 1px solid var(--kleur-rand, #4a4a4a);\n    border-radius: 0.75rem;\n    background: var(--kleur-paneel, #181818);\n  }\n`);\n\napp.addTool({\n  id: \"hallo-tool\",\n  naam: \"Hallo-hulpmiddel\",\n  meta: {\n    blurb: \"Een eigen tool uit pakketcode.\",\n    familie: \"demo\",\n    rollen: [\"spelleider\", \"speler\", \"scherm\"],\n    tags: [\"demo\", \"code\"],\n  },\n  schema: {\n    sleutels: {\n      Tekst: { type: \"tekst\", label: \"Tekst\" },\n    },\n    records: {},\n  },\n  start(ctx) {\n    ctx.root.textContent = String(ctx.waarden.Tekst ?? \"Geen tekst meegegeven.\");\n    ctx.root.classList.add(\"hallo-tool\");\n  },\n  stop() {},\n  state() {\n    return { klaar: true };\n  },\n  summary() {\n    return \"Hallo-hulpmiddel uit code\";\n  },\n  commands: {\n    begroet(arg) {\n      console.info(\"[hallo-tool]\", arg ?? \"hallo\");\n    },\n  },\n});\n",
    "bestanden": {
      "beelden/plattegrond.svg": "PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4MDAgNTAwIiByb2xlPSJpbWciIGFyaWEtbGFiZWxsZWRieT0idGl0ZWwiPgogIDx0aXRsZSBpZD0idGl0ZWwiPlBsYXR0ZWdyb25kIHZhbiBoZXQgZ2VtZWVudGVodWlzPC90aXRsZT4KICA8cmVjdCB3aWR0aD0iODAwIiBoZWlnaHQ9IjUwMCIgZmlsbD0iI2ZmZmZmZiIvPgogIDxnIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzExMTExMSIgc3Ryb2tlLXdpZHRoPSIxMCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+CiAgICA8cmVjdCB4PSI0MCIgeT0iNDAiIHdpZHRoPSI3MjAiIGhlaWdodD0iNDIwIi8+CiAgICA8cGF0aCBkPSJNIDMwMCA0MCBMIDMwMCAyMjAgTCA1MjAgMjIwIEwgNTIwIDQwIi8+CiAgICA8cGF0aCBkPSJNIDMwMCAzNDAgTCAzMDAgNDYwIi8+CiAgICA8cGF0aCBkPSJNIDU2MCAyMjAgTCA1NjAgNDYwIi8+CiAgPC9nPgogIDxnIGZpbGw9IiMxMTExMTEiIGZvbnQtZmFtaWx5PSJHZW9yZ2lhLCBzZXJpZiIgZm9udC1zaXplPSIyNiI+CiAgICA8dGV4dCB4PSI5MCIgeT0iMTIwIj5IYWw8L3RleHQ+CiAgICA8dGV4dCB4PSIzNDAiIHk9IjEyMCI+UmFhZHN6YWFsPC90ZXh0PgogICAgPHRleHQgeD0iNTgwIiB5PSIxMjAiPkJ1cmVhdTwvdGV4dD4KICAgIDx0ZXh0IHg9IjkwIiB5PSIzMzAiPkFyY2hpZWY8L3RleHQ+CiAgICA8dGV4dCB4PSIzNDAiIHk9IjM5MCI+S2x1aXM8L3RleHQ+CiAgICA8dGV4dCB4PSI2MDAiIHk9IjM5MCI+SGVrPC90ZXh0PgogIDwvZz4KICA8ZyBmaWxsPSJub25lIiBzdHJva2U9IiMxMTExMTEiIHN0cm9rZS13aWR0aD0iNiI+CiAgICA8cGF0aCBkPSJNIDEyMCA0MTAgTCAyNDAgNDEwIi8+CiAgICA8cGF0aCBkPSJNIDEyMCA0MzAgTCAyMDAgNDMwIi8+CiAgICA8Y2lyY2xlIGN4PSI3MDAiIGN5PSIzMDAiIHI9IjI2Ii8+CiAgICA8cGF0aCBkPSJNIDY3NCAzMDAgTCA3MjYgMzAwIi8+CiAgPC9nPgo8L3N2Zz4K",
      "thema/thema.txt": "IyBUaGVtYQpOYWFtID0+IEJ1cmdlbWVlc3RlcgpWZXJzaWUgPT4gMQphY2h0ZXJncm9uZCA9PiAjZjdmNGVkCnBhbmVlbCA9PiAjZmZmZmZmCnBhbmVlbC0yID0+ICNlZmU5ZGMKdGVrc3QgPT4gIzFiMWIxYgp0ZWtzdC16d2FrID0+ICM1NTUyNGMKbGlqbiA9PiAjY2ZjN2I4CmFjY2VudCA9PiAjMTQ1MzJkCmFjY2VudC10ZWtzdCA9PiAjZmZmZmZmCmZvbnQta29wID0+IEdlb3JnaWEsIHNlcmlmCmZvbnQtYm9keSA9PiBHZW9yZ2lhLCBzZXJpZgpyYWRpdXMgPT4gMC41cmVtCnJhZGl1cy1rbGVpbiA9PiAwLjI1cmVtCnJhZGl1cy1ncm9vdCA9PiAwLjc1cmVtCnNjaGFkdXcgPT4ga2xlaW4K",
      "LEESMIJ.txt": "RGUgVmVyZHdlbmVuIEJ1cmdlbWVlc3Rlcgo9PT09PT09PT09PT09PT09PT09PT09PQoKRGl0IGlzIGRlIGRlbW8tYXZvbmQgdmFuIFBRIFdJRE0uIEplIHNwZWVsdCBoZW0gbWV0IHZpZXIgc3BlbGVycyBpbgpvbmdldmVlciA3NSBtaW51dGVuLgoKV2F0IHppdCBlcmluPwotIEVlbiB0aW1lciB2YW4gdHdpbnRpZyBtaW51dGVuLgotIFR3ZWUgY29kZXNsb3RlbjogaGV0IGhlayBlbiBkZSBrbHVpcy4KLSBEcmllIHNjaGVybWVuLCB3YWFyb25kZXIgZWVuIHBsYXR0ZWdyb25kIGFscyBiZWVsZC4KLSBFZW4gdGVzdCBtZXQgZHJpZSB2cmFnZW4gZW4gZGFhcm5hIGRlIGV4ZWN1dGllLgotIERlIHNwZWxsZWlkZXIgbWV0IGRlIHBvdCBlbiBoZXQgZ2VsdWlkc2JvcmQuCi0gRWVuIGVpZ2VuIHRvb2wgdWl0IGNvZGUvbWFpbi5qcy4KCk92ZXIgZGUgY29kZQpEZSBtYXAgY29kZS8gYmV2YXQgZWVuIGdld29vbiBzY3JpcHQuIERlIGFwcCB2b2VydCBkYXQgcGFzIHVpdCBhbHMgamUKb3AgIkxhYWQgcGFra2V0IiBrbGlrdCBiaWogZGUgdnJhYWcgb2YgamUgaGV0IHBha2tldCB2ZXJ0cm91d3QuIFR3aWpmZWwKamU/IEtpZXMgZGFuIEFubnVsZWVyLiBIZXQgcGFra2V0IHdlcmt0IGRhbiBuaWV0LCBtYWFyIGVyIGdlYmV1cnQgb29rCm5pZXRzLgoKT3ZlciBoZXQgdGhlbWEKRGUgbWFwIHRoZW1hLyBiZXZhdCBlZW4gdm9vcnN0ZWwgdm9vciBkZSBrbGV1cmVuLiBIZXQgdGhlbWEgd29yZHQgbm9vaXQKdmFuemVsZiBhY3RpZWYuIEplIGtpZXN0IGhldCBpbiBkZSBwYWtrZXR3ZWVyZ2F2ZSBvZiBiaWogZGUgc3RhcnQgdmFuIGRlCnNlc3NpZS4KCk92ZXIgaGV0IGJlZWxkCmJlZWxkZW4vcGxhdHRlZ3JvbmQuc3ZnIGhvb3J0IGJpaiBkZSBzY8OobmUgInBsYXR0ZWdyb25kIi4gRGUgYXBwIGJld2FhcnQKaGV0IGJlZWxkIG9wIGRpdCBhcHBhcmFhdCwgem9kYXQgaGV0IG9vayB6b25kZXIgaW50ZXJuZXQgd2Vya3QuCgpBbGxlcyBnZWJldXJ0IGxva2FhbC4gRXIgd29yZHQgbmlldHMgbmFhciBlZW4gc2VydmVyIGdlw7xwbG9hZC4KCkxpY2VudGllOiBDQyBCWS1TQSA0LjAuCg=="
    }
  },
  {
    "id": "klassiek",
    "groep": "klassiek",
    "taal": "nl",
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
    "tekst": "// De Klassieke Molavond: een complete avond voor acht spelers.\n// Alle namen, verhalen en opdrachten zijn origineel.\n\n# Pakket\nNaam => De Klassieke Molavond\nTaal => nl\nGroep => klassiek\nVersie => 1\nBijgewerkt => 2026-12-08\nThema => widm\nSpelleider => De organisator\nBeschrijving => >\n  Een complete avond voor acht spelers met drie opdrachten, een test\n  en een executie. Zonder merkmateriaal van een bestaand programma.\nAantalSpelers => 8\nDuur => 2u30m\n\n# Spelers\n## Anouk\nKleur => groen\n## Bas\nKleur => blauw\n## Cato\nKleur => geel\n## Daan\nKleur => rood\n## Evi\nKleur => paars\n## Finn\nKleur => oranje\n## Gijs\nKleur => turquoise\n## Hana\nKleur => wit\n\n# Mol\n## Evi\n\n# Opdrachten\n## De veiling\nIntro => >\n  Op tafel liggen vijf enveloppen. Elk team kiest één kavel en\n  verdedigt zijn bod. Alleen het juiste kavel levert geld op.\nPot => 800\n\n### Timer\nDuur => 15m\nAftellen => Ja\nInteractief => Stop\nAlarm => Ja\n\n### Code\nVolgorde => kavel | kluis\n\n#### kavel\nTekst => Welk kavel is het juiste?\nCode => 3\nType => Getal\nPogingen => 2\nHint => Tel de stoelen in de kamer.\n\n#### kluis\nTekst => De kluis vraagt om de naam van de veilingmeester.\nCode => Anouk\nPogingen => 3\n\n### Schermen\nVolgorde => bod | uitslag\nAutomatisch => Nee\n\n#### bod\nKleur => #2b2b2b\nBoodschap => Breng je bod uit.\nTijdZichtbaar => 8s\n\n#### uitslag\nKleur => #14532d\nBoodschap => Het juiste kavel is verkocht.\nTijdZichtbaar => 5s\n\n### Spellen\nKas => team\nJokers => Ja\nVrijstellingen => Groen | Groep\nVeiling => Ja\nKoffers => Ja\nJury => Afgevallen\n\n#### Joker: veilingjoker\nAantal => 1\nWaarde => 1 punt\nVerhandelbaar => Ja\n\n#### Veiling: kavel 1\nKavel => Joker\nStartbod => 100\nStap => 50\nGesloten => Nee\n\n#### Koffer: koffer 2\nBedrag => 1000\nOpen => Nee\n\n## De zoektocht\nIntro => >\n  Verdeel de groep in twee teams. Elk team krijgt een portofoon en\n  zoekt zijn helft van de sleutel.\nPot => 1200\n\n### Timer\nDuur => 25m\nAftellen => Ja\nInteractief => Stop\nAlarm => Ja\nWaarschuwing => 3m\n\n### Portofoon\nKanaal => zoektocht-avond\nAnoniem => Ja\nMaximaleBerichten => 40\nGeschiedenis => 10\nModeratie => Ja\nSnelheid => 12\n\n### Mol\nRolcheck => Ja\nMolpost => Ja\nHints => Ja\nHulpmiddelen => Ja\nCodes => 2\nMolpostLimiet => 3\n\n#### Hint: Hint een\nHint => Kijk onder de tafel met de groene rand.\nOpdracht => De zoektocht\nKosten => 100\nOnthul => Handmatig\n\n## De test\nIntro => >\n  Acht spelers, één test. Wie het minst goed doet, verlaat de avond.\nPot => 2000\n\n### Test\nNaam => De test van de avond\nModus => Live\nPunten => 1\nStraf => 0\nWinst => MeesteGoed\nTroeven => Joker | AntwoordWeg | Overslaan\nTroefPerSpeler => 1\nJokerPunten => 1\nMaximaleTijd => 10m\nOnthul => AanHetEind\nFeedback => Ja\nTerug => Ja\n\n#### Waar stond de eerste enveloppe?\nAntwoorden => Op tafel | Onder de stoel | In de gang\nCorrect => Op tafel\n\n#### Hoeveel kavels lagen er?\nType => Getal\nCorrect => 5\n\n#### Welk team vond de sleutel?\nAntwoorden => Team Noord | Team Zuid | Geen van beide\nCorrect => Team Noord\n\n### Executie\nWeergave => Projector\nTiming => Handmatig\nAfvallers => 1\nMolregel => Ja\nVolgorde => Ranglijst\nOnthulMol => AanHetEind\nBron => Test\n\n### Spelleider\nPotDoel => 5000\nPotStap => 100\nGeluid => Ja\nNoodknop => Bevestigen\n",
    "bestanden": {}
  },
  {
    "id": "leeg",
    "groep": "leeg",
    "taal": "nl",
    "naam": "Startpakket",
    "versie": 1,
    "bijgewerkt": "2026-12-08",
    "beschrijving": "Een leeg startpakket met vier spelers, een mol en één opdracht.\nVul zelf de namen, het verhaal en de hulpmiddelen aan.",
    "duur": 600000,
    "licentie": "CC BY-SA 4.0",
    "tags": [
      "start",
      "leeg",
      "maken"
    ],
    "tekst": "// Startpakket: een geldig skelet om zelf te vullen.\n// Vervang de namen, de opdracht en de timer door je eigen avond.\n\n# Pakket\nNaam => Startpakket\nTaal => nl\nGroep => leeg\nVersie => 1\nBijgewerkt => 2026-12-08\nThema => basis\nBeschrijving => >\n  Een leeg startpakket met vier spelers, een mol en één opdracht.\n  Vul zelf de namen, het verhaal en de hulpmiddelen aan.\nAantalSpelers => 4\nDuur => 10m\n\n# Spelers\n## Speler 1\n## Speler 2\n## Speler 3\n## Speler 4\n\n# Mol\n## Speler 1\n\n# Opdrachten\n## Opdracht 1\nIntro => >\n  Beschrijf hier wat de groep gaat doen.\nPot => 500\n\n### Timer\nDuur => 10m\nAftellen => Ja\nInteractief => Stop\nAlarm => Ja\n\n### Spellen\nKas => groep\nJokers => Ja\n\n#### Joker: eerste joker\nAantal => 1\nWaarde => 1 punt\nVerhandelbaar => Nee\n",
    "bestanden": {}
  }
];

const PAKKETTEN_EN: readonly GebundeldPakket[] = [
  {
    "id": "demo-en",
    "groep": "demo",
    "taal": "en",
    "naam": "The Missing Mayor",
    "versie": 1,
    "bijgewerkt": "2026-12-08",
    "beschrijving": "A short demo evening for four players. The mayor has disappeared\nand his town hall keeps the last code.",
    "duur": 4500000,
    "licentie": "CC BY-SA 4.0",
    "tags": [
      "demo",
      "short",
      "code",
      "image"
    ],
    "tekst": "// Demo evening: The Missing Mayor.\n// This package brings code, a theme and an image.\n// The code in code/main.js loads only after the trust question.\n\n# Pakket\nNaam => The Missing Mayor\nTaal => en\nGroep => demo\nVersie => 1\nBijgewerkt => 2026-12-08\nThema => widm\nSpelleider => Tiamo\nBeschrijving => >\n  A short demo evening for four players. The mayor has disappeared\n  and his town hall keeps the last code.\nAantalSpelers => 4\nDuur => 75m\n\n# Spelers\n## Tiamo\nKleur => groen\n## Noor\nKleur => blauw\n## Bram\nKleur => geel\n## Jada\nKleur => rood\n\n# Mol\n## Noor\n\n# Opdrachten\n## The town hall\nIntro => >\n  The mayor has disappeared. You have twenty minutes\n  to find his last code.\nPot => 500\n\n### Timer\nDuur => 20m\nAftellen => Ja\nInteractief => Stop\nAlarm => Ja\nWaarschuwing => 2m\n\n### Code\nVolgorde => hek | kluis\nMastercode => 0000\n\n#### hek\nTekst => Enter the code of the gate.\nCode => 4711\nPogingen => 3\nHint => Add the years on the poster together.\n\n#### kluis\nTekst => The vault asks for four digits.\nCode => 1932\nPogingen => 2\n\n### Schermen\nVolgorde => plattegrond | goed | fout\nAutomatisch => Nee\n\n#### plattegrond\nSoort => Beeld\nBeeld => beelden/plattegrond.svg\nAlt => The floor plan of the town hall\nTijdZichtbaar => 15s\n\n#### goed\nKleur => #1f5c40\nBoodschap => The gate swings open.\nTijdZichtbaar => 4s\n\n#### fout\nKleur => #8c2f1f\nBoodschap => That code is wrong. Try again.\n\n### Spelleider\nPotDoel => 5000\nPotStap => 100\nGeluid => Ja\nNoodknop => Bevestigen\n\n### Spellen\nKas => groep\nPotDoel => 5000\nJokers => Ja\nVrijstellingen => Groen | Zwart\nKoffers => Ja\nBommen => Ja\nPenningmeester => Noor\n\n#### Joker: mayor's joker\nAantal => 1\nWaarde => 1 point\nVerhandelbaar => Ja\n\n#### Koffer: briefcase 3\nBedrag => 500\nOpen => Nee\n\n#### Bom: the vault bomb\nTijd => 60s\nGeld => 250\nZichtbaar => Ja\n\n## The quiz\nIntro => >\n  Everyone answers the same questions. The player with the lowest score\n  has to go home.\nPot => 1000\n\n### Test\nNaam => The mayor's quiz\nModus => Live\nPunten => 1\nStraf => 0\nWinst => MeesteGoed\nTroeven => Joker | AntwoordWeg | Overslaan\nTroefPerSpeler => 1\nJokerPunten => 1\nMaximaleTijd => 10m\nOnthul => AanHetEind\nFeedback => Ja\nTerug => Ja\n\n#### Who left the room first?\nAntwoorden => Tiamo | Noor | Bram | Jada\nCorrect => Noor\n\n#### How many keys hung on the board?\nType => Getal\nCorrect => 3\n\n#### What did the mole do during the challenge?\nAntwoorden => Nothing | Sabotaged the clock | Helped out\nCorrect => Sabotaged the clock\nUitleg => The mole turned the clock back.\n\n### Executie\nWeergave => Projector\nTiming => Handmatig\nAfvallers => 1\nMolregel => Ja\nVolgorde => Ranglijst\nOnthulMol => AanHetEind\nBron => Test\n\n### Hello helper\nTekst => Hello from the package code.\n",
    "code": "// Plain script, not an ES module. The runtime runs it with new Function.\napp.css(`\n  .hallo-tool {\n    padding: 1.5rem;\n    border: 1px solid var(--kleur-rand, #4a4a4a);\n    border-radius: 0.75rem;\n    background: var(--kleur-paneel, #181818);\n  }\n`);\n\napp.addTool({\n  id: \"hallo-tool\",\n  naam: \"Hello helper\",\n  meta: {\n    blurb: \"A custom tool from package code.\",\n    familie: \"demo\",\n    rollen: [\"spelleider\", \"speler\", \"scherm\"],\n    tags: [\"demo\", \"code\"],\n  },\n  schema: {\n    sleutels: {\n      Tekst: { type: \"tekst\", label: \"Text\" },\n    },\n    records: {},\n  },\n  start(ctx) {\n    ctx.root.textContent = String(ctx.waarden.Tekst ?? \"No text provided.\");\n    ctx.root.classList.add(\"hallo-tool\");\n  },\n  stop() {},\n  state() {\n    return { klaar: true };\n  },\n  summary() {\n    return \"Hello helper from code\";\n  },\n  commands: {\n    begroet(arg) {\n      console.info(\"[hallo-tool]\", arg ?? \"hello\");\n    },\n  },\n});\n",
    "bestanden": {
      "beelden/plattegrond.svg": "PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4MDAgNTAwIiByb2xlPSJpbWciIGFyaWEtbGFiZWxsZWRieT0idGl0ZWwiPgogIDx0aXRsZSBpZD0idGl0ZWwiPlBsYXR0ZWdyb25kIHZhbiBoZXQgZ2VtZWVudGVodWlzPC90aXRsZT4KICA8cmVjdCB3aWR0aD0iODAwIiBoZWlnaHQ9IjUwMCIgZmlsbD0iI2ZmZmZmZiIvPgogIDxnIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzExMTExMSIgc3Ryb2tlLXdpZHRoPSIxMCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+CiAgICA8cmVjdCB4PSI0MCIgeT0iNDAiIHdpZHRoPSI3MjAiIGhlaWdodD0iNDIwIi8+CiAgICA8cGF0aCBkPSJNIDMwMCA0MCBMIDMwMCAyMjAgTCA1MjAgMjIwIEwgNTIwIDQwIi8+CiAgICA8cGF0aCBkPSJNIDMwMCAzNDAgTCAzMDAgNDYwIi8+CiAgICA8cGF0aCBkPSJNIDU2MCAyMjAgTCA1NjAgNDYwIi8+CiAgPC9nPgogIDxnIGZpbGw9IiMxMTExMTEiIGZvbnQtZmFtaWx5PSJHZW9yZ2lhLCBzZXJpZiIgZm9udC1zaXplPSIyNiI+CiAgICA8dGV4dCB4PSI5MCIgeT0iMTIwIj5IYWw8L3RleHQ+CiAgICA8dGV4dCB4PSIzNDAiIHk9IjEyMCI+UmFhZHN6YWFsPC90ZXh0PgogICAgPHRleHQgeD0iNTgwIiB5PSIxMjAiPkJ1cmVhdTwvdGV4dD4KICAgIDx0ZXh0IHg9IjkwIiB5PSIzMzAiPkFyY2hpZWY8L3RleHQ+CiAgICA8dGV4dCB4PSIzNDAiIHk9IjM5MCI+S2x1aXM8L3RleHQ+CiAgICA8dGV4dCB4PSI2MDAiIHk9IjM5MCI+SGVrPC90ZXh0PgogIDwvZz4KICA8ZyBmaWxsPSJub25lIiBzdHJva2U9IiMxMTExMTEiIHN0cm9rZS13aWR0aD0iNiI+CiAgICA8cGF0aCBkPSJNIDEyMCA0MTAgTCAyNDAgNDEwIi8+CiAgICA8cGF0aCBkPSJNIDEyMCA0MzAgTCAyMDAgNDMwIi8+CiAgICA8Y2lyY2xlIGN4PSI3MDAiIGN5PSIzMDAiIHI9IjI2Ii8+CiAgICA8cGF0aCBkPSJNIDY3NCAzMDAgTCA3MjYgMzAwIi8+CiAgPC9nPgo8L3N2Zz4K",
      "thema/thema.txt": "IyBUaGVtYQpOYWFtID0+IEJ1cmdlbWVlc3RlcgpWZXJzaWUgPT4gMQphY2h0ZXJncm9uZCA9PiAjZjdmNGVkCnBhbmVlbCA9PiAjZmZmZmZmCnBhbmVlbC0yID0+ICNlZmU5ZGMKdGVrc3QgPT4gIzFiMWIxYgp0ZWtzdC16d2FrID0+ICM1NTUyNGMKbGlqbiA9PiAjY2ZjN2I4CmFjY2VudCA9PiAjMTQ1MzJkCmFjY2VudC10ZWtzdCA9PiAjZmZmZmZmCmZvbnQta29wID0+IEdlb3JnaWEsIHNlcmlmCmZvbnQtYm9keSA9PiBHZW9yZ2lhLCBzZXJpZgpyYWRpdXMgPT4gMC41cmVtCnJhZGl1cy1rbGVpbiA9PiAwLjI1cmVtCnJhZGl1cy1ncm9vdCA9PiAwLjc1cmVtCnNjaGFkdXcgPT4ga2xlaW4K",
      "LEESMIJ.txt": "VGhlIE1pc3NpbmcgTWF5b3IKPT09PT09PT09PT09PT09PT0KClRoaXMgaXMgdGhlIGRlbW8gZXZlbmluZyBvZiBQUSBXSURNLiBZb3UgcGxheSBpdCB3aXRoIGZvdXIgcGxheWVycyBpbgphYm91dCA3NSBtaW51dGVzLgoKV2hhdCBpcyBpbnNpZGU/Ci0gQSB0aW1lciBvZiB0d2VudHkgbWludXRlcy4KLSBUd28gY29kZSBsb2NrczogdGhlIGdhdGUgYW5kIHRoZSB2YXVsdC4KLSBUaHJlZSBzY3JlZW5zLCBpbmNsdWRpbmcgYSBmbG9vciBwbGFuIGFzIGFuIGltYWdlLgotIEEgcXVpeiB3aXRoIHRocmVlIHF1ZXN0aW9ucyBhbmQgdGhlbiB0aGUgZXhlY3V0aW9uLgotIFRoZSBob3N0IHdpdGggdGhlIHBvdCBhbmQgdGhlIHNvdW5kYm9hcmQuCi0gQSBjdXN0b20gdG9vbCBmcm9tIGNvZGUvbWFpbi5qcy4KCkFib3V0IHRoZSBjb2RlClRoZSBjb2RlLyBmb2xkZXIgY29udGFpbnMgYSBwbGFpbiBzY3JpcHQuIFRoZSBhcHAgcnVucyBpdCBvbmx5IGFmdGVyIHlvdQpjbGljayAiTG9hZCBwYWNrYWdlIiBhdCB0aGUgcXVlc3Rpb24gd2hldGhlciB5b3UgdHJ1c3QgdGhlIHBhY2thZ2UuIEluCmRvdWJ0PyBDaG9vc2UgQ2FuY2VsLiBUaGUgcGFja2FnZSB0aGVuIGRvZXMgbm90IHdvcmssIGJ1dCBub3RoaW5nCmhhcHBlbnMgZWl0aGVyLgoKQWJvdXQgdGhlIHRoZW1lClRoZSB0aGVtZS8gZm9sZGVyIGNvbnRhaW5zIGEgcHJvcG9zYWwgZm9yIHRoZSBjb2xvdXJzLiBUaGUgdGhlbWUgbmV2ZXIKYmVjb21lcyBhY3RpdmUgYnkgaXRzZWxmLiBZb3UgY2hvb3NlIGl0IGluIHRoZSBwYWNrYWdlIHZpZXcgb3IgYXQgdGhlCnN0YXJ0IG9mIHRoZSBzZXNzaW9uLgoKQWJvdXQgdGhlIGltYWdlCmJlZWxkZW4vcGxhdHRlZ3JvbmQuc3ZnIGJlbG9uZ3MgdG8gdGhlIHNjZW5lICJwbGF0dGVncm9uZCIuIFRoZSBhcHAga2VlcHMKdGhlIGltYWdlIG9uIHRoaXMgZGV2aWNlLCBzbyBpdCBhbHNvIHdvcmtzIHdpdGhvdXQgaW50ZXJuZXQuCgpFdmVyeXRoaW5nIGhhcHBlbnMgbG9jYWxseS4gTm90aGluZyBpcyB1cGxvYWRlZCB0byBhIHNlcnZlci4KCkxpY2VuY2U6IENDIEJZLVNBIDQuMC4K"
    }
  },
  {
    "id": "klassiek-en",
    "groep": "klassiek",
    "taal": "en",
    "naam": "The Classic Mole Evening",
    "versie": 1,
    "bijgewerkt": "2026-12-08",
    "beschrijving": "A complete evening for eight players with three challenges, a quiz\nand an execution. Without brand material from an existing programme.",
    "duur": 9000000,
    "licentie": "CC BY-SA 4.0",
    "tags": [
      "classic",
      "complete",
      "eight-players"
    ],
    "tekst": "// The Classic Mole Evening: a complete evening for eight players.\n// All names, stories and challenges are original.\n\n# Pakket\nNaam => The Classic Mole Evening\nTaal => en\nGroep => klassiek\nVersie => 1\nBijgewerkt => 2026-12-08\nThema => widm\nSpelleider => The organiser\nBeschrijving => >\n  A complete evening for eight players with three challenges, a quiz\n  and an execution. Without brand material from an existing programme.\nAantalSpelers => 8\nDuur => 2u30m\n\n# Spelers\n## Anouk\nKleur => groen\n## Bas\nKleur => blauw\n## Cato\nKleur => geel\n## Daan\nKleur => rood\n## Evi\nKleur => paars\n## Finn\nKleur => oranje\n## Gijs\nKleur => turquoise\n## Hana\nKleur => wit\n\n# Mol\n## Evi\n\n# Opdrachten\n## The auction\nIntro => >\n  Five envelopes lie on the table. Each team chooses one lot and\n  defends its bid. Only the right lot earns money.\nPot => 800\n\n### Timer\nDuur => 15m\nAftellen => Ja\nInteractief => Stop\nAlarm => Ja\n\n### Code\nVolgorde => kavel | kluis\n\n#### kavel\nTekst => Which lot is the right one?\nCode => 3\nType => Getal\nPogingen => 2\nHint => Count the chairs in the room.\n\n#### kluis\nTekst => The safe asks for the name of the auctioneer.\nCode => Anouk\nPogingen => 3\n\n### Schermen\nVolgorde => bod | uitslag\nAutomatisch => Nee\n\n#### bod\nKleur => #2b2b2b\nBoodschap => Place your bid.\nTijdZichtbaar => 8s\n\n#### uitslag\nKleur => #14532d\nBoodschap => The right lot has been sold.\nTijdZichtbaar => 5s\n\n### Spellen\nKas => team\nJokers => Ja\nVrijstellingen => Groen | Groep\nVeiling => Ja\nKoffers => Ja\nJury => Afgevallen\n\n#### Joker: auction joker\nAantal => 1\nWaarde => 1 point\nVerhandelbaar => Ja\n\n#### Veiling: lot 1\nKavel => Joker\nStartbod => 100\nStap => 50\nGesloten => Nee\n\n#### Koffer: case 2\nBedrag => 1000\nOpen => Nee\n\n## The search\nIntro => >\n  Split the group into two teams. Each team gets a radio and\n  searches for its half of the key.\nPot => 1200\n\n### Timer\nDuur => 25m\nAftellen => Ja\nInteractief => Stop\nAlarm => Ja\nWaarschuwing => 3m\n\n### Portofoon\nKanaal => search-evening\nAnoniem => Ja\nMaximaleBerichten => 40\nGeschiedenis => 10\nModeratie => Ja\nSnelheid => 12\n\n### Mol\nRolcheck => Ja\nMolpost => Ja\nHints => Ja\nHulpmiddelen => Ja\nCodes => 2\nMolpostLimiet => 3\n\n#### Hint: Hint one\nHint => Look under the table with the green edge.\nOpdracht => The search\nKosten => 100\nOnthul => Handmatig\n\n## The quiz\nIntro => >\n  Eight players, one quiz. Whoever does worst leaves the evening.\nPot => 2000\n\n### Test\nNaam => The evening quiz\nModus => Live\nPunten => 1\nStraf => 0\nWinst => MeesteGoed\nTroeven => Joker | AntwoordWeg | Overslaan\nTroefPerSpeler => 1\nJokerPunten => 1\nMaximaleTijd => 10m\nOnthul => AanHetEind\nFeedback => Ja\nTerug => Ja\n\n#### Where was the first envelope?\nAntwoorden => On the table | Under the chair | In the hallway\nCorrect => On the table\n\n#### How many lots were there?\nType => Getal\nCorrect => 5\n\n#### Which team found the key?\nAntwoorden => Team North | Team South | Neither\nCorrect => Team North\n\n### Executie\nWeergave => Projector\nTiming => Handmatig\nAfvallers => 1\nMolregel => Ja\nVolgorde => Ranglijst\nOnthulMol => AanHetEind\nBron => Test\n\n### Spelleider\nPotDoel => 5000\nPotStap => 100\nGeluid => Ja\nNoodknop => Bevestigen\n",
    "bestanden": {}
  },
  {
    "id": "leeg-en",
    "groep": "leeg",
    "taal": "en",
    "naam": "Starter Package",
    "versie": 1,
    "bijgewerkt": "2026-12-08",
    "beschrijving": "An empty starter package with four players, one mole and one challenge.\nFill in the names, the story and the tools yourself.",
    "duur": 600000,
    "licentie": "CC BY-SA 4.0",
    "tags": [
      "start",
      "empty",
      "create"
    ],
    "tekst": "// Starter package: a valid skeleton to fill in yourself.\n// Replace the names, the challenge and the timer with your own evening.\n\n# Pakket\nNaam => Starter Package\nTaal => en\nGroep => leeg\nVersie => 1\nBijgewerkt => 2026-12-08\nThema => basis\nBeschrijving => >\n  An empty starter package with four players, one mole and one challenge.\n  Fill in the names, the story and the tools yourself.\nAantalSpelers => 4\nDuur => 10m\n\n# Spelers\n## Speler 1\n## Speler 2\n## Speler 3\n## Speler 4\n\n# Mol\n## Speler 1\n\n# Opdrachten\n## Challenge 1\nIntro => >\n  Describe here what the group will do.\nPot => 500\n\n### Timer\nDuur => 10m\nAftellen => Ja\nInteractief => Stop\nAlarm => Ja\n\n### Spellen\nKas => groep\nJokers => Ja\n\n#### Joker: first joker\nAantal => 1\nWaarde => 1 point\nVerhandelbaar => Nee\n",
    "bestanden": {}
  }
];

export const GEBUNDELDE_PAKKETTEN: readonly GebundeldPakket[] =
  typeof __PQ_HEEFT_EN__ === "undefined" || __PQ_HEEFT_EN__
    ? [...PAKKETTEN_NL, ...PAKKETTEN_EN]
    : PAKKETTEN_NL;
