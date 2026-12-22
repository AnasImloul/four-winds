// The settings pages' building blocks: headings, rows, switches, sliders and ◀ ▶ selectors, and a setting stored from
// the control that shows it.
import { DEFAULTS } from '../../settings/prefs.js';
const isPref = (k) => Object.hasOwn(DEFAULTS, k);
const boolPref = (k) => isPref(k) && typeof DEFAULTS[k] === 'boolean';
const numPref = (k) => isPref(k) && typeof DEFAULTS[k] === 'number';
export const head = (t) => `<h3 class="sect"><span>${t}</span></h3>`;
export const row = (label, note, control) => `<label class="opt"><span class="what">${label}${note ? `<small>${note}</small>` : ''}</span><span class="ctl">${control}</span></label>`;
export const toggle = (prefs, k, label, note = '') => row(label, note, `<input type="checkbox" class="switch" data-pref="${k}" ${prefs.get(k) ? 'checked' : ''}>`);
export const slider = (attr, min, max, step, val, out) => `<span class="range"><input type="range" ${attr} min="${min}" max="${max}" step="${step}" value="${val}" style="--v:${(((val - min) / (max - min)) * 100).toFixed(1)}%"><output>${out}</output></span>`;
export const range = (prefs, k, label, min, max, step, fmt, note = '') => row(label, note, slider(`data-pref="${k}"`, min, max, step, prefs.get(k), fmt(prefs.get(k))));
export const stepper = (attr, text) => `<span class="stepper"><button ${attr}="-1" aria-label="Previous">◀</button><output>${text}</output><button ${attr}="1" aria-label="Next">▶</button></span>`;
/** A control with data-pref changed: stores the setting, and shows the new value beside a slider. */
export function setPref(prefs, t, k) {
    const val = t.type === 'checkbox' ? t.checked : +t.value;
    if (typeof val === 'boolean') {
        if (boolPref(k))
            prefs.set(k, val);
    }
    else if (numPref(k))
        prefs.set(k, val);
    const out = t.parentElement?.querySelector('output');
    if (out)
        out.textContent = (k === 'volume' || k === 'music') && typeof val === 'number' ? `${Math.round(val * 100)}%` : String(val);
}
