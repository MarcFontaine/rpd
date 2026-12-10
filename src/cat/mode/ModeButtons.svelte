<script lang="ts">
  import {btn, UI_Button} from '../../ui/actions';

  let { rigCmd } = $props();
</script>
<div class="grid-container">
<button onclick={() => rigCmd(btn(UI_Button.MODE_AME))} >
  AME
</button>

<button onclick={() => rigCmd(btn(UI_Button.MODE_USB))} >
  USB
</button>

<button onclick={() => rigCmd(btn(UI_Button.MODE_LSB))} >
  LSB
</button>

<button onclick={() => rigCmd(btn(UI_Button.MODE_CW))} >
  CW
</button>

<button onclick={() => rigCmd(btn(UI_Button.MODE_ISB))} >
  ISB
</button>

<button onclick={() => rigCmd(btn(UI_Button.XK852_FSK_LP))} >
  FSK Low Power
</button>

<button onclick={() => rigCmd(btn(UI_Button.XK852_FSK_MID))} >
  FSK Medium Power
</button>

<button onclick={() => rigCmd(btn(UI_Button.XK852_FSK_HP))} >
  FSK High Power
</button>
</div>

<style>
button {
 font-size:1em;
}
.grid-container {
  display: grid;
  width: 100%;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}
</style>
