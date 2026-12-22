// The sheets that open over the game (bag, journal, map...): at most one at a time. Each feature registers the panels
// it owns, typed by what opening one takes:
//
//   declare module '../../ui/panels.js' {
//     interface GamePanels { bag: 'items' | 'wardrobe' }
//   }
import { $, $$ } from '../core/dom.js';
export class Panels {
    bus;
    defs = new Map();
    shown = null;
    constructor(bus) {
        this.bus = bus;
        for (const b of $$('[data-close]'))
            b.addEventListener('click', () => this.close());
    }
    get current() { return this.shown; }
    isOpen(id) { return this.shown === id; }
    register(def) { this.defs.set(def.id, def); }
    open(id, ...[arg]) {
        const def = this.defs.get(id);
        if (this.shown === id) {
            def?.open?.(arg, true);
            this.bus.emit('ui:switched', { id });
            return;
        }
        this.close();
        this.shown = id;
        $(`#${id}`).hidden = false;
        this.bus.emit('ui:opened', { id });
        def?.open?.(arg, false);
    }
    toggle(id, ...[arg]) {
        if (this.shown === id && (this.defs.get(id)?.closes?.(arg) ?? true)) {
            this.close();
            return;
        }
        this.open(id, arg);
    }
    close() {
        const id = this.shown;
        if (!id)
            return;
        this.shown = null;
        $(`#${id}`).hidden = true;
        this.defs.get(id)?.close?.();
        this.bus.emit('ui:closed', { id });
    }
}
