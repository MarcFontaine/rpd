<script lang="ts">
import { showOnOffButton, rig } from '../state.svelte';
import {ui_action} from '../cat';
import {UI_Button, btn} from '../ui/actions';

</script>

{#if showOnOffButton.value}
<div>
  <button
    onclick={() => {
      rig.keepRadioOn = false;
      ui_action(btn(UI_Button.RigPowerOff));
    }}
  >
    Turn the Radio Off
  </button>
</div>
<div>
  <button
    onclick={() => {
      rig.keepRadioOn = true
      ui_action(btn(UI_Button.RigPowerOn));
    }}
    >
    Turn the Radio On
  </button>
</div>
{/if}
