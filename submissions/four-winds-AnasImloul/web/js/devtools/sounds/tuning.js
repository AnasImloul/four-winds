// The numbers the board tunes on a sound, and the JSON it gives back: the loaded sfx.json with the tuned values,
// leaving out a default the file never stated.
export const KNOBS = {
    vol: { type: 'range', min: 0, max: 1, step: 0.01, fallback: 0.5 },
    jitter: { type: 'range', min: 0, max: 0.3, step: 0.01, fallback: 0 },
    gap: { type: 'number', min: 0, max: 2000, step: 10, fallback: 40 },
};
export const valueOf = (s, key) => s[key] ?? KNOBS[key].fallback;
export function dump(json, meta, start) {
    const out = {};
    for (const [name, m] of Object.entries(meta)) {
        out[name] = Object.fromEntries(Object.entries(m).filter(([k, v]) => v !== undefined
            && !(k === 'jitter' && v === 0 && start[name]?.jitter === undefined)
            && !(k === 'gap' && v === 40 && start[name]?.gap === undefined)));
    }
    return `${JSON.stringify({ ...json, sounds: out }, null, 1)}\n`;
}
