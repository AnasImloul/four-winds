// What drawing looks like to the rest of the client: a Painter is the narrow set of 2D calls the features make. With
// Canvas 2D it is the canvas's own context, so it costs nothing; another renderer would be written here, behind it.
/** The Painter for a canvas on the page. */
export const painterOf = (canvas, settings) => canvas.getContext('2d', settings);
/** An offscreen canvas of w x h px to draw a cache into, with its Painter. */
export function offscreen(w, h, settings) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    return { canvas, g: painterOf(canvas, settings) };
}
