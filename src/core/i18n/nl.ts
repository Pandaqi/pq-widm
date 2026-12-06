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