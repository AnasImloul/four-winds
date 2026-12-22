// The island as data: each cell's layers (data/terrain.txt, the core map), its region and the buildings whose roofs
// are the rooftop layer (island.json), and queries on them. Drawing it is features/terrain's.
//
// One core cell (25 units) is one 16 px tile.
import { CELL, GRID } from '../grid.js';
import { SEA } from './kinds.js';
import { minimap } from './minimap.js';
export class Terrain {
    /** The layers allowed in each cell, as bits (docs/CORE.md -> Terrain). */
    mask;
    /** The layers anyone may use, as bits. */
    free;
    /** The layers the hotspot may land on, as bits. */
    hot;
    /** Each cell's region (world/terrain/kinds.ts). */
    region;
    regions;
    buildings;
    /** 1 + the index of the building whose roof a cell is, else 0. */
    roof;
    /** The depth (px) a walker on a roof cell sorts at, or 0 off the roofs. */
    lift;
    constructor(core, island) {
        this.mask = new Uint8Array(GRID * GRID);
        core.split('\n').filter((l) => l && !/^(free|hotspot) /.test(l)).forEach((row, y) => { for (let x = 0; x < GRID; x++)
            this.mask[y * GRID + x] = parseInt(row[x] ?? '0', 16); });
        this.free = parseInt(core.match(/^free ([0-9A-F])/im)?.[1] ?? 'F', 16);
        this.hot = parseInt(core.match(/^hotspot ([0-9A-F])/im)?.[1] ?? this.free.toString(16), 16);
        this.region = new Uint8Array(GRID * GRID).fill(SEA);
        island.rows.forEach((row, y) => {
            let x = 0;
            for (const run of row.split(',')) {
                const [r, n] = run.split(':').map(Number);
                this.region.fill(r, y * GRID + x, y * GRID + x + n);
                x += n;
            }
        });
        this.regions = island.regions;
        this.buildings = island.buildings;
        this.roof = new Int32Array(GRID * GRID);
        this.lift = new Float32Array(GRID * GRID);
        island.buildings.forEach(([bx, by, w, h, depth], n) => {
            for (let y = by + h - depth; y < by + h; y++)
                for (let x = bx; x < bx + w; x++) {
                    this.roof[y * GRID + x] = n + 1;
                    this.lift[y * GRID + x] = (by + h) * CELL + 1;
                }
        });
    }
    maskAt(cx, cy) { return cx < 0 || cy < 0 || cx >= GRID || cy >= GRID ? 0 : this.mask[cy * GRID + cx]; }
    /** The region of a cell (kept under its old name, zone). */
    zoneAt(cx, cy) { return cx < 0 || cy < 0 || cx >= GRID || cy >= GRID ? SEA : this.region[cy * GRID + cx]; }
    /** The region's name at (x, y) in units. */
    regionName(x, y) { return this.regions[this.zoneAt(Math.floor(x / 25), Math.floor(y / 25))] ?? ''; }
    buildingAt(x, y) {
        const cx = Math.floor(x / 25), cy = Math.floor(y / 25);
        if (cx < 0 || cy < 0 || cx >= GRID || cy >= GRID)
            return undefined;
        return this.buildings[this.roof[cy * GRID + cx] - 1];
    }
    /**
     * For someone on the rooftops at (x, y) units: the depth to sort them at (just in front of the building, so its
     * roof never covers them) and how many world px to draw them higher, up on the roof's slope. Null off the roofs.
     */
    roofAt(x, y) {
        const b = this.buildingAt(x, y);
        if (!b)
            return null;
        const [, by, , h, depth] = b;
        return { base: (by + h) * CELL + 1, rise: (h - depth) * CELL };
    }
    /** The minimap's picture, one pixel a cell (see minimap.ts). */
    minimap(ctx) { return minimap(this, ctx); }
}
