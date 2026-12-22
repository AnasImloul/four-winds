// Four Winds' content: the shape of data/fourwinds.json, the one table the server and the client both read, and the
// small lookups on it that every part of the client needs. Times are ticks (20 a second), distances world units.
/** The clans by id; anyone out of range is drawn as clan 0. */
export const clanOf = (g, id) => g.clans[id & 3] ?? g.clans[0];
/** The clan a clan beats (its prey) and the clan that beats it (its hunter). */
export const preyOf = (g, id) => clanOf(g, clanOf(g, id).beats);
export const hunterOf = (g, id) => g.clans.find((c) => c.beats === (id & 3)) ?? g.clans[0];
/** A sprite path's name: 'Character/NinjaRed' is 'NinjaRed'. */
export const spriteName = (path) => path.slice(path.lastIndexOf('/') + 1);
/** A rank's name; Kage is the clan's top ninja of the season. */
export const rankName = (g, rank) => g.ranks[rank]?.name ?? 'Genin';
/** Merit still needed for the next rank by merit (null at Jonin and above: Kage is won, not earned). */
export const nextRank = (g, merit) => {
    const r = g.ranks.find((x) => x.merit !== undefined && x.merit > merit);
    return r ? { rank: r, need: r.merit - merit } : null;
};
/** The region (0 to 15) a point is in: the island is cut 4 x 4 into squares of 2,500 units. */
export const regionOf = (x, y) => Math.min(3, Math.max(0, Math.floor(y / 2500))) * 4 + Math.min(3, Math.max(0, Math.floor(x / 2500)));
/** A region's centre. */
export const regionCentre = (r) => [(r % 4) * 2500 + 1250, Math.floor(r / 4) * 2500 + 1250];
/** The regions' names, row by row from the north-west (snow north, bamboo east, volcano south, coast west, the marsh mid-east). */
const REGIONS = [
    'Frozen Cape', 'Igloo Fields', 'Thunder Crest', 'Pine Wastes',
    'Coral Coast', 'Misty Pass', 'Cherry Ridge', 'Bamboo Rise',
    'Lagoon Docks', 'Old Torii', 'Yokai Marsh', 'Blossom Vale',
    'Driftwood Bay', 'Ash Dunes', 'Ember Caldera', 'Ruined Sands',
];
export const regionName = (r) => REGIONS[r] ?? 'the wilds';
/** A quest's text with its target filled in. */
export const questText = (k, target) => (k ? k.text.replace('{n}', String(target)) : 'A task from the elder');
/** Whether an outfit is owned, from PROFILE's bit set. */
export const ownsOutfit = (owned, id) => ((owned >> BigInt(id)) & 1n) === 1n;
/** Every place of a kind (the Hidden Village's has clan -1). */
export function placesOf(g, kind) {
    const out = [];
    for (const v of g.places.villages) {
        const at = v[kind];
        if (at)
            out.push({ kind, at, clan: v.clan });
    }
    const hid = g.places.hidden[kind];
    if (hid)
        out.push({ kind, at: hid, clan: -1 });
    return out;
}
/** The nearest place of a kind to (x, y), with its distance; `within`: only if that close. */
export function nearestPlace(g, kind, x, y, within = Infinity) {
    let best = null;
    for (const p of placesOf(g, kind)) {
        const d = Math.hypot(p.at[0] - x, p.at[1] - y);
        if (d <= within && (!best || d < best.d))
            best = { ...p, d };
    }
    return best;
}
