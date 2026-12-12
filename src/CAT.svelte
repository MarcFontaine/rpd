<script lang="ts">
import {rigCmd} from './cat';
import {rig, mobileMode} from './state.svelte';
import {showPTT, smartPTT} from './state.svelte';

import Frequency from './cat/Frequency.svelte';
import BFO from './cat/BFO.svelte';
import HID from './hid/HID.svelte';
import PTT from './cat/PTT.svelte';
import TXPower from './cat/txpower/TXPower.svelte';
import Mode from './cat/mode/Mode.svelte';
import Level from './level/Level.svelte';
import AntennaTuner from './cat/AntennaTuner.svelte';

</script>

<div>
  <Frequency {rigCmd}/>
  <HID />
  <PTT {rigCmd} currentPower={rig.power} {showPTT} {smartPTT} />
  <Mode {rigCmd} currentMode={rig.mode} {mobileMode}/>
  <TXPower {rigCmd} currentPower={rig.power} {mobileMode}/>
  <Level />
  <AntennaTuner {rigCmd}/>
  <BFO />
</div>
