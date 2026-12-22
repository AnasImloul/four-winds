// The oni raid as the client knows it: its state, the boss, the village it marches on, the oni's id and health, and
// when it starts. This feature is the one writer of store.state.raid.
import { TICK_MS } from '../../core/time.js';
export const initialRaid = () => ({ state: null, boss: 0, clan: 0, oni: 0, hpPct: 100, startsAt: 0, at: 0, struck: false });
/** Whether a raid is under way or about to be. */
export const raidOn = (r) => r.state === 'coming' || r.state === 'marching';
export function installRaid({ bus, store }) {
    const r = store.own('raid'), me = store.state.player;
    bus.on('net:raid', (m) => {
        const was = r.state, now = performance.now();
        if (m.oni !== r.oni || (!raidOn(r) && raidOn(m)))
            r.struck = false;
        Object.assign(r, { state: m.state, boss: m.boss, clan: m.clan, oni: m.oni, hpPct: m.hpPct, startsAt: now + m.ticks * TICK_MS, at: now });
        if (was !== m.state)
            bus.emit('raid:changed', { was });
    });
    bus.on('net:hit', ({ target, from, hpPct }) => {
        if (!r.oni || target !== r.oni)
            return;
        r.hpPct = hpPct;
        if (from === me.id)
            r.struck = true;
    });
}
