// The Moon Shrine and the clan war (docs/FOUR-WINDS-PROTOCOL.md): the capture meter near the ring, the bell, the
// banners over the island's regions and the season board.
const S = { SHRINE: 0xa9, TAKEN: 0xaa, BANNERS: 0xab, SEASON: 0xac };
const clanOrNone = (c) => (c === 255 ? -1 : c);
export function shrine(net) {
    net.on(S.SHRINE, 'net:shrine', (r) => {
        const period = r.u32(), points = r.list(4, () => r.u16()), leader = clanOrNone(r.u8());
        return { period, points, leader, standing: r.list(4, () => r.u8()) };
    });
    net.on(S.TAKEN, 'net:taken', (r) => ({ period: r.u32(), clan: clanOrNone(r.u8()), region: r.u8(), ryo: r.u16(), scrolls: r.u8() }));
    net.on(S.BANNERS, 'net:banners', (r) => ({ regions: r.list(16, () => clanOrNone(r.u8())) }));
    net.on(S.SEASON, 'net:season', (r) => ({ shrines: r.list(4, () => r.u32()), kos: r.list(4, () => r.u32()), kages: r.list(4, () => r.str()) }));
    return {};
}
