import {sendCmdCallback, demoMode, rigSyncInterval} from './state.svelte';
import {type CmdType} from './state.svelte';
import {setReturnMsg} from './setXK852Status';
import {type Action} from './ui/actions';
import * as XK852 from './rig/xk852';

const encoder = new TextEncoder();

const minSendCmdDelay = 150; // ms
let sendCmdTimeOut : ReturnType<typeof setTimeout> | null = null;

export function sendRateLimitedCmd(c:CmdType) {
  if (Date.now() - latestSendCmdTime > minSendCmdDelay) {
    if (sendCmdTimeOut) clearTimeout(sendCmdTimeOut)
    sendCmdTimeOut = null;
    sendCmd(c);
  }
  else {
    if (sendCmdTimeOut) clearTimeout(sendCmdTimeOut);
    sendCmdTimeOut = setTimeout(() => sendCmd(c), minSendCmdDelay);
  }
}

var syncRigDeamonId:number = 0

export function syncRigDeamon() {
  syncRigDeamonId++;
  syncRigDeamonWorker(syncRigDeamonId);
}

function syncRigDeamonWorker(id:number) {
  if ( rigSyncInterval.value != 0
      && id == syncRigDeamonId ) {
    setTimeout(syncRigDeamonWorker, 1000 * rigSyncInterval.value, id);
    // TODO
    //syncRig();
  }
}

export let latestSendCmdTime = Date.now ();

export function sendCmd(cmd: CmdType) {
  latestSendCmdTime = Date.now ();
  if (!demoMode.value) {
    sendCmdCallback(cmd);
  } else  {
    // TODO: setReturnMsg only parses status reports
    setReturnMsg(cmd.xk852String);
  }
}

export function toCmd(cmd: string) {
  return (toCmdTimeout(cmd, 300))
};

function toCmdTimeout(cmd: string, timeout:number) {
  setReturnMsg('...wait...');
  return (
    { xk852String: cmd
    , xk852serialNative: toXK852Cmd(cmd)
    , rigctld: toRigctld(cmd)
    , timeout: timeout
    });
}
/**
 * Format XK852
* @param {string} cmd the command string
* @return {Uint8Array} the XK852 command bytes
*/

export function toXK852Cmd(cmd: string): Uint8Array {
  const m = encoder.encode(cmd);
  const msg = new Uint8Array(m.length + 2);
  msg[0] = 10; // begin of message : LF
  msg.set(m, 1);
  msg[m.length + 1] = 13; // end of message : CR
  return msg;
}

// Some commands may time-out because the XK852 needs its time
// for example transition from power mode rx-only to tx
// send command exprecting 10 return chars:
// +\send_cmd_rx \0x0a\0x2a\0x4f\0x31\0x0d 10
// send command and ignore return:
// +\send_cmd \0x0a\0x2a\0x4f\0x31\0x0d

/**
 * Format Cmd for rigctld
* @param {string} cmd the command string
* @return {string} the hamlib rigctld command
*/
function toRigctld(cmd: string): string {
  var arr = [];
  arr.push('+\\send_cmd_rx ');
  const binaryCMD = toXK852Cmd(cmd);
  binaryCMD.forEach( (byte) => {
    arr.push('\\0x');
    arr.push(byte.toString(16));
  });
  arr.push(' 34');
  arr.push('\n');
  return arr.join('');
}

export function rigCmd(action: Action) {
  XK852.rigCmd(action);
}

export function globalRigCmd(action: Action) {
  XK852.rigCmd(action);
}
