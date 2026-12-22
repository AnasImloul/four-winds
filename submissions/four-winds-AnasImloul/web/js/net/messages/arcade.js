import { reasonOf } from '../rejects.js';
export const ARCADE_INTENTS = { arcade: 0xae };
const games = ['drums', 'shuriken', 'bamboo', 'koi', 'leap'];
export function arcade(net) {
    net.name(ARCADE_INTENTS);
    net.receive(0xb6, r => {
        const op = r.u8() % 4, request = r.u32(), reason = r.u8(), emit = net.emitter();
        if (reason)
            return emit('net:arcade-error', { request, reason: reasonOf(reason) });
        const value = r.u32();
        if (op === 0)
            return emit('net:arcade-start', { request, seed: value });
        const lists = r.list(3, () => r.list(r.u8(), () => ({
            name: r.str(), clan: r.u8(), score: r.u32(), mine: !!r.u8(),
        })));
        const featured = games[r.u8()], c = r.u16(), b = r.u16(), mask = r.u8(), runs = r.u8();
        const visited = games.filter((_, i) => mask & (1 << i));
        const goals = r.list(4, () => ({ done: !!r.u8(), ryo: r.u8() * 10 }));
        const challenges = { featured, c, b, visited, runs, goals, earned: r.u16() };
        emit('net:arcade-board', { request, score: op === 1 ? value : null, lists, challenges });
    });
    const frame = (game, op, request) => net.frame(ARCADE_INTENTS.arcade).u8(games.indexOf(game) * 4 + op).u32(request);
    return {
        arcade: {
            start: (game, request) => net.send(frame(game, 0, request)),
            finish(game, request, seed, hits) {
                const f = frame(game, 1, request).u32(seed);
                for (const hit of hits)
                    f.u16(hit);
                net.send(f);
            },
            board: (game, request) => net.send(frame(game, 2, request)),
        },
    };
}
