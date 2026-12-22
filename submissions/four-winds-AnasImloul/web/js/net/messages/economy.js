// Buying, wearing, eating and the elders' quests (docs/FOUR-WINDS-PROTOCOL.md).
const C = { SHOP: 0xa6, WEAR: 0xa7, EAT: 0xaa, QUEST: 0xad };
const S = { QUESTS: 0xb2 };
/** The client frames by the intent they carry. */
export const ECONOMY_INTENTS = { shop: C.SHOP, wear: C.WEAR, eat: C.EAT, quest: C.QUEST };
const SHOP = { outfit: 0, pet: 1, tool: 2, food: 3, scroll: 4 };
const QUEST_STATES = ['offered', 'active', 'done', 'handed-in'];
export function economy(net) {
    net.name(ECONOMY_INTENTS);
    net.on(S.QUESTS, 'net:quests', (r) => ({ quests: r.list(r.u8(), () => ({ kind: r.u8(), target: r.u8(), progress: r.u8(), state: QUEST_STATES[r.u8()] ?? 'offered' })),
        ...(r.remaining >= 2 ? { resetSeconds: r.u16() } : {}) }));
    const quest = (op, index) => net.send(net.frame(C.QUEST).u8(op).u8(index));
    return {
        /** Buys `count` of something at a shop (a scroll is learnt). */
        buy: (kind, id, count = 1) => net.send(net.frame(C.SHOP).u8(SHOP[kind]).u8(id).u8(count)),
        /** Wears an outfit and a pet you own (-1 for no pet). */
        wear: (outfit, pet) => net.send(net.frame(C.WEAR).u8(outfit).u8(pet < 0 ? 255 : pet)),
        /** Eats one of food `food` from the pouch. */
        eat: (food) => net.send(net.frame(C.EAT).u8(food)),
        quest: {
            /** Takes the day's quest `index` from the elder. */
            accept: (index) => quest(0, index),
            handIn: (index) => quest(1, index),
            drop: (index) => quest(2, index),
        },
    };
}
