// What the game sounds like: which sound effect plays for which event. Features never play sounds; they say what
// happened, and this listens. Retune a moment here (or a sound's volume, pitch and range in audio/sfx.json).
const CUES = {
    'ui:opened': () => ({ sound: 'open' }),
    'ui:switched': () => ({ sound: 'open' }),
    'ui:closed': () => ({ sound: 'cancel', vol: 0.6 }),
    'net:rejected': () => ({ sound: 'cancel' }),
};
/** Plays the cues as their events happen: these, and each feature's own (its manifest's `cues`). */
export function installCues(bus, sfx, features = []) {
    for (const [name, cue] of Object.entries(Object.assign({}, CUES, ...features))) {
        bus.on(name, (p) => {
            const c = cue(p);
            for (const { sound, ...o } of Array.isArray(c) ? c : c ? [c] : [])
                sfx.play(sound, o);
        });
    }
}
