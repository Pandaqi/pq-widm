# M18 · Hosting en releases

[← Productie](./23-productie-en-organisatie.md) · [Roadmap](./index.md) · [Volgende: community en lancering →](./19-community-en-lancering.md)

> **Status:** Te doen · **Fase:** F — Uitgave · **Release:** v1.0
> **Afhankelijk van:** [M17](./17-kwaliteit.md), [M00](./00-fundament.md) · **Kan starten:** na M01 (CI), afronden na M23

## Doel

Het systeem publiek bereikbaar maken op een eigen subdomein, zonder server, zonder abonnement en zonder geheimen in de repo. Daarnaast een losstaand HTML-bestand en een npm-pakket uitbrengen, zodat iemand het ook volledig offline kan gebruiken.

Na M18 staat `https://widm.pandaqi.com` live, werkt de app op een telefoon en een projector, en is elke release reproduceerbaar, getest en terug te draaien.

## Repository en CI

De buildmodi en scripts staan in [M01](./01-architectuur.md); deze milestone regelt alleen de deployment en release. Wijzig een buildregel daar, niet hier.

- Publieke GitHub-repository `Pandaqi/pq-widm`, branch `main`.
- CI draait op elke push en pull request; een groene check is de gewone route. Een snelle fix mag direct, als de check daarna groen is.
- `.github/workflows/deploy.yml` draait na een groene check: productie vanaf `main`, preview per pull request. Het downloadt het `dist/`-artifact en deployt met `bunx wrangler pages deploy dist --project-name=pq-widm`. Geen deployment zonder groene check.
- `wrangler` staat als gepinde devDependency in `package.json`.
- GitHub Secrets: `CLOUDFLARE_API_TOKEN` en `CLOUDFLARE_ACCOUNT_ID`. Geen secrets in de repo.

## Cloudflare Pages

### Projectinstellingen

| Instelling | Waarde |
|------------|--------|
| Framework preset | None |
| Build | Zie [M01](./01-architectuur.md); geen build in Pages |
| Deploymodus | artifact uit GitHub Actions met `wrangler pages deploy` |
| Output directory | `dist` (artifact) |
| Environment | `ORIGIN=https://widm.pandaqi.com` |

- Preview-deployments: de CI deployt een preview-artifact per pull request.
- Productie alleen vanaf `main`.
- Pages bouwt niet zelf; het gecontroleerde `dist/`-artifact is de enige bron.
- De site is statisch; er is geen Worker, geen database, geen runtime.
- Cloudflare Pages gratis tier is ruim voldoende: ruim onder 20.000 bestanden, 25 MB per bestand en 500 builds per maand.

### Eigen subdomein

1. Voeg in Cloudflare Pages het custom domain `widm.pandaqi.com` toe.
2. Staat `pandaqi.com` bij Cloudflare: de CNAME wordt automatisch aangemaakt.
3. Staat de DNS elders: maak een CNAME `widm` → `pq-widm.pages.dev`.
4. Wacht op SSL; Cloudflare regelt het certificaat.
5. Test `https://` en `http://` (redirect naar https).
6. Voeg `www` alleen toe als de eigenaar dat wil; niet nodig voor een subdomein.

Dit is geen "redirect" maar een echt custom domain. Wil de eigenaar een oude URL laten doorsturen, dan kan dat met een `_redirects`-regel of een Cloudflare Redirect Rule.

### `_headers`

```text
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(self), microphone=(self), geolocation=()
  Strict-Transport-Security: max-age=31536000; includeSubDomains

/assets/*
  Cache-Control: public, max-age=31536000, immutable
```

- **Geen CSP.** Pakketten mogen code uitvoeren en eigen CSS laden; een strikte CSP zou precies dat breken. De vertrouwensvraag uit [M02](./02-pakketformaat.md) is de grens, niet een header.
- Geen externe fonts, analytics of afbeeldingen in de core; die zijn niet nodig. Pakketcode mag zelf om netwerk vragen.
- Hashed bestanden zijn immutable; `index.html` en `sitemap.xml` kort cachen.

### Routes en redirects

- `/` — hub.
- `/tool/<id>/` — losse **ingebouwde** tool. Pakketools zijn hash-only (`#/tool/<id>`) en hebben geen statische pagina.
- `/pakket/<id>/` — pakketpagina.
- `/speler/`, `/rol/`, `/scherm/`, `/spelleider/`, `/instellingen/`, `/help/`.
- `404.html` — Nederlandse uitleg en een link naar de hub.
- `_redirects` voor koppelbare paden (bijv. `/demo` → `/pakket/demo/`).
- Geen SPA-fallback nodig: elke route bestaat als bestand met een eigen pad; pakketdetails en pakket-tools gebruiken een hash binnen de shell.

## SEO en delen

- Per pagina: unieke `title`, `description`, canonical.
- Open Graph en Twitter-card met een gedeelde 1200×630-afbeelding.
- `sitemap.xml` met de ingebouwde tools en pakketten; pakkettools zijn hash-only en staan er niet in. `robots.txt` verwijst ernaar.
- Eén JSON-LD `WebApplication` op de home: gratis, Nederlandstalig, geen account.
- `lang="nl"`.
- Geen tracking, geen cookies, geen cookiebanner.
- De pagina's moeten ook zonder JavaScript een leesbare titel en uitleg hebben (de app zelf heeft JS nodig; dat staat in een `noscript`).

## Releases

### Versies

- SemVer: `MAJOR.MINOR.PATCH`.
- `MAJOR` bij een breuk in het pakketformaat of een onomkeerbare datamigratie.
- `MINOR` bij nieuwe tools/opties.
- `PATCH` bij fixes.
- De app toont de versie in instellingen en in de voettekst.
- `CHANGELOG.md` met gebruikersgerichte regels, niet alleen commits.

### Artefacten

| Artefact | Waar | Doel |
|----------|------|------|
| Gehoste site | Cloudflare Pages | Gemakkelijk delen, PWA |
| `pq-widm.html` | GitHub Release | Offline, één bestand |
| `pq-widm.zip` | GitHub Release | Site-bestanden voor eigen hosting |
| `pq-widm-tools.zip` | GitHub Release | Losse, offline `offline/<id>/index.html`-bestanden |
| npm-pakket | `@pandaqi/pq-widm` (optioneel) | `npx pq-widm` opent het losse bestand |
| Checksum | Release | Integriteit van het losse bestand |

- Het losse bestand is zelfstandig: geen externe fonts, afbeeldingen of scripts.
- De zip bevat de site en een korte `LEESMIJ.txt`.
- Geen sourcemaps in het publieke artefact.
- De npm-publicatie is optioneel; als hij te veel onderhoud kost, vervalt hij.

### Releaseproces

1. Versie bijwerken in `package.json`, `CHANGELOG.md` en de app.
2. `bun run check` en de handmatige releasegate (M24).
3. Tag `vX.Y.Z` en push.
4. GitHub Release met de artefacten en checksum.
5. De CI deployt het gecontroleerde `dist/`-artifact naar Cloudflare Pages voor de tag/main.
6. Smoke-test op preview en productie.
7. Aankondigen in de changelog/README.

## Smoke-test na deployment

- [ ] `https://widm.pandaqi.com/` geeft 200 en de juiste titel.
- [ ] `Content-Type` van HTML, JS, CSS, fonts en afbeeldingen klopt.
- [ ] De demo start en de timer loopt.
- [ ] De service worker registreert; offline herladen werkt.
- [ ] `/tool/test/`, `/pakket/demo/` en `/rol/` bestaan; een pakket-tool opent via de hub als hash-route.
- [ ] `sitemap.xml` en `robots.txt` zijn bereikbaar.
- [ ] Geen consolefouten en geen mislukte requests.
- [ ] De Open Graph-afbeelding is bereikbaar.
- [ ] De site werkt op een telefoon en op 320 px.
- [ ] De single-file release opent vanaf `file://`.

## Rollback

- Cloudflare Pages bewaart deployments; promotie van de vorige versie is één klik.
- Een mislukte release wordt niet overschreven; eerst terug, dan fixen.
- De tag blijft staan; de changelog vermeldt de rollback.
- Data van gebruikers staat lokaal en wordt niet door een deploy geraakt.

## Privacy en grenzen

- Geen serveropslag, geen accounts, geen analytics.
- Cloudflare verwerkt standaard access logs; dat staat in de privacyuitleg.
- Camera en microfoon werken via HTTPS of `localhost`, niet vanaf `file://`; de gehoste versie is de gebruikelijke route, `localhost` is de lokale ontwikkelroute.
- De single-file versie is de offline belofte; de gehoste versie is het gemak.
- Geen geheimen in de site; de app heeft geen API-keys nodig.

## Acceptatiecriteria

- [ ] De repository is publiek, heeft een licentie, README en een werkende CI.
- [ ] CI draait `bun run check` op elke PR en is groen.
- [ ] CI deployt het gecontroleerde `dist/`-artifact naar Cloudflare Pages vanaf `main`.
- [ ] `widm.pandaqi.com` werkt met HTTPS en een geldig certificaat.
- [ ] Preview-deployments werken per PR.
- [ ] De headers, redirects, 404, sitemap en robots zijn ingesteld; er is bewust geen CSP die pakketcode blokkeert.
- [ ] De smoke-test is gedocumenteerd en geslaagd.
- [ ] Er is een GitHub Release met `pq-widm.html`, `pq-widm.zip`, `pq-widm-tools.zip` en checksums.
- [ ] De rollbackroute is getest.
- [ ] De privacyuitleg noemt Cloudflare-logs en het ontbreken van analytics.
- [ ] De site werkt op een telefoon, een projector en 320 px.

## Risico's

| Risico | Gevolg | Maatregel |
|--------|--------|-----------|
| Een codepakket doet netwerkverkeer | Onverwachte verzoeken | Vertrouwensvraag en een duidelijke leesmij; de core blijft schoon |
| Service worker serveert oud | Verwarrende bugs | Versie in cache, updateprompt |
| Custom domain/DNS fout | Site onbereikbaar | CNAME controleren, SSL-status, rollback |
| Release zonder check | Kapotte avond | CI en de releasechecklist |
| Publieke sourcemaps | Code/servicedetails zichtbaar | Niet meeleveren |
| npm-onderhoud | Extra last | Optioneel houden |

## Open beslissingen

| Vraag | Default |
|-------|---------|
| Subdomein | `widm.pandaqi.com` |
| npm-pakket | Optioneel |
| Analytics | Nee |
| `www` | Nee |
| Shelfgrootte | 182,2 kB gzip gemeten, streefdoel 100 kB. In deze ronde verlagen, het plafond van 200 kB blijft. |

## Relaties

- [M00 — Fundament](./00-fundament.md): naam, licentie en eigenaarschap.
- [M17 — Kwaliteit](./17-kwaliteit.md): de automatische kwaliteitspoort.
- [M24 — Laatste acceptatie](./24-laatste-acceptatie.md): de handmatige releasegate.
- [M19 — Community](./19-community-en-lancering.md): aankondiging en onderhoud.
