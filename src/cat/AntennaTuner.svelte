<script lang="ts">
import {showAntennaTuner} from '../state.svelte';
import {ui_action} from '../cat';
import {btn, UI_Button} from '../ui/actions';
</script>

{#if showAntennaTuner.value}
<div>
  <button style="font-size:1em;"
    onclick={() => ui_action(btn(UI_Button.TriggerAntennaTuner))}
  >
    Start Antenna Auto Tuner
  </button>
</div>
{/if}
