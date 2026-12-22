<script lang="ts">
  import { t } from "../core/i18n";
  import { rolUrl, type Rol } from "./rol";
  import "./teksten/sessie";
  import "./teksten/sessie-en-lader";

  interface Props {
    rol: Exclude<Rol, "spelleider">;
  }

  let { rol }: Props = $props();

  let rolNaam = $derived(
    rol === "speler" ? t("rol.speler") : t("rol.scherm"),
  );
  let doel = $derived(
    rol === "speler"
      ? { route: { naam: "speler" } as const, label: t("rol.naarSpeler") }
      : { route: { naam: "scherm" } as const, label: t("rol.naarScherm") },
  );
</script>

<section class="placeholder rol-guard" aria-labelledby="rol-kop">
  <header class="pagina-toneel op-nacht">
    <span class="meta">{t("rol.label")} · {rolNaam}</span>
    <h1 id="rol-kop">{t("rol.geenToegang.titel")}</h1>
    <p>{t("rol.geenToegang.tekst", { rol: rolNaam })}</p>
  </header>
  <div class="acties">
    <a class="knop knop--primair" href={rolUrl(doel.route, rol)}>
      {doel.label}
    </a>
  </div>
</section>
