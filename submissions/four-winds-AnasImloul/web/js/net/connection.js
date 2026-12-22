// The connection to the game over the bridge's WebSocket: the socket, frame reassembly and sequence numbers. It knows
// the frame format and nothing about the game: messages/ registers the server frames it reads (decoded into a typed
// event on the bus), names the client frames, and says how refusals are explained.
import { Reader, Writer } from './codec.js';
import { reasonOf } from './rejects.js';
/** HELLO opens a session; REJECT is the server refusing a client frame, by that frame's opcode. */
export const HELLO = 0x01, REJECT = 0x88;
export class Connection {
    bus;
    rx = new Uint8Array(0);
    seqNo = 0;
    ws = null;
    decoders = new Map();
    refusals = new Map();
    intents = new Map();
    constructor(bus) {
        this.bus = bus;
        this.receive(REJECT, (r) => {
            const op = r.u8(), reason = r.u8();
            const outcome = this.refusals.get(op)?.(reason) ?? false;
            if (outcome !== 'quiet')
                this.bus.emit('net:rejected', { intent: this.intents.get(op) ?? `0x${op.toString(16)}`, reason: reasonOf(reason), handled: outcome });
        });
    }
    /** Reads every server frame with this opcode. */
    receive(op, read) {
        if (this.decoders.has(op))
            throw new Error(`server opcode 0x${op.toString(16)} is read twice`);
        this.decoders.set(op, read);
    }
    /** Decodes every server frame with this opcode and emits it as the event `name`. */
    on(op, name, decode) {
        this.receive(op, (r) => this.bus.emit(name, decode(r)));
    }
    /** Emits a decoded event, for a frame whose sub-operations decode to different events. */
    emitter() {
        return (name, payload) => { this.bus.emit(name, payload); };
    }
    /** Names client frames by the intent they carry ({ name: opcode }), for refusals. */
    name(intents) { for (const [name, op] of Object.entries(intents))
        this.intents.set(op, name); }
    /** How refusals of the client frame `op` are explained, by the server's reason code. */
    onReject(op, fn) { this.refusals.set(op, fn); }
    /** How refusals of the frame carrying `intent` are explained, by the reason's name. */
    onRefused(intent, fn) {
        const op = [...this.intents].find(([, name]) => name === intent)?.[0];
        if (op === undefined)
            throw new Error(`no client frame carries the intent ${intent}`);
        this.onReject(op, (code) => fn(reasonOf(code)));
    }
    close() { this.ws?.close(); }
    connect(name, ready) {
        const proto = location.protocol === 'https:' ? 'wss' : 'ws';
        const ws = (this.ws = new WebSocket(`${proto}://${location.host}/ws`));
        ws.binaryType = 'arraybuffer';
        ws.onopen = () => {
            for (const f of this.opening)
                this.send(f());
            this.send(new Writer(HELLO).str(name));
            ready?.();
        };
        ws.onmessage = (e) => this.bytes(new Uint8Array(e.data));
        ws.onclose = () => this.bus.emit('net:closed');
    }
    /** Frames sent as the socket opens, before HELLO. */
    opening = [];
    /** Sends `f()` each time the socket opens, just before HELLO. */
    beforeHello(f) { this.opening.push(f); }
    /** A new frame to fill and send. */
    frame(op) { return new Writer(op); }
    /** The next sequence number, for frames the server acknowledges in TICK_END. */
    seq() { return ++this.seqNo; }
    send(w) { if (this.ws?.readyState === 1)
        this.ws.send(w.frame()); }
    bytes(chunk) {
        const buf = new Uint8Array(this.rx.length + chunk.length);
        buf.set(this.rx);
        buf.set(chunk, this.rx.length);
        const dv = new DataView(buf.buffer);
        let p = 0;
        while (buf.length - p >= 2) {
            const len = dv.getUint16(p, true);
            if (buf.length - p - 2 < len)
                break;
            const op = buf[p + 2], read = this.decoders.get(op);
            if (read) {
                try {
                    read(new Reader(dv, p + 3, p + 2 + len));
                }
                catch (e) {
                    console.error('bad frame', op.toString(16), e);
                }
            }
            p += 2 + len;
        }
        this.rx = buf.slice(p);
    }
}
