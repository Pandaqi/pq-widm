<script lang="ts">
  import { BRAND } from "../brand";
  import {
    beschikbareTalen,
    huidigeTaal,
    t,
    type BerichtSleutel,
  } from "../core/i18n";
  import type { Modus } from "../core/modus";
  import type { ToolMeta } from "../core/types";
  import { toolNaam } from "../tools/meta-teksten";
  import { rolUrl, type Rol } from "./rol";
  import { linkVoor, volgLink } from "./router";
  import type { Route } from "./routes";
  import Icoon from "./Icoon.svelte";
  import ToolIcoon from "./ToolIcoon.svelte";
  import type { IcoonNaam } from "./iconen";

  interface Props {
    rol: Rol;
    modus: Modus;
    modusNaam: string;
    actieveOpdracht?: string;
    route: Route;
    quickAccess: string[];
    builtins: ToolMeta[];
    onVerlaat: () => void;
    onTaal: (code: string) => void;
  }

  let {
    rol,
    modus,
    modusNaam,
    actieveOpdracht = "",
    route,
    quickAccess,
    builtins,
    onVerlaat,
    onTaal,
  }: Props = $props();

  let menuOpen = $state(false);

  const MODUS_TEKST: Record<Modus, BerichtSleutel> = {
    start: "modus.start",
    editen: "modus.editen",
    spelen: "modus.spelen",
    afterparty: "modus.afterparty",
  };
  const VERLAAT_TEKST: Record<Modus, BerichtSleutel> = {
    start: "modus.start",
    editen: "modus.verlaat.editen",
    spelen: "modus.verlaat.spelen",
    afterparty: "modus.verlaat.afterparty",
  };
  const ROL_TEKST: Record<Rol, BerichtSleutel> = {
    spelleider: "rol.spelleider",
    speler: "rol.speler",
    scherm: "rol.scherm",
  };
  const MODUS_ICOON: Record<Modus, IcoonNaam> = {
    start: "thuis",
    editen: "potlood",
    spelen: "play",
    afterparty: "trofee",
  };

  const ROUTE_HUB: Route = { naam: "hub" };
  const ROUTE_EDITOR: Route = { naam: "editor" };
  const ROUTE_THEMA: Route = { naam: "thema" };
  const ROUTE_SETTINGS: Route = { naam: "instellingen" };

  $effect(() => {
    if (!menuOpen) return;
    const sluit = (event: KeyboardEvent): void => {
      if (event.key === "Escape") menuOpen = false;
    };
    window.addEventListener("keydown", sluit);
    return () => window.removeEventListener("keydown", sluit);
  });

  function volgEnSluit(event: MouseEvent, doel: Route): void {
    menuOpen = false;
    volgLink(event, doel);
  }

  function wisselTaal(event: Event): void {
    onTaal((event.currentTarget as HTMLSelectElement).value);
    menuOpen = false;
  }
</script>

<header class="site-header">
  <a
    class="merk"
    href={linkVoor(ROUTE_HUB)}
    onclick={(event) => volgEnSluit(event, ROUTE_HUB)}
    aria-label={t("app.home", { naam: BRAND.name })}
  >
    <span class="merk-teken" aria-hidden="true"><ToolIcoon id="mol" maat={22} /></span>
    <span class="merk-tekst">PQ <span>WIDM</span></span>
  </a>
  <span
    class="modus-chip modus-chip--{modus}"
    title={t("modus.context", {
      modus: t(MODUS_TEKST[modus]),
      naam: modusNaam,
    })}
    aria-label={t("modus.context", {
      modus: t(MODUS_TEKST[modus]),
      naam: modusNaam,
    })}
  >
    <span class="modus-icoon" aria-hidden="true"
      ><Icoon naam={MODUS_ICOON[modus]} maat={14} /></span
    >
    <span class="modus-rol">{t(ROL_TEKST[rol])}</span>
    <span class="modus-label">{t(MODUS_TEKST[modus])}</span>
    {#if modus === "spelen" && actieveOpdracht}
      <span class="modus-opdracht">· {actieveOpdracht}</span>
    {/if}
  </span>
  <span class="taal-kiezer">
    <select
      aria-label={t("app.nav.taal")}
      value={huidigeTaal()}
      onchange={(event) =>
        onTaal((event.currentTarget as HTMLSelectElement).value)}
    >
      {#each beschikbareTalen() as taal (taal.code)}
        <option value={taal.code}>{taal.naam}</option>
      {/each}
    </select>
  </span>
  <button
    class="menu-knop"
    type="button"
    aria-expanded={menuOpen}
    aria-controls="hoofdmenu"
    onclick={() => (menuOpen = !menuOpen)}
  >
    <Icoon naam={menuOpen ? "kruis" : "menu"} maat={18} />
    {t("app.menu")}
  </button>
  {#if rol === "spelleider"}
    <nav
      id="hoofdmenu"
      class="site-nav"
      class:open={menuOpen}
      aria-label={t("app.nav.label")}
    >
      <a
        href={linkVoor(ROUTE_HUB)}
        onclick={(event) => volgEnSluit(event, ROUTE_HUB)}
        aria-current={route.naam === "hub" ? "page" : undefined}
      ><Icoon naam="thuis" maat={16} />{t("app.nav.hub")}</a>
      {#if modus !== "start"}
        <button
          class="nav-verlaat"
          type="button"
          onclick={() => {
            menuOpen = false;
            onVerlaat();
          }}
        ><Icoon naam="kruis" maat={16} />{t(VERLAAT_TEKST[modus])}</button>
      {/if}
      {#if __PQ_EDITOR__ && modus !== "spelen" && modus !== "afterparty"}
        <a
          href={linkVoor(ROUTE_EDITOR)}
          onclick={(event) => volgEnSluit(event, ROUTE_EDITOR)}
          aria-current={route.naam === "editor" ? "page" : undefined}
        ><Icoon naam="potlood" maat={16} />{t("app.nav.editor")}</a>
      {/if}
      {#each quickAccess as id (id)}
        {@const snel = builtins.find((tool) => tool.id === id)}
        {#if snel}
          <a
            href={linkVoor({ naam: "tool", id })}
            onclick={(event) => volgEnSluit(event, { naam: "tool", id })}
            aria-current={route.naam === "tool" && route.id === id ? "page" : undefined}
          ><ToolIcoon id={id} maat={16} />{toolNaam(id)}</a>
        {/if}
      {/each}
      <a
        class="extern"
        href={BRAND.docs}
        target="_blank"
        rel="noreferrer"
        aria-current={route.naam === "help" ? "page" : undefined}
      ><Icoon naam="help" maat={16} />{t("app.nav.help")}</a>
      {#if __PQ_THEMA__}
        <a
          href={linkVoor(ROUTE_THEMA)}
          onclick={(event) => volgEnSluit(event, ROUTE_THEMA)}
          aria-current={route.naam === "thema" ? "page" : undefined}
        ><Icoon naam="palet" maat={16} />{t("app.nav.thema")}</a>
      {/if}
      <a
        href={linkVoor(ROUTE_SETTINGS)}
        onclick={(event) => volgEnSluit(event, ROUTE_SETTINGS)}
        aria-current={route.naam === "instellingen" ? "page" : undefined}
      ><Icoon naam="instellingen" maat={16} />{t("app.nav.settings")}</a>
      <label class="taal-menu">
        <span>{t("app.nav.taal")}</span>
        <select
          aria-label={t("app.nav.taal")}
          value={huidigeTaal()}
          onchange={wisselTaal}
        >
          {#each beschikbareTalen() as taal (taal.code)}
            <option value={taal.code}>{taal.naam}</option>
          {/each}
        </select>
      </label>
    </nav>
  {:else}
    <nav
      id="hoofdmenu"
      class="site-nav"
      class:open={menuOpen}
      aria-label={t("rol.label")}
    >
      <span class="rol-badge">
        {rol === "speler" ? t("rol.speler") : t("rol.scherm")}
      </span>
      <a
        href={rolUrl(
          rol === "speler" ? { naam: "speler" } : { naam: "scherm" },
          rol,
        )}
        onclick={() => (menuOpen = false)}
      ><Icoon naam="oog" maat={16} />{rol === "speler"
          ? t("rol.mijnRol")
          : t("rol.naarScherm")}</a>
      <a href={BRAND.docs} target="_blank" rel="noreferrer"
        ><Icoon naam="help" maat={16} />{t("app.nav.help")}</a>
      <label class="taal-menu">
        <span>{t("app.nav.taal")}</span>
        <select
          aria-label={t("app.nav.taal")}
          value={huidigeTaal()}
          onchange={wisselTaal}
        >
          {#each beschikbareTalen() as taal (taal.code)}
            <option value={taal.code}>{taal.naam}</option>
          {/each}
        </select>
      </label>
    </nav>
  {/if}
</header>

<style>
  .taal-menu {
    display: none;
  }

  @media (max-width: 720px) {
    .taal-menu {
      display: grid;
      gap: 0.3rem;
      padding: 0.55rem 0.7rem;
      color: var(--thema-tekst-zwak);
      font-size: 0.8rem;
    }

    .taal-menu select {
      min-height: 2.75rem;
      padding: 0.4rem 0.5rem;
      border: 1px solid var(--thema-lijn);
      border-radius: 0.45rem;
      background: var(--thema-paneel-2);
      color: var(--thema-tekst);
      font: inherit;
    }
  }
</style>
