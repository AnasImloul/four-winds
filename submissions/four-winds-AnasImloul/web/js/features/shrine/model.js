// The Moon Shrine as the client knows it: where it stands (the core hotspot), the period and when its bell rings, the
// capture meter when you're near, who took the last one, the banners over the island and the season. This feature
// is the one writer of store.state.shrine.
import { TICK_MS } from '../../core/time.js';
/** Ticks in a shrine's period: the hotspot moves every 60 s (the repo's docs/CORE.md). */
export const PERIOD_TICKS = 1200;
export const initialShrine = () => ({
    x: 5000, y: 5000, radius: 200, known: false, period: 0, bellAt: 0, points: [0, 0, 0, 0], standing: [0, 0, 0, 0], leader: -1, meterAt: -Infinity,
    last: null, banners: Array(16).fill(-1), season: { shrines: [0, 0, 0, 0], kos: [0, 0, 0, 0], kages: ['', '', '', ''] },
});
/** Whether the meter is fresh: it comes twice a second only while you're near the ring. */
export const meterLive = (s, now) => now - s.meterAt < 1500;
const COMPASS = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'];
/** The compass point a step of (dx, dy) heads to (y grows southward). */
export const compass = (dx, dy) => COMPASS[Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) & 7];
/** Ms until the bell rings. */
export const bellLeft = (s, now) => Math.max(0, s.bellAt - now);
/** Each clan's share of the meter's points (0 to 1), all zero when nobody has any. */
export function shares(points) {
    const total = points.reduce((a, b) => a + b, 0);
    return points.map((p) => (total > 0 ? p / total : 0));
}
/** Whether a point (units) stands inside the ring. */
export const inRing = (s, at) => Math.hypot(at[0] - s.x, at[1] - s.y) <= s.radius;
export function installShrine({ bus, store }) {
    const s = store.own('shrine'), me = store.state.player;
    /** The bell rings on the period's last tick; the server tick comes with every TICK_END. */
    bus.on('net:tick', ({ tick }) => {
        const left = PERIOD_TICKS - (tick % PERIOD_TICKS);
        s.period = Math.floor(tick / PERIOD_TICKS);
        s.bellAt = performance.now() + left * TICK_MS;
    });
    bus.on('net:hotspot', ({ x, y, radius }) => {
        const first = !s.known;
        if (s.known && x === s.x && y === s.y)
            return;
        Object.assign(s, { x, y, radius, known: true, meterAt: -Infinity, points: [0, 0, 0, 0], standing: [0, 0, 0, 0], leader: -1 });
        bus.emit('shrine:rose', { x, y, first });
    });
    bus.on('net:shrine', (m) => {
        Object.assign(s, { points: m.points, standing: m.standing, leader: m.leader, meterAt: performance.now() });
        bus.emit('shrine:meter');
    });
    bus.on('net:taken', (m) => {
        s.last = { clan: m.clan, region: m.region };
        bus.emit('shrine:taken', { clan: m.clan, region: m.region, ryo: m.ryo, scrolls: m.scrolls, mine: m.clan === me.clan && m.clan >= 0 });
    });
    /** The first word on the banners is how things stand, not a change of hands. */
    let heard = false;
    bus.on('net:banners', ({ regions }) => {
        const changed = regions.flatMap((c, i) => (c !== s.banners[i] ? [i] : []));
        s.banners = regions;
        if (!heard) {
            heard = true;
            bus.emit('shrine:banners', { changed: [] });
            return;
        }
        if (changed.length)
            bus.emit('shrine:banners', { changed });
    });
    bus.on('net:season', (m) => { s.season = m; bus.emit('shrine:season'); });
}
