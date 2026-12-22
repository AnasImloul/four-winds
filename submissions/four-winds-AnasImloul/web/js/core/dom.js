/** The element matching a selector. The page's markup is fixed, so a missing element is a bug: it throws. */
export function $(selector, root = document) {
    const el = root.querySelector(selector);
    if (!el)
        throw new Error(`no element matches ${selector}`);
    return el;
}
/** The element matching a selector, or null when it may legitimately be absent. */
export const maybe = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ENTITIES[c] ?? c);
/** Restarts a one-shot CSS animation keyed on a class. */
export function replay(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
}
export const isTouch = () => document.body.classList.contains('touch');
