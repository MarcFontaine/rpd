<script lang="ts">
import { toXK852Cmd } from '../cat';
import { type Cmd, CMD, prebuild_cmds, toCBOR } from './cmd';
import { rigCmd } from '../rig/xk852';
import { UI_Dial } from '../ui/action';

let radioOnTimeOut = $state(3600);

function sendRawHID(bytes: Uint8Array) {
  rigCmd({
    cmd: UI_Dial.RawHID,
    bytes: bytes
  });
}

</script>
<div>
  <h3>
  RigToUsb Test
  </h3>
<div>
  <div>
    <button
      onclick={() => {sendRawHID(prebuild_cmds.led_on);}}
    >
    LED ON
    </button>
    <button
      onclick={() => {sendRawHID(prebuild_cmds.led_off);}}
    >
    LED OFF
    </button>
    <button
      onclick={() => {sendRawHID(prebuild_cmds.led_blink_1s);}}
    >
    LED Blink
    </button>
  </div>
  <div>
  <button
    onclick={() => { sendRawHID(toCBor(
      {
        cmd: CMD.SendCat,
	bytes: toXK852Cmd("*O1")
      }))
    }
    }
  >
  Cat query status
  </button>
  </div>
  <button
      onclick={() => { sendRawHID(prebuild_cmds.radio_off);}}
    >
      Radio Off
    </button>
    <button
      onclick={() => { sendRawHID(toCBor(
	{
	  cmd: CMD.RadioOn,
	  timeout_ms: radioOnTimeOut * 1000
	}))
      }
      }
    >
    Radio On With Timeout
    </button>
    Timeout: <input type="number" min="10" max="36000" bind:value={radioOnTimeOut} /> Seconds
  </div>
<div>
  All prebuild CMDs
  <br>
  <ul>
  {#each Object.entries(prebuild_cmds) as [name, cmd] (name)}
    <li>
      <button
	onclick={() => {sendRawHID(cmd);}}
	>
      {name}
      </button>
    </li>
  {/each}
</ul>
</div>
</div>
