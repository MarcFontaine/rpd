export const UI_Button = {
  RigPowerOn: 'RigPowerOn',
  RigPowerOff: 'RigPowerOff',
  TxOn: 'TxOn',
  TxOff: 'TxOff',
  TxPress: 'TxPress',
  TxRelease: 'TxRelease',
  MODE_AME: 'MODE_AME',
  MODE_USB: 'MODE_USB',
  MODE_LSB: 'MODE_LSB',
  MODE_CW : 'MODE_CW',
  MODE_ISB: 'MODE_ISB',

  TX_POWER_Low: 'TX_POWER_Low',
  TX_POWER_Mid: 'TX_POWER_Mid',
  TX_POWER_Full: 'TX_POWER_Full',

  TriggerAntennaTuner: 'TriggerAntennaTuner',
  QueryRigStatus: 'QueryRigStatus',

  XK852_Mode_Off: 'XK852_Mode_Off',
  XK852_Mode_RxOnly: 'XK852_Mode_RxOnly',
  XK852_FSK_LP: 'XK852_FSK_LP',
  XK852_FSK_MID: 'XK852_FSK_MID',
  XK852_FSK_HP: 'XK852_FSK_HP',
  XK852_Status1: 'XK852_Status1',
  XK852_Status2: 'XK852_Status2'
} as const;

export type UI_Button = typeof UI_Button [keyof typeof UI_Button];

export const btn = (cmd: UI_Button): Action => ({ cmd });

export const UI_Dial = {
  SetFrequency: 'SetFrequency',
  SetFrequencyRateLimit: 'SetFrequencyRateLimit',
  RawSerial: 'RawSerial',
  RawHID: 'RawHID'
} as const;

export type Action =
  | { readonly cmd: UI_Button }
  | { readonly cmd: typeof UI_Dial.SetFrequency; f: number }
  | { readonly cmd: typeof UI_Dial.SetFrequencyRateLimit; f: number }
  | { readonly cmd: typeof UI_Dial.RawSerial; bytes: Uint8Array }
  | { readonly cmd: typeof UI_Dial.RawHID; bytes: Uint8Array };

export function setFrequency(f:number): Action {
  return {cmd: UI_Dial.SetFrequency, f: f};
}
