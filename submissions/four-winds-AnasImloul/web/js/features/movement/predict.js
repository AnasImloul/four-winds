// Prediction, as pure rules: how far ahead of the server you are drawn, where the keys held now take you from the
// server's last word, the layer walking takes you onto, how the round trip is smoothed, and when the drawn position
// jumps instead of gliding.
import { TICK_MS } from '../../core/time.js';
import { allows, step } from '../../world/move.js';
/** Farther than this from where you're drawn, a correction jumps instead of gliding. */
const SNAP = 60;
const STEP = 5;
/** The rooftops: entered and left on purpose (climbing, the use key), never by walking. */
export const ROOF = 1;
/** How many ticks ahead of the server you are drawn: the round trip in ticks, at least 1 and at most 6. */
export const aheadOf = (rtt) => Math.max(1, Math.min(6, Math.round(rtt / TICK_MS)));
/** The round trip, smoothed: three parts the old reading, one part the new. */
export const smooth = (rtt, sample) => rtt * 0.75 + sample * 0.25;
/**
 * The layer walking toward (dx, dy) puts you on: the one you're on while the next step allows it; else, off the
 * rooftops, the first of on foot, water and lava that you may use and that both this cell and the next allow (so the
 * learnt steps take you across water and lava and back to land without a key).
 */
export function walkLayer(g, x, y, dx, dy, layer) {
    if ((!dx && !dy) || layer === ROOF)
        return layer;
    const tx = Math.min(10000, Math.max(0, x + STEP * dx)), ty = Math.min(10000, Math.max(0, y + STEP * dy));
    if (allows(g.mask, tx, ty, layer))
        return layer;
    for (const l of [0, 2, 3])
        if (l !== layer && g.usable(l) && allows(g.mask, x, y, l) && allows(g.mask, tx, ty, l))
            return l;
    return layer;
}
/** Where walking toward (dx, dy) for `ahead` ticks takes you from `from`: the same core step the server runs. */
export function predict(g, from, [dx, dy], ahead) {
    let x = from.x, y = from.y, l = from.layer;
    if (dx || dy)
        for (let i = 0; i < ahead; i++) {
            l = walkLayer(g, x, y, dx, dy, l);
            [x, y] = step(g.mask, x, y, dx, dy, l);
        }
    return [x, y];
}
/** Where the next glide starts: from where you're drawn, unless the server put you too far from it. */
export const startOf = (shown, to) => (Math.hypot(shown[0] - to[0], shown[1] - to[1]) > SNAP ? [to[0], to[1]] : shown);
