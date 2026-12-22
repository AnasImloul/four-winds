/** Loads the island's art: world.json and its three pictures (the ground tiles, each cell's tile, the props' sheet). */
import { loadImage, loadJson, relativeTo } from '../../../core/assets.js';
import { offscreen } from '../../../render/painter.js';
import { TerrainArt } from './art.js';
const own = relativeTo(import.meta.url), at = (f) => own.url(`../art/${f}`);
export const WORLD_PATH = at('world.json');
/** Each cell's ground tile, read from cells.png (tile = red + 256 green). */
function tileIndex(img, grid) {
    const { g } = offscreen(grid, grid, { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, grid, grid).data, out = new Uint16Array(grid * grid);
    for (let i = 0; i < out.length; i++)
        out[i] = d[i * 4] + 256 * d[i * 4 + 1];
    return out;
}
export async function loadArtFiles() {
    const [world, ground, props, cells] = await Promise.all([loadJson(WORLD_PATH), loadImage(at('ground.png')), loadImage(at('props.png')), loadImage(at('cells.png'))]);
    return { world, ground, props, cells: tileIndex(cells, world.grid) };
}
/** The art laid over the island's data. */
export const artOf = (land, f) => new TerrainArt(land, f);
