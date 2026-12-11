<script lang="ts">
  import { t } from "../core/i18n";
  import type {
    HoofdkwartierDefinitie,
    HoofdkwartierInstellingen,
    HoofdkwartierSessie,
  } from "../core/hoofdkwartier";

  interface Props {
    definitie: HoofdkwartierDefinitie;
    sessie: HoofdkwartierSessie;
    onInstellingen: (
      toolId: string,
      wijziging: Partial<HoofdkwartierInstellingen>,
    ) => void;
  }

  let { definitie, sessie, onInstellingen }: Props = $props();
</script>

            <details class="hq-instellingen">
              <summary>{t("hoofdkwartier.paneel.instellingen")}</summary>
              <div class="hq-form">
                <label>
                  {t("hoofdkwartier.paneel.kolommen")}
                  <input
                    type="number"
                    min="0"
                    value={sessie.state.instellingen.kolommen}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        kolommen: Number((event.currentTarget as HTMLInputElement).value),
                      })}
                  />
                </label>
                <label>
                  {t("hoofdkwartier.paneel.tegel")}
                  <select
                    value={sessie.state.instellingen.tegel}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        tegel: (event.currentTarget as HTMLSelectElement).value,
                      })}
                  >
                    <option value="klein">{t("hoofdkwartier.paneel.klein")}</option>
                    <option value="normaal">{t("hoofdkwartier.paneel.normaal")}</option>
                    <option value="groot">{t("hoofdkwartier.paneel.groot")}</option>
                    <option value="vol">{t("hoofdkwartier.paneel.vol")}</option>
                  </select>
                </label>
                <label class="hq-vink">
                  <input
                    type="checkbox"
                    checked={sessie.state.instellingen.toonLabels}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        toonLabels: (event.currentTarget as HTMLInputElement).checked,
                      })}
                  />
                  {t("hoofdkwartier.paneel.toonLabels")}
                </label>
                <label class="hq-vink">
                  <input
                    type="checkbox"
                    checked={sessie.state.instellingen.toonKlok}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        toonKlok: (event.currentTarget as HTMLInputElement).checked,
                      })}
                  />
                  {t("hoofdkwartier.paneel.toonKlok")}
                </label>
                <label class="hq-vink">
                  <input
                    type="checkbox"
                    checked={sessie.state.instellingen.toonStatus}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        toonStatus: (event.currentTarget as HTMLInputElement).checked,
                      })}
                  />
                  {t("hoofdkwartier.paneel.toonStatus")}
                </label>
                <label class="hq-vink">
                  <input
                    type="checkbox"
                    checked={sessie.state.instellingen.opnemen}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        opnemen: (event.currentTarget as HTMLInputElement).checked,
                      })}
                  />
                  {t("hoofdkwartier.paneel.opnemenAan")}
                </label>
                <label class="hq-vink">
                  <input
                    type="checkbox"
                    checked={sessie.state.instellingen.indicator}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        indicator: (event.currentTarget as HTMLInputElement).checked,
                      })}
                  />
                  {t("hoofdkwartier.paneel.indicator")}
                </label>
                <label class="hq-vink">
                  <input
                    type="checkbox"
                    checked={sessie.state.instellingen.chat}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        chat: (event.currentTarget as HTMLInputElement).checked,
                      })}
                  />
                  {t("hoofdkwartier.paneel.chatAan")}
                </label>
                <label class="hq-vink">
                  <input
                    type="checkbox"
                    checked={sessie.state.instellingen.notities}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        notities: (event.currentTarget as HTMLInputElement).checked,
                      })}
                  />
                  {t("hoofdkwartier.paneel.toonNotities")}
                </label>
                <label class="hq-vink">
                  <input
                    type="checkbox"
                    checked={sessie.state.instellingen.opslag}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        opslag: (event.currentTarget as HTMLInputElement).checked,
                      })}
                  />
                  {t("hoofdkwartier.paneel.opslag")}
                </label>
                <label class="hq-vink">
                  <input
                    type="checkbox"
                    checked={sessie.state.instellingen.video}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        video: (event.currentTarget as HTMLInputElement).checked,
                      })}
                  />
                  {t("hoofdkwartier.paneel.videoAan")}
                </label>
                <label class="hq-vink">
                  <input
                    type="checkbox"
                    checked={sessie.state.instellingen.audio}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        audio: (event.currentTarget as HTMLInputElement).checked,
                      })}
                  />
                  {t("hoofdkwartier.paneel.audioAan")}
                </label>
                <label class="hq-vink">
                  <input
                    type="checkbox"
                    checked={sessie.state.instellingen.zelfkiezen}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        zelfkiezen: (event.currentTarget as HTMLInputElement).checked,
                      })}
                  />
                  {t("hoofdkwartier.paneel.zelfKiezen")}
                </label>
                <label class="hq-vink">
                  <input
                    type="checkbox"
                    checked={sessie.state.instellingen.raster}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        raster: (event.currentTarget as HTMLInputElement).checked,
                      })}
                  />
                  {t("hoofdkwartier.paneel.raster")}
                </label>
                <label>
                  {t("hoofdkwartier.paneel.welkom")}
                  <input
                    type="text"
                    value={sessie.state.instellingen.welkom}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        welkom: (event.currentTarget as HTMLInputElement).value,
                      })}
                  />
                </label>
                <label>
                  {t("hoofdkwartier.view.kwaliteit")}
                  <select
                    value={sessie.state.instellingen.kwaliteit}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        kwaliteit: (event.currentTarget as HTMLSelectElement).value,
                      })}
                  >
                    <option value="360p">360p</option>
                    <option value="480p">480p</option>
                    <option value="720p">720p</option>
                    <option value="1080p">1080p</option>
                    <option value="eigen">{t("media.hq.eigen")}</option>
                  </select>
                </label>
                {#if sessie.state.instellingen.kwaliteit === "eigen"}
                  <label>
                    {t("hoofdkwartier.view.video")} {t("media.hq.breedte")}
                    <input
                      type="number"
                      min="1"
                      value={sessie.state.instellingen.breedte}
                      onchange={(event) =>
                        onInstellingen(definitie.toolId, {
                          breedte: Number((event.currentTarget as HTMLInputElement).value),
                        })}
                    />
                  </label>
                  <label>
                    {t("media.hq.hoogte")}
                    <input
                      type="number"
                      min="1"
                      value={sessie.state.instellingen.hoogte}
                      onchange={(event) =>
                        onInstellingen(definitie.toolId, {
                          hoogte: Number((event.currentTarget as HTMLInputElement).value),
                        })}
                    />
                  </label>
                {/if}
                <label>
                  Fps
                  <input
                    type="number"
                    min="1"
                    value={sessie.state.instellingen.fps}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        fps: Number((event.currentTarget as HTMLInputElement).value),
                      })}
                  />
                </label>
                <label>
                  {t("hoofdkwartier.paneel.maxTekens")}
                  <input
                    type="number"
                    min="0"
                    value={sessie.state.instellingen.maxTekens}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        maxTekens: Number((event.currentTarget as HTMLInputElement).value),
                      })}
                  />
                </label>
                <label>
                  {t("hoofdkwartier.paneel.geschiedenis")}
                  <input
                    type="number"
                    min="0"
                    value={sessie.state.instellingen.geschiedenis}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        geschiedenis: Number((event.currentTarget as HTMLInputElement).value),
                      })}
                  />
                </label>
                <label>
                  {t("hoofdkwartier.paneel.maxOpnames")}
                  <input
                    type="number"
                    min="0"
                    value={sessie.state.instellingen.maxOpnames}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        maxOpnames: Number((event.currentTarget as HTMLInputElement).value),
                      })}
                  />
                </label>
                <label>
                  {t("media.hq.maxDuur")}
                  <input
                    type="number"
                    min="0"
                    value={Math.round(sessie.state.instellingen.maxDuur / 1000)}
                    onchange={(event) =>
                      onInstellingen(definitie.toolId, {
                        maxDuur:
                          Number((event.currentTarget as HTMLInputElement).value) * 1000,
                      })}
                  />
                </label>
              </div>
            </details>
