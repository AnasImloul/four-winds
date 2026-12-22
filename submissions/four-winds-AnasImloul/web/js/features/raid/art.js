// The raid's look and words: each boss's portrait (Faceset, copied beside this feature), its name, and the village an
// oni marches on.
import { clanOf, spriteName } from '../../content/fourwinds.js';
import { relativeTo } from '../../core/assets.js';
const own = relativeTo(import.meta.url);
export const bossName = (g, boss) => g.oni.bosses[boss]?.name ?? 'The oni';
/** The URL of a boss's portrait. */
export const bossFace = (g, boss) => own.url(`art/${spriteName(g.oni.bosses[boss]?.sprite ?? 'Boss/GiantRedSamurai')}.png`);
/** A boss's portrait as an image, for drawing on the canvas. */
const faces = new Map();
export function bossFaceImage(g, boss) {
    const src = bossFace(g, boss);
    let i = faces.get(src);
    if (!i) {
        i = new Image();
        i.src = src;
        faces.set(src, i);
    }
    return i.complete && i.naturalWidth ? i : null;
}
/** The raided village: its clan's name and colour, its shrine (where the oni heads) and the lair it comes from. */
export function villageOf(g, clan) {
    const c = clanOf(g, clan), v = g.places.villages.find((x) => x.clan === clan) ?? g.places.villages[0];
    return { name: c.name, colour: c.colour, shrine: v.shrine, lair: v.lair };
}
