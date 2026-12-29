import {setGuiMode, GuiMode} from './gui';
import {pushError, pushLog} from './state.svelte';
import {setReturnMsg} from './setXK852Status';

let port: SerialPort | undefined;

const abortController = new AbortController();

let writer: WritableStreamDefaultWriter<Uint8Array> | null = null;
let isDisconnected = false;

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

type XK852Line =
  | { kind: "data"; payload: Uint8Array }
  | { kind: "error"; reason: string; raw: Uint8Array };

class LineBreakTransformer implements Transformer<Uint8Array, XK852Line> {
  private leftOver = new Uint8Array(0);
  private readonly CR = 13;
  private readonly LF = 10;

  transform(chunk: Uint8Array, controller: TransformStreamDefaultController<XK852Line>) {
    const buffer = new Uint8Array(this.leftOver.length + chunk.length);
    buffer.set(this.leftOver);
    buffer.set(chunk, this.leftOver.length);

    let i = 0;
    let crIndex: number;

    while ((crIndex = buffer.indexOf(this.CR, i)) !== -1) {
      const msg = buffer.slice(i, crIndex + 1);
      i = crIndex + 1;
      const lfIndex: number = msg.lastIndexOf(this.LF);
      const s = (lfIndex === 0 ? 0 : Math.sign(lfIndex)) as -1 | 0 | 1;
      switch (s) {
	case -1:
          controller.enqueue(
	    { kind: "error",
	      reason: "LineBreakTransformer: missing LF",
	      raw: msg
	    });
	  break;
	case 0:
          controller.enqueue(
	    { kind: "data",
	      payload: msg
	    });
	  break;
	case 1:
          controller.enqueue(
	    { kind: "error",
	      reason: "LineBreakTransformer: missing CR",
	      raw: msg.slice(0,lfIndex)
	    });
          controller.enqueue(
	    { kind: "data",
	      payload: msg.slice(lfIndex)
	    });
	  break;
      }
    }
    this.leftOver = buffer.slice(i);
  }

  flush(controller: TransformStreamDefaultController<XK852Line>) {
    if (this.leftOver.length > 0) {
      controller.enqueue(
	{ kind: "error",
	  reason: "LineBreakTransformer: flushing parital data",
	  raw: this.leftOver
	});
      this.leftOver = new Uint8Array(0);
    }
  }
}

const lineBreakPipe : TransformStream<Uint8Array, XK852Line>
  = new TransformStream<Uint8Array, XK852Line>(
    new LineBreakTransformer()
);

const consumer = new WritableStream<XK852Line>({
  write(packet) {
    const decoder = new TextDecoder();
    switch (packet.kind) {
      case "data":
	pushLog(
	  { src: 'serial-read'
	    , date: new Date()
            , msg: decoder.decode(packet.payload)
            , data: packet.payload
	  });
	setReturnMsg(packet.payload);
        break;
      case "error":
	pushLog(
	  { src: 'serial-partial-read'
	    , date: new Date()
            , msg: decoder.decode(packet.raw)
            , data: packet.raw
	  });
        break;
      default:
	const _exhaustive: never = packet;
	throw new Error(`Unreachable case: ${JSON.stringify(_exhaustive)}`);
    }
  }
}
);


export async function connectToPort(myPort: SerialPort ): Promise<void> {
  port = myPort;
  if (!port) {
    return;
  }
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
  isDisconnected = false;
  if (port.writable) { writer = port.writable.getWriter();}

  if (writer) {
    writer.closed.catch((err) => {
    console.warn("Writer closed:", err);
    writer?.releaseLock();
    writer = null;
    });
  }
  port.addEventListener("disconnect", () => {
    isDisconnected = true;
    if (writer) {
      writer.releaseLock();
      writer = null;
    }
  });

  while (port && port.readable) {
    try {
      await port.readable
	.pipeThrough(lineBreakPipe, { signal: abortController.signal })
	.pipeTo(consumer, { signal: abortController.signal });
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") {
	throw err;
      }
    }
  }
  await port.close();
}

/**
 * Closes the currently active connection.
 */
export async function disconnectFromPort(): Promise<void> {
  // Move |port| into a local variable so that connectToPort() doesn't try to
  // close it on exit.
  const localPort = port;
  port = undefined;

  abortController.abort();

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

export async function sendSerial(bytes: Uint8Array) {
  if (!writer || isDisconnected) {
    throw new Error("Port nicht verbunden");
  }
  await writer.ready;
  await writer.write(bytes);
  pushLog(
    { src: 'serial-write'
    , date: new Date()
    , msg: String.fromCharCode(...bytes)
    , data: bytes
    });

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
