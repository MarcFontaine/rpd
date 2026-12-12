<script lang="ts">
import ModeButtons from './ModeButtons.svelte';
import ModeSelect from './ModeSelect.svelte';

let { rigCmd, currentMode, mobileMode } = $props();
</script>

<div class="mode">
{#if mobileMode.value }
  <ModeSelect {rigCmd} {currentMode}/>
{:else}
  <details style="display: block;width: 100%;">
    <summary>
      <span style="font-size:1em;">
	 Mode: { currentMode ? currentMode : "Unknown Mode"}
      </span>
    </summary>
    <ModeButtons {rigCmd} {currentMode}/>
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
