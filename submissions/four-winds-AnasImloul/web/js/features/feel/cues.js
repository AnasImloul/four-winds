// What village life sounds like: a startled chicken squawks.
export const CUES = {
    'feel:startled': ({ name, at }) => (name === 'Chicken' ? { sound: 'bird', at, vol: 0.45, rate: 1.5 } : null),
};
