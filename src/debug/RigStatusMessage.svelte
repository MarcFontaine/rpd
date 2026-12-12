<script lang="ts">
import {rig} from '../state.svelte';
import {btn, UI_Button} from '../ui/actions';

let { rigCmd } = $props();

const formatter = new Intl.DateTimeFormat('en-US',{
  hourCycle: 'h24',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  fractionalSecondDigits: 3
  });

</script>

<div>
  <span>
    <button onclick={() => rigCmd(btn(UI_Button.QueryRigStatus))}>
      Sync RigStatus
    </button>
  </span>
  <pre>last: {rig.returnMsg ? rig.returnMsg : "not available"}</pre>
  <pre>prev: {rig.returnMsg2 ? rig.returnMsg2 : "not available"}</pre>
</div>
