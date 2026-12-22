export function randomFrom(seed) {
    return () => {
        seed ^= seed << 13;
        seed ^= seed >>> 17;
        seed ^= seed << 5;
        return (seed >>> 0) / 4294967296;
    };
}
export function pixel(n, limit) {
    return Math.max(0, Math.min(limit, Math.round(n)));
}
