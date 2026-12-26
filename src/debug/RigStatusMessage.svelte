<script lang="ts">
import {rig} from '../state.svelte';
import {btn, UI_Button} from '../ui/action';

let { rigCmd } = $props();

const formatter = new Intl.DateTimeFormat('en-US',{
  hourCycle: 'h24',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  fractionalSecondDigits: 3
  });

  const decoder = new TextDecoder();
</script>

<div>
  <span>
    <button onclick={() => rigCmd(btn(UI_Button.QueryRigStatus))}>
      Sync RigStatus
    </button>
  </span>
  <pre>last: {rig.returnMsg ? decoder.decode(rig.returnMsg) : "not available"}</pre>
  <pre>prev: {rig.returnMsg2 ? decoder.decode(rig.returnMsg2) : "not available"}</pre>
</div>
