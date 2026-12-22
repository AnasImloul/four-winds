// What fighting puts on screen for a while: shows (a flight, a blast, a zone) drawn on the ground or in the air until
// they end, and things that happen later (a fuse burning down). Everything here runs on the renderer's clock.
export class Stage {
    shows = [];
    timers = [];
    constructor(render) {
        render.update(60, (now) => {
            for (let i = this.timers.length - 1; i >= 0; i--) {
                const t = this.timers[i];
                if (t.at > now)
                    continue;
                this.timers.splice(i, 1);
                try {
                    t.fn();
                }
                catch (e) {
                    console.error('combat timer:', e);
                }
            }
            this.shows = this.shows.filter((s) => !s.done && now - s.t0 < s.ms);
        });
        render.add('ground', 36, (f) => this.paint(f, 'ground'));
        render.add('air', 35, (f) => this.paint(f, 'air'));
    }
    /** Puts a show on, starting `delay` ms from now. */
    add(s, delay = 0) {
        const show = { ...s, t0: performance.now() + delay };
        this.shows.push(show);
        return show;
    }
    /** Runs fn in `ms`. */
    later(ms, fn) { this.timers.push({ at: performance.now() + ms, fn }); }
    paint(f, layer) {
        for (const s of this.shows) {
            const t = f.now - s.t0, draw = s[layer];
            if (!draw || s.done || t < 0 || t > s.ms)
                continue;
            f.g.save();
            try {
                draw.call(s, f.g, t, f);
            }
            finally {
                f.g.restore();
            }
        }
    }
}
