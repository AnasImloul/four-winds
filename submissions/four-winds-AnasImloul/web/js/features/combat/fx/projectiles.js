// What flies: shuriken in a fanned volley, a kunai, and things tossed in an arc (a bomb, caltrops, a dynamite crate).
// A flying blade ends early where a HIT says it struck.
import { TICK_MS } from '../../../core/time.js';
import { drawTurned, shadow } from '../../../render/sprites.js';
import { fade, ICON, K, px } from './draw.js';
/** How high a thrown blade flies over the ground (game px). */
const HAND = 9 * K;
export class Flights {
    list = [];
    add(f) {
        this.list = this.list.filter((l) => !l.show.done && performance.now() - l.show.t0 < l.show.ms);
        this.list.push(f);
    }
    /** Ends the blade from `from` nearest `at` (within reach of it), and says where it was. */
    strike(from, at, now) {
        let best = null, d = 36, where = null;
        for (const f of this.list) {
            if (f.from !== from || f.show.done)
                continue;
            const t = Math.max(0, now - f.show.t0), p = [f.o[0] + f.dx * f.v * t, f.o[1] + f.dy * f.v * t];
            const e = Math.hypot(p[0] - at[0], p[1] - at[1]);
            if (e < d) {
                d = e;
                best = f;
                where = p;
            }
        }
        if (best)
            best.show.done = true;
        return where;
    }
}
function blade(g, icon, x, y, angle, k, trail, a, dx, dy) {
    g.globalAlpha = a * 0.35;
    g.strokeStyle = '#f4f1e6';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x, y - HAND);
    g.lineTo(x - dx * trail, y - HAND - dy * trail);
    g.stroke();
    g.globalAlpha = a;
    drawTurned(g, icon, x, y - HAND, angle, k);
}
/** One blade flying from `o` along `angle` at `speed` units a tick for `range` units. */
function fly(stage, flights, from, o, angle, speed, range, kunai) {
    const dx = Math.cos(angle), dy = Math.sin(angle), v = speed / TICK_MS, ms = (range / Math.max(1, speed)) * TICK_MS;
    const show = stage.add({
        ms,
        ground(g, t) {
            const x = px(o[0] + dx * v * t), y = px(o[1] + dy * v * t);
            g.globalAlpha = fade(t, ms, 90) * 0.8;
            shadow(g, x, y, 2 * K);
        },
        air(g, t) {
            const x = px(o[0] + dx * v * t), y = px(o[1] + dy * v * t), a = fade(t, ms, 90, 30);
            if (kunai)
                blade(g, ICON.kunai, x, y, angle, K, 26, a, dx, dy);
            else
                blade(g, ICON.shuriken, x, y, t / 28, 1.1, 14, a, dx, dy);
        },
    });
    flights.add({ from, o, dx, dy, v, show });
}
/** A shuriken volley fanned around `aim` as the server throws it: n blades, `spreadDeg` apart. */
export function volley(stage, flights, from, o, aim, c) {
    const n = Math.max(1, c.per_volley);
    for (let k = 0; k < n; k++) {
        const off = (k - Math.trunc((n - 1) / 2)) * (c.spread_deg * Math.PI / 180);
        fly(stage, flights, from, o, aim + off, c.speed, c.range, false);
    }
}
export function kunai(stage, flights, from, o, aim, speed, range) {
    fly(stage, flights, from, o, aim, speed, range, true);
}
/** Something tossed in an arc from `o` to `to` over `ms`, tumbling; returns when it lands (ms). */
export function toss(stage, icon, o, to, ms, spin = 1, k = K) {
    const peak = Math.min(36, 10 + Math.hypot(to[0] - o[0], to[1] - o[1]) * 0.25) * K;
    const at = (t) => {
        const u = Math.min(1, t / ms);
        return [px(o[0] + (to[0] - o[0]) * u), px(o[1] + (to[1] - o[1]) * u), HAND * (1 - u) + peak * 4 * u * (1 - u)];
    };
    stage.add({
        ms,
        ground(g, t) { const [x, y] = at(t); g.globalAlpha = 0.7; shadow(g, x, y, 4 * K); },
        air(g, t) { const [x, y, z] = at(t); drawTurned(g, icon, x, y - z, spin * t / 70, k); },
    });
    return ms;
}
