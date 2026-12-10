<script lang="ts">
import {rig, mobileMode} from '../../state.svelte';
import TXPowerButtons from './Buttons.svelte';
import TXPowerSelect from './Select.svelte';

let { rigCmd } = $props();
</script>

<div class="txpower">
{#if mobileMode.value }
  <TXPowerSelect {rigCmd}/>
{:else}
  <details style="display: block;width: 100%;">
  <summary>
    <span style="font-size:1em;">
      Transmit Power: { rig.power ? rig.power : "Unknown Power"}
    </span>
  </summary>
  <TXPowerButtons {rigCmd}/>
</details>
{/if}
</div>

<style>
.txpower {
  display:flex;
  flex-direction: row;
  width: 100%;
}
</style>
