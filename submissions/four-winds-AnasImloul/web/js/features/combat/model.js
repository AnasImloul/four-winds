// Fighting's rules on the client: where a throw or a jutsu goes (the pointer, else the nearest foe in reach, else the
// way you face), whether a cooldown has run out, and the events and commands this feature adds.
/** The bit of `learnt` that says the second jutsu is yours. */
export const SECOND_BIT = 4;
/** How long a pointer position stays your aim: a mouse a few seconds, a tap only the moment it throws. */
export const MOUSE_AIM_MS = 3000, TAP_AIM_MS = 400;
/** How early a press counts: a cooldown this close to its end is sent anyway (the server's clock runs ahead of ours). */
export const SLACK_MS = 60;
/** A press this close to the end of a cooldown waits and goes out the moment it ends. */
export const BUFFER_MS = 220;
/** The angle (radians, +y down) of a facing: 0 down, 1 left, 2 right, 3 up. */
export const facingAngle = (facing) => [Math.PI / 2, Math.PI, 0, -Math.PI / 2][facing & 3];
export function aimAt(from, to, reach) {
    const dx = to[0] - from[0], dy = to[1] - from[1], d = Math.hypot(dx, dy);
    if (d < 0.5)
        return { aim: 0, dist: 0, point: [from[0], from[1]] };
    return aimAlong(from, Math.atan2(dy, dx), Math.min(d, reach));
}
export const aimAlong = (from, angle, dist) => ({ aim: angle, dist, point: [from[0] + Math.cos(angle) * dist, from[1] + Math.sin(angle) * dist] });
/**
 * The foe to aim at: the nearest within reach, a little favouring the way you face (`toward`, radians) so a ninja in
 * front wins over one just as near behind you.
 */
export function nearest(from, foes, reach, toward) {
    let best = null, score = Infinity;
    for (const p of foes) {
        const dx = p[0] - from[0], dy = p[1] - from[1], d = Math.hypot(dx, dy);
        if (d > reach || d < 0.5)
            continue;
        const off = toward === undefined ? 0 : 1 - Math.cos(Math.atan2(dy, dx) - toward);
        const s = d * (1 + off * 0.35);
        if (s < score) {
            score = s;
            best = [p[0], p[1]];
        }
    }
    return best;
}
/** Milliseconds a cooldown still has to run at `now`. */
export const remaining = (cd, now) => Math.max(0, cd.end - now);
/** Whether a cooldown has (all but) run out. */
export const ready = (cd, now) => remaining(cd, now) <= SLACK_MS;
/** A ninja's clan element, by the index THROWN and HIT carry; '' for none (tools, shuriken). */
export const elementOf = (clans, i) => clans[i]?.element ?? '';
/** Whether a hit was a heavy one: past the base damage for its kind (the prey bonus) or simply big. */
export const isBig = (kind, dmg, base) => dmg >= 40 || (kind === 'jutsu' && dmg > base.jutsu) || (kind === 'second' && dmg > base.second) || (kind === 'shuriken' && dmg > base.shuriken);
