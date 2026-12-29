import {setGuiMode, GuiMode} from '../gui';

import {type Action, UI_Button, UI_Dial, btn} from '../ui/action';
import { gui, rig_to_usb_enable, webrtc_channel_enable
  , webserial_enable, rigctld_enable } from '../state.svelte';
import { rig } from '../state.svelte';
import { CMD, prebuild_cmds, toCBOR } from '../rig_to_usb/cmd';
import { sendReport } from '../rig_to_usb/hidraw';
import { sendToWebRTC } from '../webrtc/webrtc';
import { sendSerial } from '../serial';

export function init() {
  keepOnTask = setTimeout(keepOnHandler, 2000);
}

// @ts-ignore
let keepOnTask: ReturnType<typeof setTimeout>;

function keepOnHandler() {
  if ( (webrtc_channel_enable || rig_to_usb_enable) && rig.keepRadioOn) {
    rigCmd({
      cmd: UI_Dial.RawHID,
      bytes: prebuild_cmds.radio_keep_on_10s
    })
  };
  keepOnTask = setTimeout(keepOnHandler, 2000);
}

// TODO: actions that are groups of atomic actions eg query XK852 status
// TODO: rate limiting
// ToDO: periodic ric sync

export function rigCmd(action: Action) {
  guiUpdate(action);
  if (action.cmd === UI_Button.QueryRigStatus) {
    rigCmd(btn(UI_Button.XK852_Status1));
    rigCmd(btn(UI_Button.XK852_Status2));
    return;
  }
  if (rig_to_usb_enable.value) usb(action);
  if (webrtc_channel_enable.value) webrtc(action);
  if (webserial_enable.value) webserial(action);
  if (rigctld_enable.value) {return;}
}

// Needed by frequency ui for fast updates
export function guiUpdate(action: Action) {
  switch (action.cmd) {
    case UI_Dial.SetFrequencyRateLimit:
      gui.frequency = {
	value: action.f
	, time: Date.now ()
      };
    case UI_Dial.SetFrequency:
      gui.frequency = {
	value: action.f
	, time: Date.now ()
      };
      break;
    case UI_Button.TxOn:
      setGuiMode(GuiMode.ConnectedTxOn);
      break;
    case UI_Button.TxOff:
      setGuiMode(GuiMode.Connected);
      break;
    default: return
  };
}

function usb(action: Action) {
  const native = encodeForRigToUsb(action);
  if (native.status === 'success') {
    sendReport(native.data);
    return
  }
  const serial = encodeForSerial(action)
  if (serial.status === 'success') {
    sendReport(
      toCBOR(
	{ cmd: CMD.SendCat,
	  bytes: serial.data
	}
      )
    );
    return
  }
  console.log("usb cmd not supported", action);
}

function webrtc(action: Action) {
  const native = encodeForRigToUsb(action);
  if (native.status === 'success') {
    sendToWebRTC(native.data);
    return
  }
  const serial = encodeForSerial(action)
  if (serial.status === 'success') {
    sendToWebRTC(
      toCBOR(
	{ cmd: CMD.SendCat,
	  bytes: serial.data
	}
      )
    );
    return
  }
  console.log("webrtc cmd not supported", action);
}

function webserial(action: Action) {
  //TODO: Rig on/off via control lines
  const serial = encodeForSerial(action)
  if (serial.status === 'success') {
    sendSerial(serial.data);
    return;
  }
  console.log("serial cmd not supported", action);
}


function encodeForRigToUsb(action: Action): EncodeResult<Uint8Array> {
  switch (action.cmd) {
    case UI_Dial.RawHID:
      return success(action.bytes)
    case UI_Button.RigPowerOn:
      return success(prebuild_cmds.radio_on_10s)
    case UI_Button.RigPowerOff:
      return success(prebuild_cmds.radio_off)
    case UI_Dial.RawSerial:
      return success(toCBOR(
	{ cmd: CMD.SendCat,
	  bytes: action.bytes
	}))
    default:
      return {status: "error"}
  }
}

function encodeForSerial(action: Action): EncodeResult<Uint8Array> {
  switch (action.cmd) {
    case UI_Button.TxOn:  return(encodeSerial('*X1'));
    case UI_Button.TxOff: return(encodeSerial('*X2'));

    case UI_Button.MODE_AME: return(encodeSerial('*I1'));
    case UI_Button.MODE_USB: return(encodeSerial('*I2'));
    case UI_Button.MODE_LSB: return(encodeSerial('*I3'));
    case UI_Button.MODE_CW:  return(encodeSerial('*I5'));
    case UI_Button.MODE_ISB: return(encodeSerial('*I6'));
    case UI_Button.XK852_FSK_LP:  return(encodeSerial('*I7'));
    case UI_Button.XK852_FSK_MID: return(encodeSerial('*I8')); // TODO: check does not work?/timeout
    case UI_Button.XK852_FSK_HP:  return(encodeSerial('*I9'));

    case UI_Button.XK852_Mode_Off:    return(encodeSerial('*S0'));
    case UI_Button.XK852_Mode_RxOnly: return(encodeSerial('*S1'));
    case UI_Button.TX_POWER_Low:      return(encodeSerial('*S2'));
    case UI_Button.TX_POWER_Mid:      return(encodeSerial('*S3'));
    case UI_Button.TX_POWER_Full:     return(encodeSerial('*S4'));

    case UI_Button.TriggerAntennaTuner: return(encodeSerial('*Y '));
    case UI_Button.XK852_Status1: return(encodeSerial('*O1'));
    case UI_Button.XK852_Status2: return(encodeSerial('*O2'));

    case UI_Dial.SetFrequency: return(encodeSerial(setFrequencyCmd(action.f)));
    case UI_Dial.SetFrequencyRateLimit: return(encodeSerial(setFrequencyCmd(action.f)));
    default:
      return {status: "error"}
  }
}

function encodeSerial(cmd: string): EncodeResult<Uint8Array> {
  return {status : 'success', data: toXK852Cmd(cmd)};
}

const encoder = new TextEncoder();
export function toXK852Cmd(cmd: string): Uint8Array {
  const m = encoder.encode(cmd);
  const msg = new Uint8Array(m.length + 2);
  msg[0] = 10; // begin of message : LF
  msg.set(m, 1);
  msg[m.length + 1] = 13; // end of message : CR
  return msg;
}

function setFrequencyCmd(f: number): string {
  let x = Math.round(f / 10);
  if (x < 150000) x = 150000;
  if (x > 3000000) x = 3000000;
  const fstring = String(x).padStart(7, `0000000` );
  const cmd = `*F${fstring}`;
  return cmd;
}

type EncodeSuccess<T> = {
  status: "success";
  data: T;
};

function success<T>(data: T):EncodeSuccess<T> {
  return {status: "success", data: data};
};

type EncodeError = {
  status: "error";
};

type EncodeResult<T> = EncodeSuccess<T> | EncodeError;
