// The event bus: how one part of the game tells the others that something happened, without knowing who listens.
//
// Every event is typed. The catalog is this interface, and each module adds the events it emits next to its code:
//
//   declare module '../../core/events.js' {
//     interface GameEvents { 'quest:done': { quest: number } }
//   }
//
// An event with no payload is typed `void`.
export class Bus {
    listeners = new Map();
    /** Set in developer mode to see every event go by. */
    trace = null;
    /** Calls fn on every `name` event until the returned function is called. */
    on(name, fn) {
        let set = this.listeners.get(name);
        if (!set)
            this.listeners.set(name, (set = new Set()));
        const f = fn;
        set.add(f);
        return () => { set.delete(f); };
    }
    /** Tells every listener, in the order they started listening. One that throws is logged and the rest still hear it. */
    emit(name, ...[payload]) {
        const set = this.listeners.get(name);
        this.trace?.(name, payload, set?.size ?? 0);
        if (!set)
            return 0;
        for (const fn of [...set]) {
            try {
                fn(payload);
            }
            catch (e) {
                console.error(`while handling ${String(name)}:`, e);
            }
        }
        return set.size;
    }
}
