<script lang="ts">
import { XK852Power } from '../types';
import {btn, UI_Button} from '../ui/actions';

let { rigCmd, currentPower, showPTT, smartPTT } = $props();

let isSafe = $derived(
   (  currentPower == XK852Power.Low
   || currentPower == XK852Power.Mid
   || currentPower == XK852Power.Full
   )
//  && isAmateurBand(rig.Frequency)
);

let isDisabled = $derived( smartPTT.value && !isSafe) ;

function setTxOn() { rigCmd(btn(UI_Button.TxOn))}
function setTxOff() { rigCmd(btn(UI_Button.TxOff))}
</script>

{#if showPTT.value}
<div class="ptt">
  <button class={{ isDisabled }} style="width:40%; font-size:1em;"
    onpointerdown={setTxOn}
    onpointerup={setTxOff}
    onpointercancel={setTxOff}
    oncontextmenu={e => {e.preventDefault; e.stopPropagation} }
    >
    PTT
  </button>
  <div style="width:10%"></div>
  <button class={{ isDisabled }} style="width:10%; font-size:1em;"
    onclick={setTxOn}
  >
    TX ON
  </button>
  <div style="width:10%"></div>
  <button style="width:30%; font-size:1em;"
    onclick={setTxOff}
  >
    TX OFF
  </button>

</div>
{/if}

<style>
.ptt {
  display:flex;
  flex-direction: row;
  width: 100%;
  -webkit-touch-callout: none;
  -webkit-user-select: none;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.isDisabled {
  opacity: 0.6;
  cursor: not-allowed;
}

</style>
