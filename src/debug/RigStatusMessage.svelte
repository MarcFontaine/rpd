<script lang="ts">
import {rig} from '../state.svelte';
import {ui_action} from '../cat';
import {btn, UI_Button} from '../ui/actions';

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
    <button onclick={() => ui_action(btn(UI_Button.QueryRigStatus))}>
      Sync RigStatus
    </button>
  </span>
  <pre>last: {rig.returnMsg}</pre>
  <pre>prev: {rig.returnMsg2}</pre>
</div>
