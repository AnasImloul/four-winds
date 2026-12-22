// The flags byte of STATE records and TICK_END, decoded (docs/FOUR-WINDS-PROTOCOL.md, "What every player record carries").
/** A player's mode: walking as normal, hidden in smoke, a spirit after a KO, or in a duel. */
export const MODE = { normal: 0, hidden: 1, spirit: 2, duel: 3 };
export const playerFlags = (f) => ({ facing: f & 3, mode: (f >> 2) & 3, acting: !!((f >> 4) & 1), hurt: !!((f >> 5) & 1), clan: f >> 6 });
export const lookOf = (v) => {
    const wanted = ((v >>> 14) & 1) === 1;
    return { outfit: v & 0x7f, pet: ((v >>> 7) & 0x1f) - 1, rank: (v >>> 12) & 3, wanted, bounty: wanted ? ((v >>> 16) & 0xffff) * 10 : 0, second: ((v >>> 15) & 1) === 1 };
};
