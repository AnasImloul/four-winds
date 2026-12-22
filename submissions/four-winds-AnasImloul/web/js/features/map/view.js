// The maps on screen: the whole island (M) with its legend, the corner map the HUD's minimap box asks for, the marks
// other features put on them (map.mark), and the name card when you walk into a region.
import { $ } from '../../core/dom.js';
import { ANGLE } from '../../world/facing.js';
import { GRID } from '../../world/grid.js';
import { Maps } from './maps.js';
export function installMapView({ store, game, render, ui, commands, bus }, a) {
    const me = store.state.player, mv = store.state.movement, shrine = store.state.shrine;
    const [mx0, my0, mx1, my1] = game.yokai.marsh;
    const labels = [
        ...game.clans.map((c) => ({ name: `${c.name} Village`, x: c.village[0], y: c.village[1] - 660, colour: c.colour })),
        { name: 'Hidden Village', x: game.places.hidden.centre[0], y: game.places.hidden.centre[1] - 660 },
        { name: 'Yokai Marsh', x: (mx0 + mx1) / 2, y: (my0 + my1) / 2, colour: '#d7a6ff' },
    ];
    const maps = new Maps(a.chart, { img: a.markerSheet, ...a.markers }, labels), sets = new Map();
    ui.panels.register({ id: 'map' });
    commands.register('map', () => ui.panels.toggle('map'));
    commands.register('map.mark', (set, marks) => { if (marks?.length)
        sets.set(set, marks);
    else
        sets.delete(set); });
    bus.on('map:region', ({ name, land }) => ui.notify.banner(name, land === name ? '' : land, 'region'));
    /** You, the shrine and the marks, as both maps show them now. */
    const marks = (now) => {
        const dir = mv.dir, moving = dir[0] || dir[1], at = mv.to;
        return {
            me: { x: at[0], y: at[1], angle: moving ? Math.atan2(dir[1], dir[0]) : ANGLE[mv.facing] },
            shrine: shrine.known ? { x: shrine.x, y: shrine.y, radius: shrine.radius } : null,
            banners: shrine.banners.map((c) => (c < 0 ? '' : (game.clans[c]?.colour ?? ''))),
            marks: [...sets.values()].flat(),
            goal: store.state.map.goal?.at,
            now,
        };
    };
    $('#bigmap').addEventListener('click', (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        bus.emit('map:picked', { cx: Math.floor(((e.clientX - r.left) / r.width) * GRID), cy: Math.floor(((e.clientY - r.top) / r.height) * GRID) });
    });
    commands.register('map.corner', (c, box, now) => maps.draw(c, { ...marks(now), cells: 90, box }));
    render.onFrame(10, (now) => {
        if (!me.joined || !ui.panels.isOpen('map'))
            return;
        maps.draw($('#bigmap'), { ...marks(now), box: mapSize() });
    });
}
function mapSize() {
    const stacked = innerWidth <= 760 && innerHeight >= innerWidth;
    return Math.max(120, Math.min(560, innerHeight - (stacked ? 350 : 156), innerWidth - (stacked ? 76 : 430)));
}
