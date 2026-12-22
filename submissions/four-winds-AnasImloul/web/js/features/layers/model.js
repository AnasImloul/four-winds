// Shrine platforms allow both walking and climbing. Water and lava require scrolls.
import { maskOf } from '../../world/move.js';
export const FOOT = 0, ROOF = 1, WATER = 2, LAVA = 3;
const CELL_UNITS = 25;
/** Whether a cell lets you climb between the ground and the rooftops. */
export const climbable = (mask, x, y) => ((maskOf(mask, x, y) ?? 0) & 3) === 3;
/** The nearest cell centre within `cells` of (x, y) whose mask passes `test`, or null. */
export function nearestCell(mask, x, y, cells, test) {
    const cx = Math.floor(x / CELL_UNITS), cy = Math.floor(y / CELL_UNITS);
    let best = null, bestD = Infinity;
    for (let dy = -cells; dy <= cells; dy++)
        for (let dx = -cells; dx <= cells; dx++) {
            const px = (cx + dx + 0.5) * CELL_UNITS, py = (cy + dy + 0.5) * CELL_UNITS;
            if (px < 0 || py < 0 || px > 10000 || py > 10000 || !test(maskOf(mask, px, py) ?? 0))
                continue;
            const d = dx * dx + dy * dy;
            if (d < bestD) {
                bestD = d;
                best = [px, py];
            }
        }
    return best;
}
/** The locked layer (water or lava) just ahead as you walk toward (dx, dy), where the ground stops; null if none. */
export function lockedAhead(mask, x, y, dx, dy, usable) {
    if (!dx && !dy)
        return null;
    const ax = x + dx * 20, ay = y + dy * 20, m = maskOf(mask, ax, ay) ?? 0;
    if (m & 1)
        return null;
    for (const l of [WATER, LAVA])
        if ((m >> l) & 1 && !usable(l))
            return l;
    return null;
}
/** A compass word for the way from (x, y) to (tx, ty). */
export function compass(x, y, tx, ty) {
    const dirs = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];
    return dirs[((Math.round(Math.atan2(ty - y, tx - x) / (Math.PI / 4)) % 8) + 8) % 8];
}
