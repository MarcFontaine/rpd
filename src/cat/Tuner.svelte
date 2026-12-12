<script lang="ts">
import {showAntennaTuner} from '../state.svelte';
import {btn, UI_Button} from '../../ui/actions';

let { rigCmd } = $props();
</script>

{#if showAntennaTuner}
<div>
  <button>
    onclick={() => rigCmd(btn(UI_Button.TriggerAntennaTuner))}
  >
    Start Antenna Tuning
  </button>
</div>
{/if}
