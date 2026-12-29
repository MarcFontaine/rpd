import { XK852Power, XK852Mode } from './types';
import { rig } from './state.svelte';

// F1407400K  I2B   J9G0N0V0Z1H1S2

export function setReturnMsg(msg: Uint8Array):boolean
{
  // TODO:
  // X1 und X0 messages!
  rig.returnMsg2 = rig.returnMsg;
  rig.returnMsg = msg;
  if (parseXK852Status(msg)) return true;
  if (parseXK852CM(msg)) return true;
  if (parseXK852parseError(msg)) {
    console.log("XK582 parseError message");
    return true;
  }
  if (parseXK852Power(msg)) return true;
  console.log("parseError", msg);
  return false;
}

// The XK852 sends the power status message X0 when the radio is turned on.
// X0 and X1 messages are also send when the radio is in CW-mode.
// But not in USB mode !
export function parseXK852Power(bytes: Uint8Array): boolean{
  if (bytes.length!=5) return false;
  const [ lf, s, x, v, cr ] = bytes;
  if (! (
    lf == 0x0a
      && s == 0x20
      && x == 0x58
      && (v == 0x30 || 0x31)
      && cr == 0x0d
  )) {
    return false;
  }
  if (v == 0x30) {
    console.log("XK852 report power off");
  }
  if (v == 0x31) {
    console.log("XK852 report power on");
  }
  return true;
}

export function parseXK852parseError(bytes: Uint8Array): boolean{
  if (bytes.length!=4) return false;
  const [ lf, st, q, cr ] = bytes;
  if (! (
    lf == 0x0a
      && st == 0x2a
      && q == 0x3f
      && cr == 0x0d
  )) {
    return false;
  }
  return true;
}

export function parseXK852CM(bytes: Uint8Array): boolean{
  if (bytes.length!=6) return false;
  const [ lf, s, t, c1, c0, cr ] = bytes;
  if (! (
    lf == 0x0a
      && s == 0x20
      && t == 0x54
      && (isDigit(c1) || c1 == 0x20)
      && (isDigit(c0) || c1 == 0x20)
      && cr == 0x0d
  )) {
    return false;
  }
  if (c1 == 0x20 && c0 == 0x20 ) {
    rig.cm_error = false;
    rig.cm_code = null;
    return true;
  }
  if (c1 == 0x20 && isDigit(c0) ) {
    rig.cm_error = true;
    rig.cm_code = c0 - 0x30;
    return true;
  }
  if (isDigit(c1) && isDigit(c0) ) {
    rig.cm_error = true;
    rig.cm_code = 10* (c1 - 0x30) + c0 - 0x30;
    return true;
  }
  return false;
}

function isDigit(chr:number):boolean
{
  return (0x30 <=chr && chr <= 0x39)
}

export function parseXK852Status(bytes: Uint8Array): boolean{
  if (bytes.length!=34) return false;
  const [ lf, st
    , f, f6, f5, f4, f3, f2, f1, f0
    , k, _k1, _k2, i, iv, b, _b3, _b2, _b1
    , j, _j0, g, _g0, n, _n0, v, _v0, z, _z0, h, _h0, s, sv, cr] = bytes;
  if (! (
    lf == 0x0a
      && st == 0x2a
      && f == 0x46
      && isDigit(f6)
      && isDigit(f5)
      && isDigit(f4)
      && isDigit(f3)
      && isDigit(f2)
      && isDigit(f1)
      && isDigit(f0)
      && k == 0x4b
      && i == 0x49
      && b == 0x42
      && j == 0x4a
      && g == 0x47
      && n == 0x4e
      && v == 0x56
      && z == 0x5a
      && h == 0x48
      && s == 0x53
      && cr == 0x0d
  )) {
    return false;
  }
  rig.time = Date.now ();
  rig.frequency =
       10 * (f0 - 0x30)
	 + 100 * (f1 - 0x30)
	 + 1000 * (f2 - 0x30)
	 + 10000 * (f3 - 0x30)
	 + 100000 * (f4 - 0x30)
	 + 1000000 * (f5 - 0x30)
	 + 10000000 * (f6 - 0x30);
  rig.mode = parseMode(iv);
  rig.power = parsePower(sv);
  return true;
}

function parsePower(s: number) {
  switch (s) {
    case 0x30 : return XK852Power.Off;
    case 0x31 : return XK852Power.RxOnly;
    case 0x32 : return XK852Power.Low;
    case 0x33 : return XK852Power.Mid;
    case 0x34 : return XK852Power.Full;
    default  : return null;
  }
}

function parseMode(s: number) {
  switch (s) {
    case 0x31 : return XK852Mode.AME;
    case 0x32 : return XK852Mode.USB;
    case 0x33 : return XK852Mode.LSB;
    case 0x35 : return XK852Mode.CW;
    case 0x36 : return XK852Mode.ISB;
    case 0x37 : return XK852Mode.FSK_LP;
    case 0x38 : return XK852Mode.FSK_MID;
    case 0x39 : return XK852Mode.FSK_HP;
    default  : return null;
  }
}
