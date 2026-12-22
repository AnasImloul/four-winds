/** Analog directions snapped to a few angles, shared by the thumb stick and the gamepad. */
const TAU = Math.PI * 2, SNAP = 16;
/** A direction snapped to one of SNAP, so a wobbling thumb doesn't send a MOVE every frame. */
export const snap = (dx, dy) => {
    const a = Math.round((Math.atan2(dy, dx) / TAU) * SNAP) * (TAU / SNAP);
    return [Math.round(Math.cos(a) * 1e4) / 1e4, Math.round(Math.sin(a) * 1e4) / 1e4];
};
