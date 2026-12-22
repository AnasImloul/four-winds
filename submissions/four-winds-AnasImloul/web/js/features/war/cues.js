// What the war sounds like: a flag snapping as banners change hands, brighter when one of them is your clan's.
export const CUES = {
    'shrine:banners': ({ changed }) => (changed.length ? { sound: 'leaf', vol: 0.5, rate: 1.2 } : null),
};
