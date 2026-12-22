// Your clan as it changes: the pick on first join (or keeping the one the winds gave you) and a change at the dojo.
import { glide } from '../../world/move.js';
/** Where you stand now (units), or null before you're in the world. */
export function whereAmI({ store, commands }, now) {
    const me = store.state.player;
    if (!me.joined)
        return null;
    return commands.run('ninjas.at', me.id) ?? glide(store.state.movement, now);
}
/** How many ninjas of each clan you can see (you included). */
export function clanCounts({ store }) {
    const out = [0, 0, 0, 0];
    for (const n of store.state.ninjas.all.values())
        out[n.flags.clan & 3]++;
    return out;
}
export function installClanModel({ bus, store }) {
    const me = store.state.player;
    bus.on('player:profile', ({ first, was }) => {
        if (first) {
            if (!me.picked)
                bus.emit('clan:ask', { clan: me.clan });
            return;
        }
        if (me.clan !== was.clan)
            bus.emit('clan:changed', { clan: me.clan, was: was.clan });
    });
}
