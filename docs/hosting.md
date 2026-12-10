# Online zetten en releases maken

Je hebt de avond gebouwd en wilt hem delen, geheel op je eigen server / zonder bestanden uit te hoeven wisselen. 

Deze pagina laat twee routes zien om dat te doen. Daarna lees je hoe je met één knop een nieuwe versie uitbrengt.

Ik gebruik mijn eigen adres (`widm.pandaqi.com`) als voorbeeld, maar het werkt natuurlijk met elke domeinnaam. 

## De korte route: Cloudflare leest je repository

Dit is de route zonder sleutels in GitHub. Cloudflare bouwt zelf bij elke push.

1. Open het Cloudflare-dashboard en kies **Workers & Pages**.
2. Klik op **Create** en daarna op **Pages** en **Connect to Git**.
3. Kies de repository `Pandaqi/pq-widm` en de branch `main`.
4. Zet **Framework preset** op **None**.
5. Vul als buildcommando `bun install --frozen-lockfile && bun run build:site` in.
6. Vul als outputmap `dist` in.
7. Klik op **Save and Deploy**.

Cloudflare heeft Bun in de buildomgeving. De eerste build duurt een paar
minuten. Daarna staat de site op `pq-widm.pages.dev`. Werkt de build niet, zet
dan een omgevingsvariabele `BUN_VERSION` op `1.4.5`, de versie die de workflows
ook gebruiken.

Let op: Cloudflare start de installatie niet altijd zelf bij Bun. Daarom staat
`bun install` in het buildcommando.

### Je eigen adres

1. Open het project en kies **Custom domains**.
2. Voeg `widm.pandaqi.com` toe.
3. Staat `pandaqi.com` bij Cloudflare? Dan gaat de DNS vanzelf goed.
4. Staat de DNS ergens anders? Maak dan een CNAME van `widm` naar
   `pq-widm.pages.dev`.
5. Wacht tot het certificaat klaar is en open de site met `https://`.

### Wat er in de map staat

De build schrijft alles naar `dist`. Daar staan de pagina's, de losse app
`pq-widm.html`, `sitemap.xml`, `robots.txt`, `404.html` en de twee
Cloudflare-bestanden `_headers` en `_redirects`. Cloudflare leest die twee
bestanden vanzelf.

Er is bewust geen Content-Security-Policy. Pakketten mogen eigen code en stijl
meenemen. Een strikte policy zou dat breken. De vertrouwensvraag bij het
importeren is de grens.

## De route met GitHub Actions

De repository heeft een workflow `Deploy` die de site bouwt en met `wrangler`
naar Cloudflare Pages stuurt. Deze route geeft previews per pull request.

1. Maak een API-token in Cloudflare met de rechten voor **Cloudflare Pages**.
2. Zet twee repository-secrets: `CLOUDFLARE_API_TOKEN` en
   `CLOUDFLARE_ACCOUNT_ID`.
3. Maak een Pages-project met de naam `pq-widm`.

Zonder die twee secrets blijft de workflow groen. Hij bouwt de site, bewaart
`dist` als artifact en slaat de deploy over met een uitleg in de samenvatting.
Zo werkt de controle al voordat je Cloudflare koppelt.

Draai de volledige `bun run check` voordat je **Release** start. De bump-commit
van de release start zelf geen nieuwe **Kwaliteit**-run, omdat GitHub Actions
geen nieuwe run start voor een push met het eigen token.

Let op: kies één route. Als Cloudflare zelf bouwt en de workflow ook publiceert,
dan wint de laatste deploy.

## Een nieuwe versie uitbrengen

Een push naar `main` publiceert niets. Je start een release met de hand.

1. Zet de wijziging in `CHANGELOG.md`, in dezelfde commit als de code.
2. Draai `bun run check` en zorg dat die groen is.
3. Open de repository op GitHub en kies **Actions**.
4. Kies links de workflow **Release**.
5. Klik op **Run workflow**, kies de branch `main` en kies `patch`, `minor` of
   `major`.
6. Controleer dat **Kwaliteit** groen is op de commit vóór de release.

De workflow doet daarna het volgende:

- De versie in `package.json` gaat omhoog als die al op npm staat. Is de
  versie nieuw, dan blijft hij staan.
- De site en de losse tools worden gebouwd, met de nieuwe versie erin. De
  sitebuild maakt ook de losse app `pq-widm.html`.
- De releasebestanden en checksums komen in `dist/`. Een leeg bestand stopt de
  run.
- De nieuwe versie gaat als commit `Release vX.Y.Z` naar `main`, met een tag
  `vX.Y.Z`.
- Het pakket gaat naar npm als `@pandaqi/pq-widm`.
- Er komt een GitHub Release met de bestanden.
- De workflows **Deploy** en **Documentatie** starten, zodat de site en de docs
  meegaan.

Voor npm heb je één secret nodig: `NPM_TOKEN`. Zonder dat token stopt de run
meteen met een foutmelding. Zet het token onder Settings → Secrets and
variables → Actions en start de release opnieuw.

### Wat je in een release vindt

| Bestand | Waarvoor |
|---------|----------|
| `pq-widm.html` | De hele app in één bestand, ook zonder internet |
| `pq-widm.zip` | De site voor je eigen hosting, met een leesmij |
| `pq-widm-tools.zip` | De losse offline tools |
| `SHA256SUMS.txt` | De checksums van de drie bestanden |

## Privacy

De app bewaart pakketten, sessies en thema's in je browser. Er is geen account,
geen tracking en geen analytics. Bij spelen tussen apparaten gaan berichten
rechtstreeks van browser naar browser, dus deelnemers kunnen elkaars IP-adres
zien. Cloudflare bewaart gewone bezoeklogs van de gehoste site. Er zijn geen
cookies en er is geen cookiebanner.

## Technische details

- De workflows staan in `.github/workflows/deploy.yml` en
  `.github/workflows/release.yml`.
- De site gebruikt `https://widm.pandaqi.com` als vaste basis voor de canonical,
  de deelkaart en de sitemap.
- De docs-publicatie gebruikt `DOCS_BASE`. Zet die repositoryvariabele op `/`
  als de docs op een eigen domein staan. Zonder waarde is de basis
  `/pq-widm/`.
- De npm-versie opent met `npx @pandaqi/pq-widm`. Het commando opent
  `dist/pq-widm.html` in je browser en print het pad als dat niet lukt.
- De checksums maak je lokaal opnieuw met `bun run build:site`, daarna
  `bun run build:tools` en dan `bun run release:artifacts`. De bestanden komen
  dan in `dist/`.
- De versie bumpen zonder GitHub kan met `bun run versie:bump patch`.

Zie ook [Kwaliteit en release](/release) voor de volledige controle en
[Architectuur](/architectuur) voor de buildmodi.
