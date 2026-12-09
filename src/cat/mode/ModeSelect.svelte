<script lang="ts">
  import {ui_action} from '../../cat';
  import {UI_Button, btn} from '../../ui/actions';

  let selected = $derived(rig.mode);

</script>

<select
  bind:value={selected}
  onchange={() => {
    if (selected !== null) ui_action(btn(selected));
    }
  }
>
  <option value={null} selected disabled hidden>
    Unknown mode
  </option>
  <option value={UI_Button.MODE_AME} > AME </option>
  <option value={UI_Button.MODE_USB} > USB </option>
  <option value={UI_Button.MODE_LSB} > LSB </option>
  <option value={UI_Button.MODE_CW} > CW </option>
  <option value={UI_Button.MODE_ISB} > ISB </option>
  <option value={UI_Button.XK852_FSK_LP} > FSK Low Power </option>
  <option value={UI_Button.XK852_FSK_MID} > FSK Medium Power </option>
  <option value={UI_Button.XK852_FSK_HP} > FSK High Power </option>
</select>

<style>
select {
  font-size:1em;
  line-height: 2;
  padding: 0px;
  border: 0px solid #ccc;
  border-radius: 0px;
  background-color: white;
}
</style>
