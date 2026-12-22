import { randomFrom } from '../../core/arcade.js';
export const DURATION = 30000;
export const wave = (ms) => ms < 10000 ? 1 : ms < 20000 ? 2 : 3;
export const grade = (score) => score >= 11500 ? 'S' : score >= 8500 ? 'A' : score >= 5500 ? 'B' : score >= 2500 ? 'C' : 'D';
export const distance = (ms) => ms * 0.145 + Math.max(0, ms - 10000) * 0.035 + Math.max(0, ms - 20000) * 0.035;
function course(seed) {
    const random = randomFrom(seed);
    const gaps = [];
    for (let at = 1500; at < DURATION - 900; at += [1500, 1300, 1150][wave(at) - 1]) {
        const high = gaps.length % 3 === 2;
        const length = (high ? 710 : 390) + Math.floor(random() * 90);
        gaps.push({ at, end: at + length, high, taken: false });
    }
    return gaps;
}
export class Round {
    seed;
    replay = [];
    gaps;
    constructor(seed = 1) {
        this.seed = seed;
        this.gaps = course(seed);
    }
    position = 0;
    get height() { return this.position / 20000; }
    velocity = 0;
    jumps = 0;
    score = 0;
    rings = 0;
    falls = 0;
    longest = 0;
    chain = 0;
    clears = 0;
    feedback = { at: -Infinity, points: 0 };
    last = 0;
    fallen = false;
    gap = 0;
    jump() {
        if (this.fallen || this.jumps >= 2 || this.height < -6)
            return false;
        this.replay.push(this.last);
        this.velocity = this.jumps ? 5200 : 6800;
        this.jumps++;
        return true;
    }
    advance(ms) {
        while (this.last < ms) {
            const t = ++this.last;
            const gap = this.gaps[this.gap];
            const over = gap && t >= gap.at && t < gap.end;
            this.position += this.velocity - 9;
            this.velocity -= 18;
            if (over && !this.fallen) {
                const middle = (gap.at + gap.end) / 2;
                if (!gap.taken && Math.abs(t - middle) < 70 && Math.abs(this.height - (gap.high ? 99 : 60)) <= 21) {
                    gap.taken = true;
                    this.rings++;
                    const points = gap.high ? 400 : 200;
                    this.score += points;
                    this.feedback = { at: t, points };
                }
                if (this.height < -6) {
                    this.fallen = true;
                    this.falls++;
                    this.chain = 0;
                    this.score = Math.max(0, this.score - 250);
                    this.feedback = { at: t, points: -250 };
                }
            }
            if (gap && t >= gap.end) {
                this.gap++;
                if (!this.fallen) {
                    this.clears++;
                    this.longest = Math.max(this.longest, ++this.chain);
                    this.score += Math.min(5, this.chain) * 75;
                }
                this.fallen = false;
            }
            if (!over && this.height <= 0)
                this.position = this.velocity = this.jumps = 0;
        }
    }
}
