// Yokai and oni (docs/FOUR-WINDS-PROTOCOL.md): where those near you are each tick, which left, and the raids.
const S = { MOBS: 0xad, MOB_GONE: 0xae, RAID: 0xb0 };
const RAIDS = ['coming', 'marching', 'fallen', 'reached'];
/** The kind that marks an oni: 100 + its boss id. */
export const ONI_KIND = 100;
export function mobs(net) {
    net.on(S.MOBS, 'net:mobs', (r) => ({
        tick: r.u32(),
        mobs: r.list(r.u16(), () => ({ id: r.u32(), kind: r.u8(), x: r.f32(), y: r.f32(), facing: r.u8(), hpPct: r.u8() })),
    }));
    net.on(S.MOB_GONE, 'net:mob-gone', (r) => ({ ids: r.list(r.u16(), () => r.u32()) }));
    net.on(S.RAID, 'net:raid', (r) => ({ state: RAIDS[r.u8()] ?? 'coming', boss: r.u8(), clan: r.u8(), oni: r.u32(), hpPct: r.u8(), ticks: r.u16() }));
    return {};
}
