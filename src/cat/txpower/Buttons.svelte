<script lang="ts">
  import {btn, UI_Button} from '../../ui/actions';

let { rigCmd } = $props();
</script>
<div class="grid-container">
  <button
    onclick={()=>rigCmd(btn(UI_Button.XK852_Mode_Off))}
    >
  Off
</button>

  <button
    onclick={()=>rigCmd(btn(UI_Button.XK852_Mode_RxOnly))}
    >
  Receive Only
</button>

  <button
    onclick={()=>rigCmd(btn(UI_Button.TX_POWER_Low))}
    >
  TX Low Power
</button>

  <button
    onclick={()=>rigCmd(btn(UI_Button.TX_POWER_Mid))}
    >
  TX Medium Power
</button>

  <button
    onclick={()=>rigCmd(btn(UI_Button.TX_POWER_Full))}
    >
  TX Full Power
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
