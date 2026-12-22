// What the interact key does where you stand, and the prompt over the action bar that says so. Features add the things
// you can interact with; the first one (by order) that has something to say here wins.
//
// prompt(): null to pass to the next, or the prompt to show; an empty prompt shows nothing and still stops the search.
// use(): true when it handled the key.
/** Where the built-in interactions sit, lowest first. */
export const ORDER = { duel: 5, elder: 10, dojo: 20, shop: 30, teahouse: 35, climb: 50 };
export class Interactions {
    list = [];
    add(i) {
        this.list = [...this.list, i].sort((a, b) => a.order - b.order);
        return () => { this.list = this.list.filter((x) => x !== i); };
    }
    prompt(now) {
        for (const i of this.list) {
            const p = i.prompt?.(now);
            if (p)
                return p;
        }
        return { html: '' };
    }
    /** Runs the first interaction that takes the key; false when none did. */
    use(now) {
        for (const i of this.list)
            if (i.use?.(now))
                return true;
        return false;
    }
}
