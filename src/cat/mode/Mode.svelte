<script lang="ts">
import {rig, mobileMode} from '../../state.svelte';
import ModeButtons from './ModeButtons.svelte';
import ModeSelect from './ModeSelect.svelte';

let { rigCmd } = $props();
</script>

<div class="mode">
{#if mobileMode.value }
  <ModeSelect {rigCmd}/>
{:else}
  <details style="display: block;width: 100%;">
    <summary>
      <span style="font-size:1em;">
	 Mode: { rig.mode ? rig.mode : "Unknown Mode"}
      </span>
    </summary>
    <ModeButtons {rigCmd}/>
  </details>
{/if}
</div>
<style>

.mode {
  display:flex;
  flex-direction: row;
  width: 100%;
}
</style>
