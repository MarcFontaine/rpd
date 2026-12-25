import {rigCmd} from '../cat';
import {toXK852Cmd} from '../rig/xk852';
import {UI_Button, UI_Dial, btn, setFrequency } from '../ui/action';
import { reset } from '../config/config.svelte'

type Action = (() => any) | null

export class Bookmark {
  label: string;
  action: Action;
  isDisabled: boolean;
  constructor(label:string, action: Action) {
    this.label = label;
    this.action = action;
    this.isDisabled = true;
    if (action) this.isDisabled = false;
  }
  getLabel (_v:string) {
    return this.label;
  }
  runAction (_v:string) {
    if (this.action) this.action();
  }
}

export const nopBookmark = new Bookmark (
  `No Operation`
, () => {}
);

const magicFrequencyBookmark =
  { label: 'Magic Frequency Bookmark Hack'
  , getLabel: (v:string) => frequencyOptions(v).label
  , runAction: (v:string) => frequencyOptions(v).action()
  , isDisabled: false
  }

export const resetSettings = new Bookmark (
  `Reset all Settings`
, () => { reset(); console.log('Reset all Settings'); }
);

function frequencyOptions(v:string):{ label: string; action: () => any; }
{
  let prefix = v
  const suffices = ['k', 'M', 'm', 'Hz', 'H', 'hz'];
  suffices.forEach(s => prefix = prefix.replace(s,''));
  const f=new Number(prefix);
  if (Number.isNaN(f)) return {label: "Magic", action: ()=>{}}
  const guess = guessFrequency(f.valueOf());
  if (guess)
    return(
      { label: guess.s
	, action: ()=> {if (guess.f) rigCmd(setFrequency(guess.f))}
      })
   else return(
      { label: 'Magic'
      , action: () => {}
      })
}

// Tuning range of the TRX: 1500kHz - 30000kHz
// guessFrequency must return a search label that contains original input as a substring.
// This would not work:
// f=100 -> search-label='10MHz' because the seach bar will not pick up '10Mhz'

function guessFrequency(f:number): { f: number; s: string; } | null
{
  if (f == 1) return ({ f:10000000, s:'10MHz' })
  else if (f < 30 && f > 1.5) return ({f:  1000000*f ,s:      `${f}MHz` })
  else if ( f <      150 ) return ({f:      100000*f ,s:  `${f*100}kHz` })
  else if ( f <     1500 ) return ({f:       10000*f ,s:   `${f*10}kHz` })
  else if ( f <    15000 ) return ({f:        1000*f ,s:      `${f}kHz` })
  else if ( f <   150000 ) return ({f:         100*f ,s:   `${f*100}Hz` })
  else if ( f <  1500000 ) return ({f:          10*f ,s:    `${f*10}Hz` })
  else if ( f < 30000000 ) {
    const r = 10*Math.round(f/10);
    if (r==f) return ({f: r, s:`${r}Hz` })
    else return ({f:r, s:`${f} -> Rounded to ${r}Hz`})
  }
  else return(null)
}

function ft8_frequency(f:number) {
  return new Bookmark (
      `FT8 at ${f} kHz`
    , () => {
    rigCmd(setFrequency(f*1000));
    rigCmd(btn(UI_Button.MODE_USB));
    })
}

const ft8_bookmarks
  = [ 1840, 3573, 5357, 7074
    , 10136, 14074, 18100, 21074
    , 24915, 28074].map(f => ft8_frequency(f));

function band(l:number) {
  return new Bookmark (
      `Jump to ${l}m Band`
      , null
     )
}

const band_bookmarks
  = [ 160, 80, 60, 40, 30
    , 20, 17, 15, 12, 10].map(l => band(l));

function mode(m:string, action:Action) {
  return new Bookmark (
      `Set ${m} Mode`
    , action
    )
}

const mode_bookmarks =
  [ mode('CW',  () => rigCmd(btn(UI_Button.MODE_CW)) )
  , mode('LSB', () => rigCmd(btn(UI_Button.MODE_LSB)) )
  , mode('USB', () => rigCmd(btn(UI_Button.MODE_USB)) )
  , mode('AM',  () => rigCmd(btn(UI_Button.MODE_AME)) )
  ];

const xk852Power =
  [ new Bookmark('TX Power: OFF', () => rigCmd(btn(UI_Button.XK852_Mode_RxOnly)) )
    , new Bookmark('TX Power: 10%', () => rigCmd(btn(UI_Button.TX_POWER_Low)) )
    , new Bookmark('TX Power: 50%', () => rigCmd(btn(UI_Button.TX_POWER_Mid)) )
    , new Bookmark('TX Power: 100%',() => rigCmd(btn(UI_Button.TX_POWER_Full)) )
  ]

function xk852ExtraCmd(cmd:string, description:string) {
  return new Bookmark (
      `XK852 Command: ${cmd} : ${description}`
    , () => { rigCmd({cmd: UI_Dial.RawSerial, bytes: toXK852Cmd(cmd)}); }
    )
}

const xk852Extra_bookmarks =
  [ xk852ExtraCmd('*X2','Power Status OFF')
  , xk852ExtraCmd('*O1','Query Status')
  , xk852ExtraCmd('*O2','Query CM')
  , xk852ExtraCmd('*Tu','Start Selftest')
  , xk852ExtraCmd('*Tu5','Selftest Query CM')
  , xk852ExtraCmd('*T28','Selftest Query BITE')
  , xk852ExtraCmd('*N0','Noise Blank OFF')
  , xk852ExtraCmd('*N1','Noise Blank ON')
  , xk852ExtraCmd('*V0','Voice Control ON')
  , xk852ExtraCmd('*V1','Voice Control OFF')
  , xk852ExtraCmd('*H0','FSK STOP OFF')
  , xk852ExtraCmd('*H1','FSK STOP')
  ]

export const am_broadcast = [
  new Bookmark (
      `CHN 1 Chinese National Radio AM Broadcast at 6140kHz`
    , () => {
    rigCmd(setFrequency(6140000));
    rigCmd(btn(UI_Button.MODE_AME));
    }),
  new Bookmark (
      `CHN 6 Chinese National Radio AM Broadcast at 6160kHz`
    , () => {
    rigCmd(setFrequency(6160000));
    rigCmd(btn(UI_Button.MODE_AME));
    }),
  new Bookmark (
      `ROU Romania Int. AM Broadcast at 1.1880kHz`
    , () => {
    rigCmd(setFrequency(11880000));
    rigCmd(btn(UI_Button.MODE_AME));
    }),
  new Bookmark (
      `CHN Chinese National Radio AM Broadcast at 11.910kHz`
    , () => {
    rigCmd(setFrequency(11910000));
    rigCmd(btn(UI_Button.MODE_AME));
    }),
  new Bookmark (
      `KRE NORTH Korea Radio AM Broadcast at 13.760kHz`
    , () => {
    rigCmd(setFrequency(13760000));
    rigCmd(btn(UI_Button.MODE_AME));
    })

]

export const bookmarks
  = new Array().concat (
    [ nopBookmark ]
  , [ magicFrequencyBookmark ]
  , [ resetSettings ]
  , ft8_bookmarks
  , band_bookmarks
  , mode_bookmarks
  , xk852Power
  , xk852Extra_bookmarks
  , am_broadcast
  );
