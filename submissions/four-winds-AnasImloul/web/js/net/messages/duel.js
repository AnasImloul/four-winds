// Duels in the dojo yard (docs/FOUR-WINDS-PROTOCOL.md): challenges, accepting, betting, and how they end.
const C = { DUEL: 0xac };
const S = { DUEL: 0xb1 };
/** The client frames by the intent they carry. */
export const DUEL_INTENTS = { duel: C.DUEL };
export function duel(net) {
    net.name(DUEL_INTENTS);
    net.receive(S.DUEL, (r) => {
        const op = r.u8(), emit = net.emitter();
        if (op === 0)
            emit('net:duel-challenged', { from: r.u32(), stake: r.u16() });
        else if (op === 1)
            emit('net:duel-started', { duel: r.u32(), a: r.u32(), b: r.u32(), stake: r.u16() });
        else if (op === 2)
            emit('net:duel-ended', { duel: r.u32(), winner: r.u32() });
        else if (op === 4)
            emit('net:duel-cancelled', { peer: r.u32(), reason: r.u8() });
        else if (op === 3)
            emit('net:duel-bets', { duel: r.u32(), onA: r.u32(), onB: r.u32() });
    });
    const op = (o) => net.frame(C.DUEL).u8(o);
    return {
        duel: {
            /** Challenges `target` for `stake` ryo. */
            challenge: (target, stake) => net.send(op(0).u32(target).u16(stake)),
            accept: (challenger) => net.send(op(1).u32(challenger)),
            decline: (challenger) => net.send(op(2).u32(challenger)),
            /** Bets `amount` ryo on `on` in duel `duel`. */
            bet: (duel, on, amount) => net.send(op(3).u32(duel).u32(on).u16(amount)),
        },
    };
}
