/**
 * Alle Nederlandse UI-teksten. Dit is tegelijk de sleutelreferentie: een
 * andere taal moet exact deze sleutels hebben (zie `Catalogus`).
 *
 * Placeholders staan tussen accolades, bijvoorbeeld `{naam}`. Een waarde mag
 * ook een meervoudsobject zijn: `{ one, other, ... }`.
 */
export const nl = {
  "algemeen.samenvatting": "Samenvatting",

  "app.skip": "Naar de inhoud",
  "app.home": "{naam} home",
  "app.nav.label": "Hoofdnavigatie",
  "app.nav.hub": "Home",
  "app.nav.editor": "Editor",
  "app.nav.timer": "Timer",
  "app.nav.help": "Hulp",
  "app.nav.settings": "Instellingen",
  "app.footer.version": "{naam} · v0.1",
  "app.footer.help": "Hulp",
  "app.footer.source": "Bron",
  "app.import.later":
    "{bestand}: dit bestandstype kan de app nog niet openen.",
  "app.import.cancelled": "Niets geïmporteerd.",
  "app.import.unknownExtension": "Onbekende extensie, als tekst gelezen. ",
  "app.import.error":
    "{voorvoegsel}\"{naam}\" is gelezen met een fout op regel {regel}: {bericht}",
  "app.import.loaded":
    "{voorvoegsel}\"{naam}\" geladen: {spelers}, {opdrachten}, {tools}{meldingen}.",
  "app.import.meldingen": {
    one: ", {aantal} melding",
    other: ", {aantal} meldingen",
  },
  "app.import.failed": "Het pakket kon niet worden geladen.",
  "app.import.errorTitle": "Import mislukt",
  "app.import.retry": "Opnieuw proberen",
  "app.import.close": "Sluiten",
  "app.delete.confirm": "\"{naam}\" uit deze sessie verwijderen?",
  "app.delete.done": "\"{naam}\" is verwijderd.",
  "app.pakket.nietGevonden.titel": "Pakket niet gevonden",
  "app.pakket.nietGevonden.tekst":
    "Dit pakket is niet in deze sessie geladen. Importeer de .widm of .widm-pakket opnieuw via de hub.",
  "app.help.titel": "Hulp",
  "app.help.tekst":
    "Open een .widm of .widm-pakket via Home. Een pakket met code vraagt eerst om toestemming. In de editor schrijf je je eigen avond.",
  "app.instellingen.titel": "Instellingen",
  "app.instellingen.tekst":
    "Deze pagina is nog niet af. Je editorconcept en geladen pakketten blijven in dit tabblad.",
  "app.spelleider.titel": "Spelleider",
  "app.spelleider.tekst":
    "Het draaiboek is nog niet gebouwd. De timer werkt al.",
  "app.speler.titel": "Speler",
  "app.speler.tekst": "Er is nog geen lobby of spelerspagina.",
  "app.scherm.titel": "Scherm",
  "app.scherm.tekst":
    "Er is nog geen aparte projectieweergave. Open de timer in een eigen venster.",
  "app.rol.titel": "Rolcheck",
  "app.rol.tekst": "Er is nog geen rolcheck.",
  "app.onbekend.titel": "Deze pagina bestaat niet",
  "app.onbekend.tekst":
    "{pad} bestaat niet. Ga terug naar Home.",
  "app.laden": "Laden…",
  "app.laden.fout": "Dit scherm kon niet worden geladen. Herlaad de pagina.",

  "route.hub": "Home",
  "route.tool": "Tool",
  "route.pakket": "Pakket",
  "route.editor": "Editor",
  "route.help": "Hulp",
  "route.instellingen": "Instellingen",
  "route.spelleider": "Spelleider",
  "route.speler": "Speler",
  "route.scherm": "Scherm",
  "route.rol": "Rolcheck",
  "route.onbekend": "Onbekende route",

  "hub.hero.titel.1": "Bereid je",
  "hub.hero.titel.2": "avond voor.",
  "hub.hero.intro":
    "Spelers, opdrachten, een mol en een timer. De app houdt het bij elkaar; jij bepaalt hoe de avond loopt.",
  "hub.start.titel": "Wat wil je doen?",
  "hub.start.intro": "Open de timer of importeer een pakket.",
  "hub.builtin.meta": "Ingebouwd · {familie}",
  "hub.builtin.open": "Open {naam}",
  "hub.import.meta": "Lokaal bestand",
  "hub.import.titel": "Pakket openen",
  "hub.import.tekst":
    "Open een .widm of .widm-pakket. Bevat het code, dan vraagt de app eerst om toestemming.",
  "hub.import.kies": "Kies pakket",
  "hub.import.bezig": "Bezig…",
  "hub.editor.meta": "Tekstbestand",
  "hub.editor.titel": "Zelf schrijven",
  "hub.editor.tekst":
    "Spelers, de mol en opdrachten staan in één tekstbestand. De editor controleert wat je typt.",
  "hub.editor.open": "Open de editor",
  "hub.pakketten.titel": "Pakketten",
  "hub.pakketten.leeg": "Nog geen pakket geopend.",
  "hub.pakketten.lokaal": "{aantal} geopend",
  "hub.pakketten.geen":
    "Open een pakket via de knop hierboven. De demo staat in pakketten/demo/.",
  "hub.pakketten.importeer": "Importeer een pakket",
  "hub.pakket.code": "Code · {hash}",
  "hub.pakket.data": "Datapakket · geen code",
  "hub.pakket.geldig": "Geen fouten.",
  "hub.pakket.controle": {
    one: "{aantal} melding om te controleren.",
    other: "{aantal} meldingen om te controleren.",
  },
  "hub.pakket.bekijk": "Bekijk pakket",

  "editor.meta": "Teksteditor · .widm",
  "editor.titel": "Pakket schrijven",
  "editor.intro":
    "Schrijf spelers, de mol en opdrachten in één tekstbestand. De controle rechts zegt wat er misgaat.",
  "editor.voorbeeld": "Voorbeeld",
  "editor.open": "Open bestand",
  "editor.deel": "Deel als link",
  "editor.download": "Download .widm",
  "editor.chip.geenFouten": "geen fouten",
  "editor.status.voorbeeld": "Voorbeeld geladen.",
  "editor.status.gedownload": "Gedownload als {naam}.",
  "editor.status.teGroot": "Te groot voor een link, deel het bestand.",
  "editor.status.gekopieerd": "Deel-link gekopieerd.",
  "editor.status.deelLink": "Deel-link: {url}",
  "editor.status.geopend": "{naam} geopend.",
  "editor.confirm.vervangen":
    "Je huidige tekst wordt vervangen door {wat}. Doorgaan?",
  "editor.confirm.canoniek":
    "Download schrijft een canoniek bestand; commentaar en lege regels vervallen. Doorgaan?",
  "editor.regels": { one: "{aantal} regel", other: "{aantal} regels" },
  "editor.eersteFout": "eerste fout op regel {regel}",
  "editor.bewaard": "concept bewaard op dit apparaat",
  "editor.tekstvak": "Pakkettekst",
  "editor.controle": "Controle",
  "editor.geldig": "Geen fouten.",
  "editor.hoe": "Voorbeeld",
  "editor.uitleg":
    "Een subkop is een element of een dieper niveau. Een instelling is Sleutel => Waarde.",
  "editor.diagnose.regel": "regel {regel}",

  "pakket.code": "Code · {hash}",
  "pakket.data": "Data · geen code",
  "pakket.thema": "thema: {thema}",
  "pakket.mol": "mol: {mol}",
  "pakket.controle": "Meldingen",
  "pakket.meer": {
    one: "… en {aantal} melding meer. Open de editor voor alles.",
    other: "… en {aantal} meldingen meer. Open de editor voor alles.",
  },
  "pakket.spelers": "Spelers",
  "pakket.pot": "Pot: {pot}",
  "pakket.geenInstellingen": "Geen instellingen",
  "pakket.eigenTools": "Tools uit code",
  "pakket.openEditor": "Open in editor",
  "pakket.download": "Download .widm",
  "pakket.verwijder": "Verwijder pakket",
  "pakket.confirm.canoniek":
    "Download schrijft een canoniek bestand; commentaar en lege regels vervallen. Doorgaan?",

  "timer.meta": "Ingebouwde tool · tijd",
  "timer.titel": "Timer",
  "timer.intro": "Een grote klok voor een opdracht.",
  "timer.presets": "Duur",
  "timer.minuten": "{aantal} min",
  "timer.start": "Start",
  "timer.pauze": "Pauzeer",
  "timer.reset": "Reset",

  "trust.label": "Pakketcode",
  "trust.vraag": "Dit pakket bevat code. Vertrouw je het?",
  "trust.uitleg":
    "De code kan de pagina aanpassen, gegevens op dit apparaat lezen en het internet op. Laad alleen pakketten van makers die je vertrouwt.",
  "trust.annuleer": "Annuleer",
  "trust.laad": "Laad pakket",

  "placeholder.back": "Terug naar Home",

  "tool.weergaveVolgt.titel": "Weergave volgt",
  "tool.weergaveVolgt.tekst": "{naam} is bekend, maar heeft nog geen scherm.",
  "tool.nietGevonden.titel": "Tool niet gevonden",
  "tool.nietGevonden.tekst":
    "Deze tool hoort niet bij een geladen pakket. Open het pakket opnieuw via Home.",
  "packageTool.meta": "Uit pakket · {familie}",

  "algemeen.ja": "Ja",
  "algemeen.nee": "Nee",

  "hub.nieuw.meta": "Nieuwe avond",
  "hub.nieuw.titel": "Begin bij nul",
  "hub.nieuw.tekst": "Maak in een paar stappen een pakket met spelers en opdrachten.",
  "hub.nieuw.open": "Nieuwe avond maken",
  "hub.import.sleep": "Sleep je pakket hier of kies een bestand.",
  "hub.import.plak": "Je kunt ook plakken met Ctrl+V.",

  "editor.standen": "Editorstanden",
  "editor.tab.tekst": "Tekst",
  "editor.tab.vorm": "Vorm",
  "editor.tab.code": "Code",
  "editor.tab.naslag": "Naslag",
  "editor.status.geannuleerd": "Geannuleerd. Je tekst is niet gewijzigd.",

  "vorm.uitleg": "Vul de velden in. De editor schrijft je keuzes terug als nette tekst.",
  "vorm.pakket": "Pakket",
  "vorm.spelers": "Spelers",
  "vorm.speler": "Speler {nummer}",
  "vorm.spelerToevoegen": "Speler toevoegen",
  "vorm.geenSpelers": "Nog geen spelers.",
  "vorm.verwijderen": "Verwijderen",
  "vorm.mol": "Wie is de mol?",
  "vorm.geenMol": "Nog geen mol gekozen",
  "vorm.opdrachten": "Opdrachten",
  "vorm.opdracht": "Opdracht {nummer}",
  "vorm.opdrachtToevoegen": "Opdracht toevoegen",
  "vorm.opdrachtVerwijderen": "Opdracht verwijderen",
  "vorm.geenOpdrachten": "Nog geen opdrachten.",
  "vorm.toolToevoegen": "Tool toevoegen…",
  "vorm.recordToevoegen": "Record toevoegen…",
  "vorm.onbekendeTool": "Deze tool kent de vormstand niet. Bewerk hem in de tekststand.",
  "vorm.verplicht": "Dit veld is verplicht.",
  "vorm.fout.getal": "Gebruik een getal, bijvoorbeeld 500 of 2,5.",
  "vorm.fout.duur": "Gebruik een duur, bijvoorbeeld 20m of 2:30.",
  "vorm.fout.kleur": "Gebruik een kleur, bijvoorbeeld groen of #1f5c40.",
  "vorm.fout.keuze": "Kies een waarde uit de lijst.",
  "vorm.fout.algemeen": "Deze waarde klopt niet.",

  "naslag.uitleg": "Dezelfde beschrijving stuurt de controle en deze lijst. Ze kunnen niet uit elkaar lopen.",
  "naslag.sleutel": "Sleutel",
  "naslag.type": "Type",
  "naslag.verplicht": "Verplicht",
  "naslag.standaard": "Standaard",
  "naslag.waarden": "Waarden",
  "naslag.pakket": "Pakket",
  "naslag.speler": "Speler",
  "naslag.opdracht": "Opdracht",
  "naslag.record": "Record: {naam}",
  "naslag.voorbeeld": "Voorbeeld",

  "norm.titel": "Dit verandert er in je tekst",
  "norm.uitleg": "De app schrijft een schoon bestand. Dit vervalt of wordt anders geschreven. Je kunt eerst annuleren en je tekst zelf aanpassen.",
  "norm.soort.commentaar": "Commentaar",
  "norm.soort.legeRegel": "Lege regels",
  "norm.soort.notatie": "Schrijfwijze",
  "norm.soort.volgorde": "Volgorde",
  "norm.aantal": { one: "{aantal} regel", other: "{aantal} regels" },
  "norm.annuleer": "Annuleer",
  "norm.doorgaan": "Toch doorgaan",

  "code.uitleg": "Hier beheer je de bestanden van een pakket, zoals een eigen programmaatje.",
  "code.open": "Open pakket",
  "code.begin": "Begin met code",
  "code.voorbeeld": "Voorbeeld",
  "code.download": "Download pakket",
  "code.foutTitel": "De code werkt niet",
  "code.fout": "De code kon niet worden gelezen.",
  "code.geopend": "{naam} geopend.",
  "code.naamVraag": "Naam van het nieuwe bestand",
  "code.bestaatAl": "\"{naam}\" bestaat al.",
  "code.verwijderVraag": "\"{naam}\" uit het pakket verwijderen?",
  "code.pakketNodig": "Het pakket heeft altijd een pakket.widm nodig.",
  "code.geenCode": "Er is nog geen code/main.js om te proberen.",
  "code.voorbeeldGeladen": "Code geladen met {aantal} tools.",
  "code.geladen": "Geladen tools: {tools}.",
  "code.gedownload": "Gedownload als {naam}.",
  "code.bestanden": "Bestanden",
  "code.toevoegen": "Bestand toevoegen",
  "code.binair": "geen tekst",
  "code.binairUitleg": "Dit bestand is geen tekst. De app bewaart het, maar je kunt het hier niet bewerken.",
  "code.geenBestand": "Open een pakket of kies Begin met code.",
  "code.editor": "Bestand {naam}",

  "wizard.titel": "Nieuwe avond",
  "wizard.intro": "Vijf korte stappen naar een geldig pakket. Je kunt alles later aanpassen.",
  "wizard.stap.1": "Naam en duur",
  "wizard.stap.2": "Spelers",
  "wizard.stap.3": "Opdrachten",
  "wizard.stap.4": "Thema",
  "wizard.stap.5": "Controleren",
  "wizard.naam": "Naam van de avond",
  "wizard.naamHelp": "Bijvoorbeeld: De Verdwenen Burgemeester.",
  "wizard.duur": "Duur in minuten",
  "wizard.duurHelp": "Een ruwe schatting is genoeg.",
  "wizard.stap1Fout": "Vul een naam in en een duur van minstens één minuut.",
  "wizard.spelers": "Spelers",
  "wizard.spelersHelp": "Eén naam per regel. Minstens twee spelers.",
  "wizard.spelersFout": "Vul minstens twee spelers in.",
  "wizard.dubbeleSpelers": "Deze namen staan er dubbel: {namen}.",
  "wizard.opdrachten": "Opdrachten",
  "wizard.opdrachtenHelp": "Elke opdracht krijgt een naam. Kies de tools die je nodig hebt.",
  "wizard.opdrachtNaam": "Naam van de opdracht",
  "wizard.opdrachtToevoegen": "Opdracht toevoegen",
  "wizard.opdrachtVerwijderen": "Verwijderen",
  "wizard.tools": "Tools",
  "wizard.eersteOpdracht": "De eerste opdracht",
  "wizard.thema": "Thema",
  "wizard.themaHelp": "Thema's komen in een latere versie. Je keuze wordt al bewaard.",
  "wizard.themaBasis": "Basis",
  "wizard.themaKlassiek": "Klassiek",
  "wizard.themaTrol": "Trol Ontwaakt",
  "wizard.controle": "Controleren",
  "wizard.controleHelp": "Dit bestand krijgt de app. Je kunt het downloaden of direct openen.",
  "wizard.geenFouten": "Geen fouten.",
  "wizard.fouten": "Los deze meldingen nog op:",
  "wizard.terug": "Terug",
  "wizard.volgende": "Volgende",
  "wizard.download": "Download .widm",
  "wizard.naarEditor": "Open in de editor",
  "wizard.start": "Open de avond",
  "wizard.startHelp": "De app opent het pakket in de pakketweergave. Je kunt het daarna nog aanpassen.",
  "wizard.stap3Fout": "Voeg minstens één opdracht met een naam toe.",

  "route.nieuw": "Nieuwe avond",

  "editor.confirm.vormVerlaten":
    "Je hebt vormwijzigingen die nog niet zijn bevestigd. Als je nu iets anders opent, gaan ze verloren. Doorgaan?",
  "editor.status.vormHersteld":
    "Je onbevestigde vormwijzigingen zijn hersteld. Bevestig ze met de tekststand of met Download.",
  "editor.bewaardVorm":
    "vormwijzigingen bewaard op dit apparaat",

  "formaat.LEEG": "Het bestand is leeg.",
  "formaat.LEGE_KOP": "Deze kop heeft geen naam.",
  "formaat.KOP_MET_PIJL": "Een kop bevat geen \"=>\".",
  "formaat.TE_DIEP":
    "Er zijn twee kopniveaus: `# sectie` en `## record`.",
  "formaat.KOP_ZONDER_SPATIE":
    "Tussen de hekjes en de naam hoort een spatie.",
  "formaat.GEEN_PIJL": "Deze regel is geen kop en heeft geen \"=>\".",
  "formaat.LEGE_SLEUTEL": "Deze regel mist een sleutel vóór \"=>\".",
  "formaat.BLOK_NOTATIE":
    "Een meerregige tekst begint met alleen `>`; de tekst komt op de volgende regels.",
  "formaat.LIMIET.bytes":
    "Het bestand is groter dan {maximum}.",
  "formaat.LIMIET.regels":
    "Het bestand heeft meer dan {maximum} regels.",
  "formaat.LIMIET.records":
    "Het bestand heeft te veel records; de rest wordt niet gelezen.",
  "formaat.RECORD_ZONDER_SECTIE":
    "Dit record staat vóór de eerste sectiekop.",
  "formaat.SLEUTEL_ZONDER_SECTIE":
    "Deze sleutel staat vóór de eerste sectiekop.",
  "formaat.DUBBELE_RECORD":
    "\"{naam}\" staat al in deze sectie; de eerste blijft.",
  "formaat.DUBBELE_SLEUTEL":
    "\"{sleutel}\" staat twee keer; de laatste waarde telt.",

  "thema.geenThema":
    "Het themabestand heeft geen `# Thema`-sectie.",
  "thema.onbekendeSectie":
    "Onbekende sectie \"{titel}\"; de app negeert hem.",
  "thema.naamVerplicht":
    "Het thema heeft een naam nodig (`Naam => ...`).",
  "thema.onbekendeSleutel":
    "Onbekende themawaarde \"{sleutel}\"; de app bewaart hem, maar gebruikt hem niet.",
  "thema.ongeldigeKleur":
    "\"{sleutel}\" verwacht een kleur, maar kreeg \"{waarde}\".",
  "thema.ongeldigFont":
    "\"{sleutel}\" verwacht een fontnaam of systeemstack, geen `url()`.",
  "thema.fontOntbreekt":
    "Het font \"{waarde}\" staat niet in het themabestand; de app valt terug op de systeemstack.",
  "thema.ongeldigeLengte":
    "\"{sleutel}\" verwacht een maat zoals 0.5rem of 8px.",
  "thema.ongeldigeKeuze":
    "\"{sleutel}\" verwacht een van: {opties}.",
  "thema.ongeldigGetal":
    "\"{sleutel}\" verwacht een getal tussen {min} en {max}.",
  "thema.ongeldigPad":
    "\"{sleutel}\" verwacht een pad binnen het themabestand.",
  "thema.padOntbreekt":
    "\"{pad}\" staat niet in het themabestand; de app toont dan geen afbeelding.",
  "thema.versie":
    "Dit thema gebruikt versie {versie}; deze app kent versie 1.",
  "thema.grootte": "Het themabestand is groter dan 8 MB.",
  "thema.zipFout": "Het themabestand is geen leesbare zip.",
  "thema.teVeelBestanden":
    "Het thema bevat meer dan 20 bestanden.",
  "thema.bestandTeGroot":
    "\"{naam}\" is groter dan 2 MB.",
  "thema.bestandOntbreekt":
    "Het themabestand mist `thema.txt`.",
  "thema.css":
    "Dit thema heeft eigen CSS; de automatische contrastgarantie geldt dan niet meer.",
  "thema.licentie":
    "Dit thema heeft geen `LICENTIE.txt`; dat is aanbevolen, niet verplicht.",
  "thema.teVeelFonts": "Het thema bevat meer dan vier fonts.",
  "thema.teVeelBeelden": "Het thema bevat meer dan zes beelden.",

  "sessie.geenJson": "Dit sessiebestand is geen geldige JSON.",
  "sessie.geenSessie": "Dit bestand is geen sessie.",
  "sessie.ongeldigeVersie":
    "De sessie heeft een geldige versie nodig, bijvoorbeeld 1.",
  "sessie.versie":
    "Deze sessie gebruikt versie {versie}; deze app kent versie 1.",
  "sessie.idNodig": "De sessie mist een id.",
  "sessie.naamloos": "Naamloze sessie",
  "sessie.status":
    "Onbekende sessiestatus \"{status}\"; de app leest hem als \"nieuw\".",
  "sessie.pakketOntbreekt": "De sessie mist het pakket.",
  "sessie.pakketTekst":
    "De sessie mist de pakkettekst; daardoor kan de avond niet worden hervat.",
  "sessie.spelersNodig":
    "Een sessie heeft minstens één speler nodig.",
  "sessie.spelerOngeldig":
    "Een speler zonder naam is overgeslagen.",
  "sessie.dubbeleSpeler":
    "\"{naam}\" staat twee keer in de sessie; de eerste blijft.",
  "sessie.molNietGevonden":
    "De mol \"{naam}\" staat niet bij de spelers in deze sessie.",
  "sessie.resultatenOngeldig":
    "De resultaten in deze sessie zijn geen lijst; ze zijn overgeslagen.",
  "sessie.resultaatOngeldig":
    "Een resultaat in deze sessie is onvolledig en overgeslagen.",
  "sessie.logOngeldig":
    "Het logboek in deze sessie is geen lijst; het is overgeslagen.",
  "sessie.verkeerdeSessie":
    "Deze sessie hoort niet bij de sessie die al open is.",

  "resultaat.geenResultaat":
    "Dit bestand heeft geen `# Resultaat`-sectie.",
  "resultaat.dubbeleSectie":
    "Er staat meer dan één `# Resultaat`; de eerste telt.",
  "resultaat.ongeldigeVersie":
    "Het resultaat heeft een geldige versie nodig, bijvoorbeeld 1.",
  "resultaat.versie":
    "Dit resultaat gebruikt versie {versie}; deze app kent versie 1.",
  "resultaat.verplicht": "Het resultaat mist {veld}.",
  "resultaat.ongeldigGetal":
    "\"{veld}\" verwacht een getal.",
  "resultaat.ongeldigeDuur":
    "\"{veld}\" verwacht een duur, bijvoorbeeld 4m12s.",
  "resultaat.ongeldigJaNee":
    "\"{veld}\" verwacht Ja of Nee.",
  "resultaat.jsonGeenResultaat": "Deze JSON is geen resultaat.",
  "resultaat.jsonVersie":
    "Deze JSON gebruikt versie {versie}; deze app kent versie 1.",
  "resultaat.jsonAntwoorden":
    "\"antwoorden\" moet een lijst zijn.",
  "resultaat.jsonAntwoord":
    "Een antwoord in de JSON is onvolledig en overgeslagen.",
  "resultaat.jsonOngeldig": "Deze JSON is niet leesbaar.",
  "resultaat.merge.verkeerdeSessie":
    "Dit resultaat hoort bij een andere sessie. De hostsessie is niet gewijzigd.",
  "resultaat.merge.spelerNietGevonden":
    "Speler \"{naam}\" staat niet in deze sessie. Het resultaat is niet toegevoegd.",
  "resultaat.merge.dubbel":
    "\"{naam}\" heeft al een resultaat voor {tool}. Het bestaande resultaat blijft staan.",

  "rol.geenRol": "Dit bestand heeft geen `# Rol`-sectie.",
  "rol.ongeldigeVersie":
    "Het rolbestand heeft een geldige versie nodig, bijvoorbeeld 1.",
  "rol.versie":
    "Dit rolbestand gebruikt versie {versie}; deze app kent versie 1.",
  "rol.ongeldigeRol":
    "\"{rol}\" is geen rol; kies Mol of Kandidaat.",
  "rol.ongeldigeDatum":
    "\"{datum}\" is geen geldige datum.",
  "rol.sessieNodig":
    "Dit rolbestand hoort bij een sessie; `Sessie` ontbreekt.",
  "rol.spelerNodig": "Dit rolbestand mist de speler.",
  "rol.rolNodig":
    "Dit rolbestand mist de rol (Mol of Kandidaat).",
  "rol.jsonGeenRol": "Deze JSON is geen rolbestand.",
  "rol.jsonVersie":
    "Dit rolbestand gebruikt versie {versie}; deze app kent versie 1.",
  "rol.jsonOngeldig": "Deze JSON is niet leesbaar.",
  "rol.verkeerdeSessie":
    "Dit rolbestand hoort niet bij deze sessie.",
  "rol.verlopen":
    "Dit rolbestand is verlopen. Vraag de spelleider om een nieuw bestand.",
  "rol.verkeerdeCode":
    "Deze code hoort niet bij dit rolbestand.",

  "app.import.thema":
    "Thema \"{naam}\" gelezen: {tokens} waarden, {bestanden} bestanden{meldingen}.",
  "app.import.sessie":
    "Sessie \"{naam}\" gelezen: {spelers}, {resultaten}{meldingen}.",
  "app.import.resultaat":
    "Resultaat van {speler} voor {tool} gelezen{meldingen}.",
  "app.import.rol":
    "Rolbestand van {speler} gelezen: {rol}{meldingen}.",

  "eenheid.speler": { one: "{aantal} speler", other: "{aantal} spelers" },
  "eenheid.opdracht": {
    one: "{aantal} opdracht",
    other: "{aantal} opdrachten",
  },
  "eenheid.tool": { one: "{aantal} tool", other: "{aantal} tools" },
  "eenheid.record": { one: "{aantal} record", other: "{aantal} records" },
  "eenheid.fout": { one: "{aantal} fout", other: "{aantal} fouten" },
  "eenheid.waarschuwing": {
    one: "{aantal} waarschuwing",
    other: "{aantal} waarschuwingen",
  },
  "eenheid.instelling": {
    one: "{aantal} instelling",
    other: "{aantal} instellingen",
  },
  "eenheid.resultaat": {
    one: "{aantal} resultaat",
    other: "{aantal} resultaten",
  },

  "ernst.fout": "fout",
  "ernst.waarschuwing": "waarschuwing",
  "ernst.tip": "tip",

  "diagnose.AANTAL_SPELERS":
    "AantalSpelers is {aantal}, maar er staan {spelers} spelers in het bestand.",
  "diagnose.AANTAL_SPELERS.hint":
    "Klopt dat? De lijst met `## naam` is de bron.",
  "diagnose.ANTWOORD_NIET_IN_LIJST":
    "\"{antwoord}\" staat niet bij de antwoorden van deze vraag.",
  "diagnose.ANTWOORD_NIET_IN_LIJST.hint":
    "Klopt de spelling? Of is de mol het juiste antwoord?",
  "diagnose.BLOK_NOTATIE":
    "Een meerregige tekst begint met alleen `>`; de tekst komt op de volgende regels.",
  "diagnose.BLOK_NOTATIE.hint":
    "Zet `>` achter de pijl en begin de tekst op de volgende regel, ingesprongen.",
  "diagnose.BUITEN_BEREIK.min":
    "{label} moet minimaal {minimum} zijn, maar is {waarde}.",
  "diagnose.BUITEN_BEREIK.max":
    "{label} mag maximaal {maximum} zijn, maar is {waarde}.",
  "diagnose.BUITEN_BEREIK.hint": "Gebruik een waarde binnen het bereik.",
  "diagnose.DUBBELE_MOL":
    "De mol was al \"{oud}\"; \"{nieuw}\" vervangt die naam.",
  "diagnose.DUBBELE_NAAM":
    "\"{naam}\" staat al bij {context}; de eerste blijft staan.",
  "diagnose.DUBBELE_NAAM.hint": "Geef elk element een unieke naam.",
  "diagnose.DUBBELE_SECTIE.pakket":
    "Er staat meer dan één `# Pakket`; de blokken worden samengevoegd.",
  "diagnose.DUBBELE_SECTIE.spelers":
    "Er staat meer dan één `# Spelers`; de lijsten worden samengevoegd.",
  "diagnose.DUBBELE_SECTIE.mol":
    "Er staat meer dan één `# Mol`; de laatste naam telt.",
  "diagnose.DUBBELE_SECTIE.opdrachten":
    "Er staat meer dan één `# Opdrachten`; de opdrachten komen achter elkaar.",
  "diagnose.DUBBELE_SLEUTEL":
    "\"{sleutel}\" staat twee keer bij {context}; de laatste waarde telt.",
  "diagnose.GEEN_PAKKET": "Het bestand heeft geen `# Pakket`-sectie.",
  "diagnose.GEEN_PAKKET.hint":
    "Zet de metadata bovenaan; de rest van het bestand begint met `# Spelers` en `# Opdrachten`.",
  "diagnose.GEEN_PIJL": "Deze regel is geen kop en heeft geen \"=>\".",
  "diagnose.GEEN_PIJL.hint":
    "Een instelling schrijf je als `Sleutel => Waarde`; een blok begint met `#`.",
  "diagnose.GEEN_RECORDSOORT":
    "{tool} kent geen records; een kop op dit niveau kan daarom geen record openen.",
  "diagnose.GEEN_RECORDSOORT.hint":
    "Gebruik alleen sleutels onder deze tool, of kies een tool die records heeft.",
  "diagnose.HEADER_MET_PIJL":
    "Een kop bevat geen \"=>\"; \"{tekst}\" is een kop met een pijl.",
  "diagnose.HEADER_MET_PIJL.hint":
    "Gebruik een gewone kop, bijvoorbeeld `# Spelers` met `## Naam` eronder.",
  "diagnose.KOP_ZONDER_SPATIE": "Tussen de hekjes en de naam hoort een spatie.",
  "diagnose.KOP_ZONDER_SPATIE.hint":
    "Schrijf bijvoorbeeld `## Spelers` in plaats van `##Spelers`.",
  "diagnose.LEEG": "Het bestand is leeg.",
  "diagnose.LEGE_KOP": "Deze kop heeft geen naam.",
  "diagnose.LEGE_KOP.hint":
    "Zet een woord achter de hekjes, bijvoorbeeld `# Spelers`.",
  "diagnose.LEGE_NAAM": "Een {soort} heeft een naam nodig.",
  "diagnose.LEGE_NAAM.hint": "Zet een naam of vraagtekst achter de hekjes.",
  "diagnose.LEGE_SLEUTEL": "Deze regel mist een sleutel vóór \"=>\".",
  "diagnose.LIMIET.bytes":
    "Het bestand is {waarde} MB; het maximum is {maximum} MB.",
  "diagnose.LIMIET.regels":
    "Het bestand heeft {waarde} regels; het maximum is {maximum}.",
  "diagnose.LIMIET.records":
    "Dit pakket heeft meer dan {maximum} records; de rest wordt niet gelezen.",
  "diagnose.LIMIET.opdrachten":
    "Dit pakket heeft meer dan {maximum} opdrachten; de rest wordt niet gelezen.",
  "diagnose.LIMIET.hint":
    "Splits het pakket of verwijder grote tekstblokken.",
  "diagnose.MOL_NIET_GEVONDEN":
    "De mol \"{naam}\" staat niet bij de spelers.",
  "diagnose.MOL_NIET_GEVONDEN.hint":
    "Voeg de speler toe of verbeter de naam.",
  "diagnose.ONBEKENDE_SECTIE":
    "Onbekende sectie \"{titel}\"; de inhoud wordt bewaard maar niet gebruikt.",
  "diagnose.ONBEKENDE_SECTIE.hint": "Bedoelde je `# {hint}`?",
  "diagnose.ONBEKENDE_SLEUTEL":
    "Onbekende sleutel \"{sleutel}\" bij {context}.",
  "diagnose.ONBEKENDE_SLEUTEL.hint": "Bedoelde je \"{hint}\"?",
  "diagnose.ONBEKENDE_SLEUTEL.molHint":
    "Gebruik `## naam` of `Naam => naam`.",
  "diagnose.ONBEKENDE_TOOL": "Onbekende tool \"{tool}\".",
  "diagnose.ONBEKENDE_TOOL.inOpdracht":
    "Onbekende tool \"{tool}\" in \"{opdracht}\".",
  "diagnose.ONBEKENDE_TOOL.hint": "Bedoelde je \"{hint}\"?",
  "diagnose.ONBEKENDE_TOOL.bewaard":
    "De tool wordt bewaard, maar heeft geen eigen velden. Een pakkettool moet zijn schema eerst registreren.",
  "diagnose.ONGELDIGE_DATUM":
    "\"{datum}\" is geen geldige ISO-datum (YYYY-MM-DD).",
  "diagnose.ONGELDIGE_DUUR":
    "{label} verwacht een duur zoals 20m, 90s of 1u30m, maar kreeg \"{waarde}\".",
  "diagnose.ONGELDIGE_DUUR.hint":
    "Een kaal getal betekent minuten; 2:30 is twee minuten en dertig seconden.",
  "diagnose.ONGELDIGE_JA_NEE":
    "{label} verwacht Ja of Nee, maar kreeg \"{waarde}\".",
  "diagnose.ONGELDIGE_KEUZE": "{label} verwacht een van: {opties}.",
  "diagnose.ONGELDIGE_KEUZE.hint": "\"{waarde}\" staat niet in de lijst.",
  "diagnose.ONGELDIGE_KLEUR":
    "{label} verwacht een hexkleur of een kleurnaam, maar kreeg \"{waarde}\".",
  "diagnose.ONGELDIGE_KLEUR.hint": "Bekende namen: {namen}.",
  "diagnose.ONGELDIG_GETAL":
    "{label} verwacht een getal, maar kreeg \"{waarde}\".",
  "diagnose.ONGELDIG_GETAL.hint":
    "Gebruik cijfers, eventueel met een Nederlandse komma.",
  "diagnose.RECORDSOORT_NODIG":
    "{tool} heeft meerdere recordsoorten; gebruik \"Soort: naam\" in de kop.",
  "diagnose.RECORDSOORT_NODIG.hint": "Kies uit: {starters}.",
  "diagnose.SUBHEADER_NIET_TOEGESTAAN.pakket":
    "`# Pakket` gebruikt alleen sleutels; een subkop hoort hier niet.",
  "diagnose.SUBHEADER_NIET_TOEGESTAAN.sectie":
    "Deze subkop hoort niet bij de huidige sectie.",
  "diagnose.SUBHEADER_NIET_TOEGESTAAN.hint":
    "Begin met `# Spelers`, `# Mol` of `# Opdrachten`.",
  "diagnose.SUBHEADER_NODIG": "Een {soort} begint met een eigen subkop.",
  "diagnose.SUBHEADER_NODIG.hint":
    "Zet eerst een eigen subkop boven de gegevens.",
  "diagnose.SUBHEADER_ZONDER_HEADER":
    "Een {soort} hoort onder een {ouder}.",
  "diagnose.SUBHEADER_ZONDER_HEADER.hint":
    "Zet eerst de juiste bovenliggende kop.",
  "diagnose.SUBHEADER_ZONDER_SECTIE":
    "Deze sleutel staat vóór de eerste sectie.",
  "diagnose.SUBHEADER_ZONDER_SECTIE.hint":
    "Begin het bestand met `# Pakket`.",
  "diagnose.TE_DIEP.sectie": "Deze kop is te diep voor deze sectie.",
  "diagnose.TE_DIEP.niveaus":
    "Er zijn vier niveaus: `# sectie`, `## element`, `### tool`, `#### record`.",
  "diagnose.TE_DIEP.hint": "Gebruik geen diepere koppen.",
  "diagnose.TOEKOMSTIGE_VERSIE":
    "Dit bestand gebruikt formaatversie {versie}; deze app kent versie 1.",
  "diagnose.TOEKOMSTIGE_VERSIE.hint":
    "Onbekende onderdelen worden bewaard, maar niet gebruikt.",
  "diagnose.VERPLICHT_VELD":
    "Bij {context} mist het verplichte veld {label}.",
  "diagnose.VERPLICHT_VELD.hint":
    "Vul een waarde in of laat de regel weg als het veld optioneel is.",
  "diagnose.VERWIJZING_NIET_GEVONDEN":
    "\"{verwijzing}\" staat in Volgorde, maar is geen record van {tool}.",
  "diagnose.VERWIJZING_NIET_GEVONDEN.hint": "Bekende namen: {namen}.",
};

export type BerichtSleutel = keyof typeof nl;