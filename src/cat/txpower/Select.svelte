<script lang="ts">
import {btn, UI_Button} from '../../ui/actions';
let { rigCmd, currentPower } = $props();

// Does not work
//let selected = $derived(currentPower);

let selected = $derived(null);

</script>

<select
  bind:value={selected}
  onchange={() => {
    if (selected !== null) rigCmd(btn(selected));
    }
  }
>
  <option value={null} selected disabled hidden>
    Unknown power mode
  </option>
  <option value={UI_Button.XK852_Mode_Off} > Off </option>
  <option value={UI_Button.XK852_Mode_RxOnly} > Receive Only </option>
  <option value={UI_Button.TX_POWER_Low} > Low Power </option>
  <option value={UI_Button.TX_POWER_Mid} > Medium Power </option>
  <option value={UI_Button.TX_POWER_Full} > Full Power </option>
</select>

<style>
select {
/*  appearance: none;
  -webkit-appearance: none;
  width: 100%;
*/
  font-size:1em;
/*
  padding: 12px;
  border: 1px solid #ccc;
  border-radius: 8px;
  background-color: white;
  min-height: 48px;
*/
}
</style>
