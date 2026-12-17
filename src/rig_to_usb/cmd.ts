import { encode, bool, bytes, arrayLen, u8, uint} from 'cbor-utils'
import { type Result, tryDecode, mapLen } from "cbor-utils";

export const CMD = {
  StartBootLoader: 'StartBootLoader',
  Panic: 'Panic',
  Test:  'Test',
  Reset: 'Reset',
  StopMCU: 'StopMCU',
  LED: 'LED',
  LEDBlink: 'LEDBlink',
  RadioOn: 'RadioOn',
  RadioKeepOn: 'RadioKeepOn',
  RadioOff: 'RadioOff',
  TxOn: 'TxOn',
  TxOff: 'TxOff',
  MorseSpeed: 'MorseSpeed',
  MorseSend: 'MorseSend',
  MorseAppend: 'MorseAppend',
  SendCat: 'SendCat'
} as const

export type CMD =
  | { readonly cmd: typeof CMD.StartBootLoader }
  | { readonly cmd: typeof CMD.Panic }
  | { readonly cmd: typeof CMD.Test }
  | { readonly cmd: typeof CMD.Reset }
  | { readonly cmd: typeof CMD.StopMCU }
  | { readonly cmd: typeof CMD.LED; value: boolean }
  | { readonly cmd: typeof CMD.LEDBlink; interval: number }
  | { readonly cmd: typeof CMD.RadioOn; timeout_ms: number }
  | { readonly cmd: typeof CMD.RadioKeepOn; timeout_ms: number }
  | { readonly cmd: typeof CMD.RadioOff; }
  | { readonly cmd: typeof CMD.TxOn; timeout_ms: number }
  | { readonly cmd: typeof CMD.TxOff }
  | { readonly cmd: typeof CMD.MorseSpeed; ditlen: number }
  | { readonly cmd: typeof CMD.MorseSend; txt: string }
  | { readonly cmd: typeof CMD.MorseAppend; txt: string }
  | { readonly cmd: typeof CMD.SendCat; bytes: Uint8Array };

const tags = {
  [CMD.StartBootLoader]: 0,
  [CMD.Panic]:           1,
  [CMD.Test]:            2,
  [CMD.Reset]:           3,
  [CMD.LED]:             4,
  [CMD.LEDBlink]:        5,
  [CMD.RadioOn]:         6,
  [CMD.RadioOff]:        7,
  [CMD.TxOn]:            8,
  [CMD.TxOff]:           9,
  [CMD.MorseSpeed]:     10,
  [CMD.MorseSend]:      11,
  [CMD.MorseAppend]:    12,
  [CMD.SendCat]:        13,
  [CMD.RadioKeepOn]:    14,
  [CMD.StopMCU]:        15,
} as const satisfies Record<CMD["cmd"], number>;

export function toCBOR(cmd:CMD):Uint8Array {
  return encode((e) => {
  const tag = tags[cmd.cmd];
  function two() {
    e.encode(arrayLen, 2);
    e.encode(u8, tag);
  }
  function oneNumber(n: number) {
    e.encode(arrayLen, 2);
    e.encode(u8, tag);
    e.encode(uint, n);
  }
  function txt_string(t: string) {
    e.encode(arrayLen, 2);
    e.encode(u8, tag);
    const encoder = new TextEncoder();
    e.encode(bytes, encoder.encode(t));
  }
  function txt_bytes(b: Uint8Array ) {
    e.encode(arrayLen, 2);
    e.encode(u8, tag);
    e.encode(bytes, b);
  }
  switch (cmd.cmd) {
    case 'LED':
      two(); e.encode(bool, cmd.value);
      break;
    case 'LEDBlink':
      oneNumber(cmd.interval);
      break;
    case 'RadioOn':
      oneNumber(cmd.timeout_ms);
      break;
    case 'RadioKeepOn':
      oneNumber(cmd.timeout_ms);
      break;
    case 'TxOn':
      oneNumber(cmd.timeout_ms);
      break;
    case 'MorseSpeed':
      oneNumber(cmd.ditlen);
      break;
    case 'MorseSend':
      txt_string(cmd.txt);
      break;
    case 'MorseAppend':
      txt_string(cmd.txt);
      break;
    case 'SendCat':
      txt_bytes(cmd.bytes);
      break;
    default:
      e.encode(arrayLen, 1);
      e.encode(u8, tag)
  };
  }
  )
}

export const prebuild_cmds = {
  start_boot_loader: toCBOR({cmd: CMD.StartBootLoader}),
  panic: toCBOR({cmd: CMD.Panic}),
  test: toCBOR({cmd: CMD.Test}),
  reset: toCBOR({cmd: CMD.Reset}),
  stop_mcu: toCBOR({cmd: CMD.StopMCU}),
  led_on: toCBOR({cmd: CMD.LED, value: true}),
  led_off: toCBOR({cmd: CMD.LED, value: false}),
  led_blink_1s: toCBOR({cmd: CMD.LEDBlink, interval: 1000}),
  radio_on_10s: toCBOR({cmd: CMD.RadioOn, timeout_ms: 10000}),
  radio_keep_on_10s: toCBOR({cmd: CMD.RadioKeepOn, timeout_ms: 10000}),
  radio_off: toCBOR({cmd: CMD.RadioOff}),
  tx_on_4s:  toCBOR({cmd: CMD.TxOn, timeout_ms: 4000}),
  tx_off: toCBOR({cmd: CMD.TxOff}),
  wps_24 : toCBOR({cmd: CMD.MorseSpeed, ditlen: 50 })
};

export interface HIDReport {
  cat_rx_msg?: Uint8Array;
  cat_rx_skipped?: Uint8Array;
  sequence_id?: number;
  is_error?: boolean;
  device_name?: string;
}

export function deserializeHIDReport(cborBytes: Uint8Array): Result<HIDReport, unknown> {
  return tryDecode(cborBytes, (d) => {
    const report: HIDReport = {};
    const length = d.decode(mapLen)!;
    for (let i = 0; i < length; i++) {
      const index = d.decode(u8);
      switch (index) {
        case 0:
          report.cat_rx_msg = d.decode(bytes);
          break;
        case 1:
          report.cat_rx_skipped = d.decode(bytes);
          break;
        default:
          break;
      }
    }
    return report;
    });
}
