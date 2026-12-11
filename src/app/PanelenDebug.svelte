<script lang="ts">
  import Paneel from "./Paneel.svelte";

  // Alleen voor de browserproef met ?panelen-debug=1.
  const gelijkTitel = "Test resultaten";
  const gelijkBoven = "Test · resultaten";
  const andersTitel = "Een aparte titel";
  const andersBoven = "Iets anders";
  const gelijkInhoud = "Inhoud van het paneel.";
  const andersInhoud = "Nog meer inhoud.";
</script>

<div class="panelen-debug">
  <Paneel
    paneelId="e2e-paneel-gelijk"
    titel={gelijkTitel}
    boven={gelijkBoven}
  >
    <p>{gelijkInhoud}</p>
  </Paneel>
  <Paneel
    paneelId="e2e-paneel-anders"
    titel={andersTitel}
    boven={andersBoven}
  >
    <p>{andersInhoud}</p>
  </Paneel>
</div>
