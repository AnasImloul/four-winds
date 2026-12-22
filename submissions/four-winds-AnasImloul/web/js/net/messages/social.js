// Talking (docs/FOUR-WINDS-PROTOCOL.md): chat on three channels, emotes, the rally ping and the server's news.
const C = { CHAT: 0xa8, EMOTE: 0xa9, RALLY: 0xab };
const S = { CHAT: 0xa6, EMOTE: 0xa7, RALLY: 0xb3, ANNOUNCE: 0xb4 };
/** The client frames by the intent they carry. */
export const SOCIAL_INTENTS = { chat: C.CHAT, emote: C.EMOTE, rally: C.RALLY };
const CHANNELS = ['say', 'clan', 'world'];
const NEWS = ['bounty-raised', 'bounty-claimed', 'raid-begins', 'oni-falls', 'village-reached', 'duel-begins'];
export function social(net) {
    net.name(SOCIAL_INTENTS);
    net.on(S.CHAT, 'net:chat', (r) => ({ from: r.u32(), channel: CHANNELS[r.u8()] ?? 'say', text: r.str() }));
    net.on(S.EMOTE, 'net:emote', (r) => ({ from: r.u32(), emote: r.u8() }));
    net.on(S.RALLY, 'net:rally', (r) => ({ from: r.u32(), x: r.f32(), y: r.f32() }));
    net.on(S.ANNOUNCE, 'net:announce', (r) => ({ kind: NEWS[r.u8()] ?? 'other', a: r.u32(), b: r.u32(), n: r.u16() }));
    return {
        /** Says a line on a channel (the server cuts it to its limit). */
        say: (channel, text) => net.send(net.frame(C.CHAT).u8(CHANNELS.indexOf(channel)).str(text)),
        /** Shows emote 0 to 29 over your head. */
        emote: (emote) => net.send(net.frame(C.EMOTE).u8(emote)),
        /** Pings a spot for your clan. */
        rally: (x, y) => net.send(net.frame(C.RALLY).f32(x).f32(y)),
    };
}
