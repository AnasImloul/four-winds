// Where you are, as the maps name it: the region of the 4 x 4 the shrine and the banners count by (content/fourwinds),
// with the land it lies in; and when a region's name card is due (a new region, at most once every 15 seconds).
import { regionName, regionOf } from '../../content/fourwinds.js';
const CARD_MS = 15000;
export const initialMap = () => ({ region: '', land: '', goal: null });
export function installMap({ bus, store, world, render }) {
    const me = store.state.player, mv = store.state.movement, here = store.own('map');
    let cardAt = -CARD_MS, card = '';
    /** Each frame, before drawing: where you are, and a region's card when it is due. */
    render.update(50, (now) => {
        if (!me.joined)
            return;
        const [x, y] = mv.to, where = regionName(regionOf(x, y)), land = world.terrain.regionName(x, y);
        if (where !== here.region)
            here.region = where;
        if (land !== here.land)
            here.land = land;
        if (where !== card && now - cardAt >= CARD_MS) {
            card = where;
            cardAt = now;
            bus.emit('map:region', { name: where, land });
        }
    });
    return here;
}
