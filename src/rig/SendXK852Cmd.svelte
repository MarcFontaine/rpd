<script lang="ts">
import { UI_Dial } from '../ui/actions';
import { toXK852Cmd } from './xk852';

let { rigCmd } = $props();

let cmd=$state('')
</script>

<div>
<span style="font-size:1em;">
  <input style="font-size:1em;" type="text" bind:value={cmd}>
  <button
    style="font-size:1em;"
    onclick={
	  () => rigCmd( {cmd: UI_Dial.RawSerial, bytes: toXK852Cmd(cmd) })
    }
    >
    SEND XK852 COMMAND : {cmd}
  </button>
</span>
</div>
