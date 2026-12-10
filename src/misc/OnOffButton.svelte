<script lang="ts">
//TODO OnOff should go into <Cat>
import { showOnOffButton, rig } from '../state.svelte';
import {rigCmd} from '../cat';
import {UI_Button, btn} from '../ui/actions';

</script>

{#if showOnOffButton.value}
<div>
  <button
    onclick={() => {
      rig.keepRadioOn = false;
      rigCmd(btn(UI_Button.RigPowerOff));
    }}
  >
    Turn the Radio Off
  </button>
</div>
<div>
  <button
    onclick={() => {
      rig.keepRadioOn = true
      rigCmd(btn(UI_Button.RigPowerOn));
    }}
    >
    Turn the Radio On
  </button>
</div>
{/if}
