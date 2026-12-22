// Developer mode, which works only while the server runs in developer mode: DEV both ways (0xB1 from the client, 0xB5
// from the server). The server says which switches are on (a bit mask); the client says hello, sets the switches,
// unlocks everything, gives ryo and scrolls, goes to a spot,
// wakes a raid, rings the bell, sets hp or adds merit.
const C = { DEV: 0xb1 };
const S = { DEV: 0xb5 };
const OP = { HELLO: 0, SWITCHES: 1, GIVE: 2, ALL: 3, GO: 4, RAID: 5, BELL: 6, HP: 7, MERIT: 8 };
/** The client frames by the intent they carry. */
export const DEV_INTENTS = { dev: C.DEV };
export function dev(net) {
    net.name(DEV_INTENTS);
    net.on(S.DEV, 'net:dev', (r) => ({ on: r.u8() }));
    const op = (o) => net.frame(C.DEV).u8(o);
    return {
        dev: {
            hello: () => net.send(op(OP.HELLO)),
            switches: (on) => net.send(op(OP.SWITCHES).u8(on)),
            all: () => net.send(op(OP.ALL)),
            fill: () => net.send(op(OP.GIVE).u32(100000).u16(50)),
            give: (ryo, scrolls) => net.send(op(OP.GIVE).u32(ryo).u16(scrolls)),
            raid: () => net.send(op(OP.RAID)),
            bell: () => net.send(op(OP.BELL)),
            hp: (hp) => net.send(op(OP.HP).u8(hp)),
            merit: (n) => net.send(op(OP.MERIT).u32(n)),
            go: (x, y, layer) => net.send(op(OP.GO).f32(x).f32(y).u8(layer)),
        },
    };
}
