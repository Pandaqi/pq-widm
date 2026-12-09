# M18 · Hosting en releases

[← Productie](./23-productie-en-organisatie.md) · [Roadmap](./index.md) · [Volgende: community en lancering →](./19-community-en-lancering.md)

> **Status:** Klaar · **Fase:** F — Uitgave · **Release:** v1.0
> **Afhankelijk van:** [M17](./17-kwaliteit.md), [M00](./00-fundament.md)

## Doel

Het systeem publiek bereikbaar maken op een eigen subdomein, zonder server,
zonder abonnement en zonder geheimen in de repo. Daarnaast een losstaand
HTML-bestand en een npm-pakket uitbrengen, zodat iemand het ook volledig offline
kan gebruiken.

De repositorykant is klaar. Het koppelen van het echte Cloudflare-account, het
npm-token en de live controle staan in [M25](./25-menselijke-acceptatie.md).

## Wat er ligt

| Bestand | Wat het doet |
|---------|--------------|
| `.github/workflows/kwaliteit.yml` | `bun run check` op elke push en pull request |
| `.github/workflows/deploy.yml` | Bouwt de site, bewaart `dist/` en deployt naar Cloudflare Pages |
| `.github/workflows/release.yml` | Eén knop voor versie, docs, release en npm |
| `.github/workflows/docs.yml` | Publiceert de documentsite op GitHub Pages |
| `scripts/seo.ts` | Titel, beschrijving, canonical, Open Graph en JSON-LD per route |
| `scripts/versie.ts` | Bumpt `package.json`, `CHANGELOG.md` en de docs |
| `scripts/release-artifacts.ts` | Maakt `pq-widm.zip`, `pq-widm-tools.zip` en de checksums |
| `public/_headers` | Beveiligingsheaders en cacheregels, zonder CSP |
| `public/_redirects` | `/demo` naar `/pakket/demo/` |
| `public/404.html` | Nederlandse uitleg zonder JavaScript |
| `public/robots.txt` | Verwijst naar de sitemap |
| `public/og.jpg` | Het deelbeeld van 1392×752 |
| `bin/pq-widm.mjs` | Opent het losse bestand via `npx @pandaqi/pq-widm` |
| `docs/hosting.md` | De twee routes en de releaseknop voor ontwikkelaars |

### Deploy

De workflow bouwt met Bun, controleert `dist/` en deployt met
`bunx wrangler@4 pages deploy dist --project-name=pq-widm`. Productie komt van
`main`, een preview per pull request. Ontbreken `CLOUDFLARE_API_TOKEN` en
`CLOUDFLARE_ACCOUNT_ID`, dan slaat de deploystap zichzelf over en blijft de
workflow groen. Zo kan de repository al groen zijn voordat Cloudflare is
gekoppeld.

`wrangler` is niet als devDependency gepind. De workflow pint het hoofdnumer in
`bunx wrangler@4`. Dat scheelt een zware installatie en houdt de lockfile klein.

### Release

De workflow **Release** heeft twee invoervelden: `bump` (patch, minor of major)
en `dry_run`. Zonder dry run doet hij dit in één keer:

1. Versie bumpen in `package.json`, `CHANGELOG.md`, `docs/changelog.md` en
   `docs/index.md`.
2. `bun run check:fast` en alle builds.
3. `bun run docs:build`.
4. De drie artefacten en de checksum maken.
5. De bump committen, tag `vX.Y.Z` pushen en een GitHub Release maken.
6. `npm publish --access public`.
7. Deploy en docs opnieuw starten.

Zonder `NPM_TOKEN` slaat hij alleen de npm-stap over en zegt hij dat in de
samenvatting van de workflow. De volledige `bun run check` moet groen zijn op de
commit vóór de release. De bump-commit start zelf geen nieuwe run van
**Kwaliteit**, omdat GitHub Actions een push met het eigen token niet start.

## Cloudflare Pages

| Instelling | Waarde |
|------------|--------|
| Framework preset | None |
| Build | `bun install --frozen-lockfile && bun run build:site` |
| Output directory | `dist` |
| Productie | vanaf `main` |
| Preview | per pull request |

De site is statisch. Er is geen Worker, geen database en geen runtime. De gratis
tier is ruim voldoende.

### Eigen subdomein

1. Voeg `widm.pandaqi.com` toe als custom domain.
2. Staat `pandaqi.com` bij Cloudflare, dan maakt Cloudflare de CNAME zelf.
3. Staat de DNS elders: CNAME `widm` naar `pq-widm.pages.dev`.
4. Wacht op SSL en test `https://` en `http://`.

Deze stappen en de live controle staan als afvinklijst in
[M25](./25-menselijke-acceptatie.md).

### Headers

```text
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(self), microphone=(self), geolocation=()
  Strict-Transport-Security: max-age=31536000; includeSubDomains

/assets/*
  Cache-Control: public, max-age=31536000, immutable
```

Er is bewust geen CSP. Pakketten mogen code uitvoeren en eigen CSS laden. De
vertrouwensvraag uit [M02](./02-pakketformaat.md) is de grens, niet een header.

### Routes

- `/` is de hub.
- `/tool/<id>/` is een ingebouwde tool. Pakketools zijn hash-only.
- `/pakket/<id>/` is een pakketpagina.
- `/speler/`, `/rol/`, `/scherm/`, `/spelleider/`, `/instellingen/`, `/help/`.
- `404.html` vangt de rest op.
- De sitemap bevat 29 adressen, inclusief de drie pakketten.

### SEO en delen

- Per pagina een unieke `title`, `description` en canonical.
- Open Graph en Twitter-kaart met `og.jpg`.
- Eén JSON-LD `WebApplication` op de home.
- `lang="nl"`, geen tracking, geen cookies, geen cookiebanner.
- Een `noscript` met uitleg, want de app zelf heeft JavaScript nodig.

## Releases

### Versies

SemVer. `MAJOR` bij een breuk in het pakketformaat, `MINOR` bij nieuwe tools of
opties, `PATCH` bij fixes. De footer en de instellingen tonen de versie uit
`package.json` via `__PQ_VERSIE__`.

### Artefacten

| Artefact | Waar | Doel |
|----------|------|------|
| Gehoste site | Cloudflare Pages | Delen en PWA |
| `pq-widm.html` | GitHub Release | Offline, één bestand |
| `pq-widm.zip` | GitHub Release | Site voor eigen hosting |
| `pq-widm-tools.zip` | GitHub Release | Losse offline tools |
| `SHA256SUMS.txt` | GitHub Release | Integriteit |
| npm-pakket | `@pandaqi/pq-widm` | `npx @pandaqi/pq-widm` |

Geen sourcemaps in een publiek artefact.

## Bewijs

- `bun run check:fast`: groen.
- `bun run build:site`: 29 pagina's en een sitemap met 29 adressen.
- `bun run build:tools` en `bun run release:artifacts`: groen.
- `bun run docs:controleer`: alle links, voorbeelden en toolpagina's in orde.
- Beide nieuwe workflows parsen als geldige YAML.
- De deploystap slaat zichzelf over zonder secrets en faalt dan niet.
- De live smoke-test, de publieke repository, het npm-token en het echte
  Cloudflare-account staan in [M25](./25-menselijke-acceptatie.md).

## Acceptatiecriteria

- [x] De repository heeft een licentie, een README en een werkende CI.
- [x] CI draait `bun run check` op elke pull request.
- [x] De deploy-workflow bouwt, bewaart en deployt het gecontroleerde artifact.
- [x] De deploy werkt ook zonder secrets, met een duidelijke skip.
- [x] De release-workflow doet versie, docs, release en npm in één run.
- [x] De headers, redirects, 404, sitemap en robots zijn ingesteld, zonder CSP.
- [x] De SEO heeft per pagina een titel, beschrijving, canonical en deelbeeld.
- [x] De versie komt uit `package.json` en staat in de footer en instellingen.
- [x] Het npm-pakket is publicabel en opent het losse bestand.
- [x] De rollbackroute staat beschreven.
- [x] De privacyuitleg noemt de Cloudflare-logs en het ontbreken van analytics.

De live site, de eerste GitHub Release en de eerste npm-versie vragen om het
echte account. Die staan als afvinklijst in
[M25](./25-menselijke-acceptatie.md).

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Een codepakket doet netwerkverkeer | Onverwachte verzoeken | Vertrouwensvraag en een leesmij |
| Service worker serveert oud | Verwarrende bugs | Versie in cache, updateprompt |
| Custom domain of DNS fout | Site onbereikbaar | CNAME controleren, SSL-status, rollback |
| Release zonder check | Kapotte avond | De workflow draait `check:fast` en de builds |
| Publieke sourcemaps | Details zichtbaar | Niet meeleveren |
| npm-onderhoud | Extra last | Publicatie is één stap en slaat zichzelf over zonder token |

## Open beslissingen

| Vraag | Besluit |
|-------|---------|
| Subdomein | `widm.pandaqi.com` |
| npm-pakket | Ja, `@pandaqi/pq-widm` |
| Analytics | Nee |
| `www` | Nee |
| Shelfgrootte | 188,2 kB gzip gemeten. Het plafond van 200 kB is de grens voor v1.0. Het streefdoel van 100 kB is niet gehaald en staat als wens voor v1.1. |

## Relaties

- [M00 — Fundament](./00-fundament.md): naam, licentie en eigenaarschap.
- [M17 — Kwaliteit](./17-kwaliteit.md): de automatische kwaliteitspoort.
- [M19 — Community](./19-community-en-lancering.md): aankondiging en onderhoud.
- [M25 — Menselijke acceptatie](./25-menselijke-acceptatie.md): de live controle.
