// Commands: how anything (a key, a button, the menu, another feature) asks for something to be done, by name, without
// knowing which feature does it. The feature that owns a command registers it; if that feature isn't installed, running
// the command does nothing.
//
// Like events, every command is typed, and each module adds the ones it registers:
//
//   declare module '../../core/commands.js' {
//     interface GameCommands { 'quests.journal': () => void }
//   }
//
// Key bindings run the command of the same name as their action (input/bindings.ts, BINDABLE).
export class Commands {
    table = new Map();
    register(name, fn) {
        if (this.table.has(name))
            throw new Error(`command ${String(name)} is registered twice`);
        this.table.set(name, fn);
        return () => { this.table.delete(name); };
    }
    has(name) { return this.table.has(name); }
    /** Runs a command; undefined when no feature has registered it. */
    run(name, ...args) {
        const fn = this.table.get(name);
        return fn?.(...args);
    }
}
