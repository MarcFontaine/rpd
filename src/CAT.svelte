<script lang="ts">
import {rigCmd} from './cat';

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
  <HID {rigCmd}/>
  <PTT {rigCmd}/>
  <Mode {rigCmd}/>
  <TXPower {rigCmd}/>
  <Level {rigCmd}/>
  <AntennaTuner {rigCmd}/>
  <BFO {rigCmd}/>
</div>
