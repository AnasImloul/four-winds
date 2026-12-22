import { relativeTo } from '../../core/assets.js';
export default {
    id: 'nearest',
    name: 'Nearest (hard pixels)',
    params: [],
    source: relativeTo(import.meta.url).txt('shaders/nearest.frag'),
};
