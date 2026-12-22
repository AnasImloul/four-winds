import { randomFrom, pixel } from '../../core/arcade.js';
export const DURATION = 30000;
export const wave = (ms) => ms < 10000 ? 1 : ms < 20000 ? 2 : 3;
export const grade = (score) => score >= 14500 ? 'S' : score >= 9500 ? 'A' : score >= 5500 ? 'B' : score >= 2000 ? 'C' : 'D';
export function pose(t, ms, w, h) {
    const age = (ms - t.born) / t.duration;
    const x = w * (t.lane + t.drift * (age - 0.5));
    const y = h + 22 - (h + 22 - t.apex * h) * 4 * age * (1 - age);
    return { x, y, angle: t.spin * (age - 0.5) };
}
function crosses(a, b, t, bomb) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const length = dx * dx + dy * dy;
    if (!length)
        return false;
    const along = Math.max(0, Math.min(1, ((t.x - a.x) * dx + (t.y - a.y) * dy) / length));
    const x = a.x + dx * along - t.x, y = a.y + dy * along - t.y;
    if (bomb)
        return x * x + y * y <= 16 * 16;
    const side = Math.cos(t.angle) * x + Math.sin(t.angle) * y;
    const up = Math.cos(t.angle) * y - Math.sin(t.angle) * x;
    return Math.abs(side) <= 13 && Math.abs(up) <= 24;
}
export class Round {
    seed;
    replay = [];
    random;
    constructor(seed = 1) {
        this.seed = seed;
        this.random = randomFrom(seed);
    }
    targets = [];
    cuts = [];
    trail = [];
    score = 0;
    sliced = 0;
    freed = 0;
    bombs = 0;
    combo = 0;
    longest = 0;
    next = 0;
    volley = 0;
    lastCut = -Infinity;
    previous = null;
    advance(ms) {
        this.trail = this.trail.filter(p => ms - p.at < 145);
        this.cuts = this.cuts.filter(c => ms - c.at < 660);
        while (this.next <= ms && this.next < DURATION)
            this.spawn(this.next);
        this.targets = this.targets.filter(t => ms < t.born + t.duration);
    }
    spawn(ms) {
        const level = wave(ms), n = ++this.volley;
        const count = level + 1 + (n % 3 === 0 ? 1 : 0);
        const bomb = n > 1 && (level > 1 || n % 2 === 0) ? Math.floor(this.random() * count) : -1;
        const spirit = n % 2 === 0 ? (bomb + 1) % count : -1;
        for (let i = 0; i < count; i++) {
            const kind = i === bomb ? 'bomb' : i === spirit ? 'spirit' : 'bamboo';
            const lane = 0.08 + 0.84 * (i + 0.5) / count;
            this.targets.push({
                kind, lane, born: ms + i * 70, duration: 2330 - level * 235 + this.random() * 180,
                apex: 0.255 + this.random() * 0.22, drift: (0.5 - lane) * 0.44 + (this.random() - 0.5) * 0.26,
                spin: (this.random() - 0.5) * 5,
            });
        }
        this.next = ms + 2020 - level * 240;
    }
    release() { this.previous = null; }
    swipe(p, ms, w, h) {
        if (ms < 0 || ms >= DURATION)
            return [];
        this.advance(ms);
        p = { x: pixel(p.x, w), y: pixel(p.y, h) };
        const a = this.previous;
        this.previous = p;
        this.trail.push({ ...p, at: ms, start: !a });
        if (!a)
            return [];
        const hits = this.targets.filter(t => t.born <= ms && crosses(a, p, pose(t, ms, w, h), t.kind === 'bomb'));
        if (!hits.length)
            return [];
        this.replay.push(ms + (w < h ? 32768 : 0), a.x, a.y, p.x, p.y);
        this.targets = this.targets.filter(t => !hits.includes(t));
        const made = [];
        for (const t of hits) {
            const { x, y, angle } = pose(t, ms, w, h);
            let points = 0;
            if (t.kind === 'bomb') {
                points = -300;
                this.bombs++;
                this.combo = 0;
            }
            else {
                this.sliced++;
                if (t.kind === 'spirit')
                    this.freed++;
                this.combo = ms - this.lastCut <= 420 ? this.combo + 1 : 1;
                this.lastCut = ms;
                this.longest = Math.max(this.combo, this.longest);
                points = (t.kind === 'spirit' ? 200 : 100) * Math.min(5, this.combo);
            }
            this.score = Math.max(0, this.score + points);
            made.push({ x, y, angle, at: ms, kind: t.kind, points, combo: this.combo });
        }
        this.cuts.push(...made);
        return made;
    }
}
