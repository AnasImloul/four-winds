// What main.ts needs to start that isn't a feature: the island's data (with a plain stand-in while the island is
// being rebuilt), what the camera follows, and fitting the canvas to the window.
import { GRID } from './world/grid.js';
import { glide } from './world/move.js';
import { loadTerrain } from './world/terrain/load.js';
/** The island's data; if its files can't be read, open ground everywhere (layers 0 and 1), so the game still runs. */
export async function loadIsland() {
    try {
        return await loadTerrain();
    }
    catch (e) {
        console.warn('the island did not load, playing on open ground:', e);
        return { mask: new Uint8Array(GRID * GRID).fill(3), free: 3, maskAt: () => 3 };
    }
}
/** What the view follows: you, once you're in the world, on your layer; and whether it may shake. */
export function cameraOn(store, prefs) {
    const joined = () => store.state.player.joined, mv = () => store.state.movement;
    return {
        target: (now) => (joined() ? glide(mv(), now) : null),
        stand: () => (joined() ? mv().to : null),
        plane: () => (joined() ? mv().auth?.layer ?? 0 : 0),
        shakes: () => prefs.get('shake') && !prefs.calm(),
    };
}
/** Fits the game to the window: the canvas, then the HUD's pixel sizes, telling the HUD when those changed. */
export function fit(render, bus, prefs) {
    const px = prefs.px, pad = prefs.padPx;
    render.resize();
    prefs.apply();
    if (prefs.px !== px || prefs.padPx !== pad)
        bus.emit('view:resized', { hudPx: prefs.px !== px, padPx: prefs.padPx !== pad });
}
