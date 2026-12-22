// The day's quests from your clan's elder, as QUESTS tells them: this feature is the one writer of store.state.quests.
// Each change says which quests moved on, which are done and which were handed in.
import { glide } from '../../world/move.js';
export const initialQuests = () => ({ list: [], known: false, resetAt: 0 });
/** Where you stand now (units), or null before you're in the world. */
export function whereAmI({ store, commands }, now) {
    const me = store.state.player;
    if (!me.joined)
        return null;
    return commands.run('ninjas.at', me.id) ?? glide(store.state.movement, now);
}
/** The elder of a clan's village. */
export const elderOf = (ctx, clan) => ctx.game.places.villages.find((v) => v.clan === clan)?.elder ?? null;
/** The clan whose elder you stand by (within reach), or -1. */
export function elderNear(ctx, now) {
    const p = whereAmI(ctx, now);
    if (!p)
        return -1;
    for (const v of ctx.game.places.villages)
        if (Math.hypot(v.elder[0] - p[0], v.elder[1] - p[1]) <= ctx.game.places.near)
            return v.clan;
    return -1;
}
export function installQuestsModel({ bus, store }) {
    const s = store.own('quests');
    bus.on('net:quests', ({ quests, resetSeconds }) => {
        if (resetSeconds)
            s.resetAt = performance.now() + resetSeconds * 1000;
        const before = s.list, first = !s.known;
        const moved = [], done = [], taken = [], handed = [];
        quests.forEach((q, i) => {
            const b = before[i];
            if (!b || b.kind !== q.kind || first)
                return;
            if (q.progress > b.progress && q.state === 'active')
                moved.push(i);
            if (q.state === 'done' && b.state !== 'done')
                done.push(i);
            if (q.state === 'active' && b.state === 'offered')
                taken.push(i);
            if (q.state === 'handed-in' && b.state !== 'handed-in')
                handed.push(i);
        });
        s.list = quests;
        s.known = true;
        bus.emit('quests:changed', { first, moved, done, taken, handed });
    });
}
