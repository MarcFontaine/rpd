<script lang="ts">
import {showAntennaTuner} from '../state.svelte';
import {btn, UI_Button} from '../ui/actions';

let { rigCmd } = $props();
</script>

{#if showAntennaTuner.value}
<div>
  <button style="font-size:1em;"
    onclick={() => rigCmd(btn(UI_Button.TriggerAntennaTuner))}
  >
    Start Antenna Auto Tuner
  </button>
</div>
{/if}
