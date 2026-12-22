// The purse's rules the views share: the fortune table (names, rarities, rewards), what a thing in the shop costs and
// whether you can have it, and the pending purchase a PROFILE confirms.
import { ownsOutfit, spriteName } from '../../content/fourwinds.js';
import { glide } from '../../world/move.js';
/** The core's reward per fortune outcome, common to mythic. */
export const FORTUNE_RYO = [1, 5, 25, 100, 1000, 10000];
export const RARITY = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythic'];
/** An outfit's or pet's rarity name, in its tier's colour. */
export const rarityTag = (r) => `<span class="rar rar-${r}">${RARITY[r] ?? ''}</span>`;
/** How long the fortune box needs between pulls (the core's USE rate), ms. */
export const PULL_MS = 1000;
/** A sprite name spelt out for people: 'NinjaMageBlack' is 'Ninja Mage Black'. */
export const pretty = (path) => spriteName(path).replace(/([a-z])([A-Z0-9])/g, '$1 $2');
/** The price in ryo, or in scrolls for a scroll; count of them. */
export function priceOf(g, kind, id, count = 1) {
    switch (kind) {
        case 'outfit': return g.outfits[id]?.price ?? 0;
        case 'pet': return g.pets[id]?.price ?? 0;
        case 'tool': return (g.combat.tools[id]?.price ?? 0) * count;
        case 'food': return (g.food[id]?.price ?? 0) * count;
        case 'scroll': return g.scrolls[id]?.cost ?? 0;
    }
}
/** Why you can't buy it now, or null when you can. */
export function blocker(g, p, kind, id, count = 1) {
    if (kind === 'outfit' && ownsOutfit(p.outfits, id))
        return 'owned';
    if (kind === 'pet' && (p.pets >> id) & 1)
        return 'owned';
    if (kind === 'scroll' && (p.learnt >> id) & 1)
        return 'owned';
    if (kind === 'tool' && (p.tools[id] ?? 0) + count > g.combat.max_tools)
        return 'full';
    if (kind === 'food' && (p.food[id] ?? 0) + count > g.max_food)
        return 'full';
    if (kind === 'scroll')
        return p.scrolls < priceOf(g, kind, id) ? 'need-scrolls' : null;
    return p.ryo < priceOf(g, kind, id, count) ? 'no-ryo' : null;
}
/** Where you stand now (units), or null before you're in the world. */
export function whereAmI({ store, commands }, now) {
    const me = store.state.player;
    if (!me.joined)
        return null;
    return commands.run('ninjas.at', me.id) ?? glide(store.state.movement, now);
}
/** Thousands with commas: 10000 is 10,000. */
export const num = (n) => Math.round(n).toLocaleString('en-US');
