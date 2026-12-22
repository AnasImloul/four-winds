// The game's state, one slice per owner. A feature names its slice and its shape the way it names its events:
//
//   declare module '../../core/store.js' {
//     interface GameState { player: PlayerState }
//   }
//
// and gives its initial value in its manifest (`state: () => ({ player: newPlayer() })`). main.ts puts every slice in
// place before any feature installs, so a slice is there, at its initial value, even when its owner is left out
// (?without=). The owner takes the one mutable reference with own(); everyone else reads store.state, which the
// compiler keeps read-only.
export class Store {
    slices = {};
    owners = new Set();
    /** Every slice, read-only. */
    get state() { return this.slices; }
    /** Puts slices in place at their initial values. */
    init(initial) {
        for (const key of Object.keys(initial)) {
            if (key in this.slices)
                throw new Error(`state slice ${String(key)} is declared twice`);
        }
        Object.assign(this.slices, initial);
    }
    /** The one writable reference to a slice, for its owner. */
    own(key) {
        if (this.owners.has(key))
            throw new Error(`state slice ${String(key)} has an owner already`);
        const slice = this.slices[key];
        if (slice === undefined)
            throw new Error(`state slice ${String(key)} was never declared`);
        this.owners.add(key);
        return slice;
    }
}
