// Keep the original storage keys so returning players retain their settings.
export const KEYS = {
    mute: 'starfall.mute',
    left: 'wildbond.left',
    prefs: 'wildbond.prefs',
    postfx: 'postfx',
};
export const storage = {
    get(key, fallback = null) {
        try {
            return localStorage.getItem(key) ?? fallback;
        }
        catch {
            return fallback;
        }
    },
    set(key, value) {
        try {
            localStorage.setItem(key, String(value));
        }
        catch { /* private mode or full */ }
    },
    json(key, fallback) {
        try {
            return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback;
        }
        catch {
            return fallback;
        }
    },
    setJson(key, value) { this.set(key, JSON.stringify(value)); },
};
