import {setGuiMode, GuiMode} from './gui';
import {pushError, pushLog} from './state.svelte';
import {setReturnMsg} from './setXK852Status';

let port: SerialPort | undefined;
let reader: ReadableStreamDefaultReader;

export const urlParams = new URLSearchParams(window.location.search);
const bufferSize = 8 * 1024; // 8kB

/**
 * Show serial input and diagnostics.
 * @param {string} msg  the message to show.
 * @param {void} callback
 * Optional callback that fires when the data was processed.
*/
function serialError(msg: string): void {
  pushError(
    { src: 'serial-error'
    , date: new Date()
    , msg: msg
    });
}

/**
 * Resets the UI back to the disconnected state.
 */
function markDisconnected(): void {
  serialError('Device disconnected');
  port = undefined;
}

class LineBreakTransformer {
  container: string;
  constructor() {
    this.container = '';
  }
  transform(chunk:string, controller:any) {
    this.container += chunk;
    const lines = this.container.split('\r');
    this.container = lines.pop() || '';
    //    lines.forEach( l => controller.enqueue(l));
    lines.forEach( l => controller.enqueue(l + '\r'));
  }

  flush(controller:any) {
    controller.enqueue(this.container);
  }
}

export async function connectToPort(myPort: SerialPort ): Promise<void> {
  port = myPort;
  if (!port) {
    return;
  }
  // TODO: https://wicg.github.io/serial/#setsignals-method
  const options = {
    baudRate: 9600,
    dataBits: 7 as 7,
    parity: 'even' as ParityType,
    stopBits: 1 as 1,
    flowControl: <const> 'none',
    bufferSize,
  };
  console.log(options);

  try {
    await port.open(options);
    pushLog(
      { src: 'serial-outmsg'
      , date: new Date()
      , msg: 'Connected'
      });
    setGuiMode(GuiMode.Connected);
  } catch (e) {
    if (e instanceof Error) {
      serialError(`Open Port: Error: ${e.message}`);
    }
    setGuiMode(GuiMode.SomeError);
    markDisconnected();
    return;
  }
  // See: https://wicg.github.io/serial/#dom-serialport-readable
  // There two kinds of error here:
  // Recoverable errors (for example parity errors)
  // and non-recoverable errors
  while (port && port.readable) {
    try {
      reader = port.readable.pipeThrough(new TextDecoderStream())
              .pipeThrough(new TransformStream(new LineBreakTransformer()))
              .getReader();
      for (;;) {
        const {value, done} = await reader.read();
        if (done) {
          break;
        }
        setReturnMsg(value);
        pushLog(
          { src: 'serial-read'
          , date: new Date()
          , msg: value
	  , data: (new TextEncoder()).encode(value)
          });
      }
    } catch (e) {
      await new Promise<void>((_resolve) => {
         if (e instanceof Error) {
           serialError(`Read: Error: ${e.message}`);
        }
      });
    } finally {
       if (reader) {
         reader.releaseLock();
      }
     }
   }

   if (port) {
     try {
       await port.close();
     } catch (e) {
       console.error(e);
       if (e instanceof Error) {
         serialError(`Port Close: Error: ${e.message}`);
       }
     }
     setGuiMode(GuiMode.SomeError);
     markDisconnected();
     };
};

/**
 * Closes the currently active connection.
 */
export async function disconnectFromPort(): Promise<void> {
  // Move |port| into a local variable so that connectToPort() doesn't try to
  // close it on exit.
  const localPort = port;
  port = undefined;

  if (reader) {
    await reader.cancel();
  }

  if (localPort) {
    try {
      await localPort.close();
    } catch (e) {
      console.error(e);
      if (e instanceof Error) {
        serialError(`Port Close: Error: ${e.message}`);
        setGuiMode(GuiMode.SomeError);
      }
    }
  }
  markDisconnected();
  setGuiMode(GuiMode.NotConnected);
}

/**
 * Send Data to the serial port
 * @param {Uint8Array} data the command to send
*/
export function sendSerial(bytes: Uint8Array) {
  if (port?.writable == null) {
    console.warn(`unable to find writable port`);
    return;
  }

  const writer = port.writable.getWriter();
  writer.write(bytes);
  pushLog(
    { src: 'serial-write'
    , date: new Date()
    , msg: String.fromCharCode(...bytes)
    , data: bytes
    });
  writer.releaseLock();
}

export async function initWebSerial() {
  const port = await navigator.serial.requestPort();
  connectToPort(port);
}

export function isConnected() {
  if (port?.writable == null)
    return false;
    else return true
}

export async function setDTR(level: boolean) {
  port?.setSignals({ dataTerminalReady: level });
}

export async function setRTS(level: boolean) {
  port?.setSignals({ requestToSend: level });
}
